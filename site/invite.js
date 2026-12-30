// Lets someone in: adds them to Firebase, then sends the +EXP invite email through Resend. It also sends the email for choosing a password.
// It needs two secrets on the plus-exp Worker in Cloudflare: RESEND_KEY, and FIREBASE_KEY (a service account's JSON whose role holds firebaseauth.users.create, firebaseauth.users.get for the sign-in codes, and firebaseauth.users.sendEmail for the password emails).
import { FIREBASE } from '../config.js';

const APP = 'https://app.plusexp.com', FROM = '+EXP <hello@plusexp.com>';
export const ready = env => ({ add: !!env.FIREBASE_KEY, mail: !!env.RESEND_KEY });
class Stop extends Error { constructor(step, why) { super(why); this.step = step; } }

const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const words = o => b64(new TextEncoder().encode(JSON.stringify(o)));
async function signer(env) { // reads the key, ready to sign with
  let k; try { k = JSON.parse(env.FIREBASE_KEY); if (!k.client_email || !k.private_key) throw 0; } catch { throw new Stop('add', 'FIREBASE_KEY is not the whole key file'); }
  if (k.project_id !== FIREBASE.projectId) throw new Stop('add', 'FIREBASE_KEY is for a different project');
  let key; try { key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(k.private_key.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']); } catch { throw new Stop('add', 'FIREBASE_KEY is damaged'); }
  return async (o, secs = 3600) => {
    const now = Math.floor(Date.now() / 1000), claim = `${words({ alg: 'RS256', typ: 'JWT' })}.${words({ iss: k.client_email, iat: now, exp: now + secs, ...o(k.client_email) })}`;
    return `${claim}.${b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(claim)))}`;
  };
}
async function pass(env) { // swaps the key for a one-hour pass that only covers sign-in accounts
  const assertion = await (await signer(env))(() => ({ scope: 'https://www.googleapis.com/auth/identitytoolkit', aud: 'https://oauth2.googleapis.com/token' }));
  const r = await fetch(env.TOKEN || 'https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) }), t = await r.json().catch(() => ({}));
  if (!t.access_token) throw new Stop('add', `Google refused the key (${t.error || r.status})`);
  return t.access_token;
}
// The password is random and thrown away. They choose their own from the link the app sends.
async function add(email, env) {
  const r = await fetch(`${env.AUTH || 'https://identitytoolkit.googleapis.com'}/v1/projects/${FIREBASE.projectId}/accounts`, { method: 'POST', headers: { authorization: `Bearer ${await pass(env)}`, 'content-type': 'application/json' }, body: JSON.stringify({ email, password: `${b64(crypto.getRandomValues(new Uint8Array(30)))}aA1!` }) });
  if (r.ok) return true;
  const why = (await r.json().catch(() => ({}))).error; if (/^EMAIL_EXISTS/.test(why?.message)) return false;
  throw new Stop('add', String(why?.status || why?.message || r.status).slice(0, 80));
}
async function send(email, env, what = letter()) {
  const r = await fetch(env.MAIL || 'https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_KEY.trim()}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: FROM, to: [email], ...what }) });
  if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Stop('mail', String(b.message || r.status).slice(0, 200)); }
}
// Gives { fresh } (false if they already had an account), or { error, why }
export async function invite(email, env) {
  if (!ready(env).add || !ready(env).mail) return { error: 'off' };
  try { const fresh = await add(email, env); await send(email, env); return { fresh }; } catch (e) { return { error: e.step || 'add', why: e.step ? e.message : 'No answer' }; }
}

// Asks Google for a password link and sends it in our own email. Gives 'ok', 'unknown' or 'no' (the app then asks Google to send its plain one).
export async function password(email, env) {
  if (!ready(env).add || !ready(env).mail) return 'no';
  const base = env.AUTH || 'https://identitytoolkit.googleapis.com', ask = (path, o, headers) => fetch(`${base}/v1/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify({ requestType: 'PASSWORD_RESET', email, ...o }) });
  try {
    const r = await ask(`projects/${FIREBASE.projectId}/accounts:sendOobCode`, { returnOobLink: true }, { authorization: `Bearer ${await pass(env)}` }), b = await r.json().catch(() => ({}));
    if (/^EMAIL_NOT_FOUND/.test(b.error?.message)) { // ask again as a stranger would, so "Email enumeration protection" in Firebase decides whether we may say so
      const x = await (await ask(`accounts:sendOobCode?key=${FIREBASE.apiKey}`)).json().catch(() => ({})); return /^EMAIL_NOT_FOUND/.test(x.error?.message) ? 'unknown' : 'ok';
    }
    const code = b.oobLink && new URL(b.oobLink).searchParams.get('oobCode'); if (!code) throw new Error(b.error?.status || b.error?.message || r.status);
    await send(email, env, passwordLetter(email, `${APP}/?mode=resetPassword&oobCode=${encodeURIComponent(code)}`)); return 'ok';
  } catch (e) { console.error('password email', e.message); return 'no'; }
}

// Signing in with a code. Whose account is it? '' if nobody has been let in with that email, or the account is switched off.
export async function whose(email, env) {
  const r = await fetch(`${env.AUTH || 'https://identitytoolkit.googleapis.com'}/v1/projects/${FIREBASE.projectId}/accounts:lookup`, { method: 'POST', headers: { authorization: `Bearer ${await pass(env)}`, 'content-type': 'application/json' }, body: JSON.stringify({ email: [email] }) });
  const b = await r.json().catch(() => ({})); if (!r.ok) throw new Stop('look', String(b.error?.status || b.error?.message || r.status).slice(0, 80));
  const u = b.users?.[0]; return u && !u.disabled ? u.localId : '';
}
export const sendCode = (email, code, env) => send(email, env, codeLetter(code));
// A pass for one account that Google swaps for a normal sign-in. Good for five minutes.
export const passFor = async (uid, env) => (await signer(env))(me => ({ sub: me, uid, aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit' }), 300);

const STEPS = [
  ['Open +EXP on your phone', 'Use Chrome on Android, or Safari on iPhone.'],
  ['Put it on your home screen', 'Android: press the three dots, then Add to Home screen. iPhone: press Share, then Add to Home Screen. Then open it from there.'],
  ['Type your email', 'Press “Sign in with my email” and use this email address.'],
  ['Type your code', 'We’ll email you a 6-digit code. Type it in and you’re ready to play. No password needed.'],
];
// Kept plain on purpose: short, real text, one small logo at most, nothing hidden and few links. Junk filters mark down fancy emails from a new address.
const F = 'font-family:Arial,Helvetica,sans-serif;';
const LOGO = '<img src="https://plusexp.com/site/mail/logo.png" width="116" height="36" alt="+EXP" style="display:block;border:0">'; // the sign-in code goes without it, as that one matters most
const page = ({ logo, title, intro, more = '', url, go, under, foot }) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#ffffff"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:20px 12px">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;border:2px solid #1b1b2f">
<tr><td bgcolor="#1b1b2f" style="${F}padding:16px 24px;font-size:26px;font-weight:bold;color:#ffcb3d">${logo ? LOGO : '+EXP'}</td></tr>
<tr><td style="${F}padding:24px;font-size:16px;line-height:24px;color:#1b1b2f"><h1 style="margin:0 0 12px;font-size:22px;line-height:28px">${title}</h1><p style="margin:0 0 20px">${intro}</p>${more}${url ? `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#ffcb3d"><a href="${url}" style="${F}display:block;padding:14px 24px;font-size:18px;font-weight:bold;color:#1b1b2f;text-decoration:none">${go}</a></td></tr></table>` : ''}<p style="margin:20px 0 0">${under}</p></td></tr>
<tr><td style="${F}padding:16px 24px;border-top:1px solid #cccccc;font-size:14px;line-height:21px;color:#555555">${foot}<br><a href="https://plusexp.com/privacy" style="color:#555555">Privacy</a></td></tr>
</table></td></tr></table></body></html>`;
const INVITE_FOOT = ['Need help? Reply to this email.', 'Didn’t ask to join? Reply and we’ll delete your email address.'];
export function letter() {
  const step = ([h, t], i) => `<p style="margin:0 0 16px"><strong>${i + 1}. ${h}</strong><br>${t}</p>`;
  const intro = 'Thanks for signing up. Your training plan is ready to build, and the first boss is already waiting.';
  return { subject: 'Your +EXP invite', html: page({ logo: true, title: 'You’re in!', intro, more: STEPS.map(step).join(''), url: APP, go: 'Open +EXP', under: 'Or type app.plusexp.com into your phone.', foot: INVITE_FOOT.join('<br>') }),
    text: `You’re in!\n\n${intro}\n\n${STEPS.map(([h, t], i) => `${i + 1}. ${h}\n   ${t}`).join('\n\n')}\n\nOpen +EXP: ${APP}\n\n${INVITE_FOOT.join('\n')}\nPrivacy: https://plusexp.com/privacy\n` };
}
export function codeLetter(code) {
  const under = 'It works once, for 10 minutes. Never give it to anyone. We’ll never ask you for it.', foot = ['Didn’t ask for this? Ignore this email and nothing will change.', 'Need help? Reply to this email.'];
  return { subject: `${code} is your +EXP code`, html: page({ title: 'Your +EXP code', intro: 'Here’s your code. Go back to +EXP and type it in.', more: `<p style="margin:0;font-size:36px;line-height:44px;font-weight:bold;letter-spacing:6px">${code}</p>`, under, foot: foot.join('<br>') }),
    text: `Your +EXP code: ${code}\n\nGo back to +EXP and type it in.\n\n${under}\n\n${foot.join('\n')}\nPrivacy: https://plusexp.com/privacy\n` };
}
export function passwordLetter(email, url) {
  const under = 'The link works once and runs out quickly, so use it soon. If it has stopped working, ask for a new one in the app.', foot = ['Didn’t ask for this? Ignore this email and nothing will change.', 'Need help? Reply to this email.'];
  return { subject: 'Choose your +EXP password', html: page({ logo: true, title: 'Choose your password', intro: `Press the button to choose a password for ${email.replace(/&/g, '&amp;')}. Then sign in to +EXP with it.`, url: url.replace(/&/g, '&amp;'), go: 'Choose password', under, foot: foot.join('<br>') }),
    text: `Choose your password\n\nOpen this link to choose a password for ${email}. Then sign in to +EXP with it.\n\n${url}\n\n${under}\n\n${foot.join('\n')}\nPrivacy: https://plusexp.com/privacy\n` };
}
