// The EXP bar at the top fills as you scroll: ten levels from top to bottom.
const bar = document.querySelector('.exp i'), lv = document.querySelector('.exp span'); let busy = false;
const fill = () => { busy = false; const room = document.documentElement.scrollHeight - innerHeight, at = room > 0 ? Math.min(1, scrollY / room) : 1, level = Math.min(10, 1 + Math.floor(at * 9.99)); bar.style.setProperty('--full', at > .995 ? 100 : Math.round((at * 9.99 % 1) * 20) * 5); lv.textContent = at > .995 ? 'LEVEL UP!' : `LV ${level}`; };
addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(fill); } }, { passive: true }); addEventListener('resize', fill); fill();

// The waiting list. Nothing is kept in the browser.
// Cloudflare's check for robots only loads once someone starts to fill in the box, and only if it is switched on.
let load; const ready = () => load ||= fetch('/join').then(r => r.json()).then(({ human }) => human && new Promise((k, j) => { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.onload = () => k(human); s.onerror = j; document.head.append(s); })).catch(e => { load = null; throw e; });
const widget = async f => { const sitekey = await ready(); if (!sitekey || f.dataset.box) return sitekey; f.dataset.box = 'yes'; const d = document.createElement('div'); d.className = 'check'; f.querySelector('.ask').after(d); f.dataset.box = window.turnstile.render(d, { sitekey, theme: 'dark', size: 'flexible', appearance: 'interaction-only' }); return sitekey; };
async function check(f) { // waits up to 30 seconds, as some people are asked to tick a box
  try { if (!await widget(f)) return true; for (let i = 0; i < 120; i++) { if (window.turnstile.getResponse(f.dataset.box)) return true; await new Promise(r => setTimeout(r, 250)); } } catch { /* blocked or offline */ } return false;
}
for (const f of document.querySelectorAll('.join')) f.addEventListener('focusin', () => widget(f).catch(() => {}), { once: true });
for (const f of document.querySelectorAll('.join')) f.addEventListener('submit', async e => {
  e.preventDefault(); const note = f.querySelector('.fine'), box = f.email, go = f.querySelector('button'), say = t => { note.textContent = t; note.classList.add('bad'); };
  if (!/^\S+@\S+\.\S{2,}$/.test(box.value.trim())) { say('Check your email address.'); return box.focus(); }
  go.disabled = true; let r;
  if (!await check(f)) { go.disabled = false; return say('We couldn’t check you’re a person. Reload the page, or email hello@plusexp.com.'); }
  try { r = await fetch('/join', { method: 'POST', body: new URLSearchParams(new FormData(f)) }); } catch { /* offline */ }
  go.disabled = false;
  if (r?.ok) { for (const x of document.querySelectorAll('.join')) { x.classList.add('done'); x.querySelector('.ask').remove(); x.querySelector('.check')?.remove(); x.querySelector('label').remove(); const n = x.querySelector('.fine'); n.classList.remove('bad'); n.textContent = 'You’re on the list! We’ll email you when +EXP is ready.'; } return; }
  f.dataset.box && window.turnstile?.reset(f.dataset.box);
  say(r?.status === 403 ? 'We couldn’t check you’re a person. Please try again.' : r?.status === 400 ? 'Check your email address.' : r?.status === 429 ? 'Too many tries. Please try again in an hour.' : 'That didn’t work. Try again, or email hello@plusexp.com.');
});
