// Locks a push message so that only the phone it is for can read it (RFC 8291, aes128gcm)
const te = new TextEncoder(), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...l) => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const DH = { name: 'ECDH', namedCurve: 'P-256' };
const hkdf = async (salt, from, info, size) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', from, 'HKDF', false, ['deriveBits']), size * 8));
export async function seal(text, p256dh, auth) {
  const theirs = un64(p256dh), me = await crypto.subtle.generateKey(DH, true, ['deriveBits']), mine = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, DH, false, []) }, me.privateKey, 256));
  const from = await hkdf(un64(auth), shared, join(te.encode('WebPush: info\0'), theirs, mine), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, from, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(salt, from, te.encode('Content-Encoding: nonce\0'), 12);
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(te.encode(text), new Uint8Array([2])))));
}
