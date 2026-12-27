// The EXP bar at the top fills as you scroll: ten levels from top to bottom.
const bar = document.querySelector('.exp i'), lv = document.querySelector('.exp span'); let busy = false;
const fill = () => { busy = false; const room = document.documentElement.scrollHeight - innerHeight, at = room > 0 ? Math.min(1, scrollY / room) : 1, level = Math.min(10, 1 + Math.floor(at * 9.99)); bar.style.setProperty('--full', at > .995 ? 100 : Math.round((at * 9.99 % 1) * 20) * 5); lv.textContent = at > .995 ? 'LEVEL UP!' : `LV ${level}`; };
addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(fill); } }, { passive: true }); addEventListener('resize', fill); fill();

// The waiting list. Nothing is kept in the browser.
for (const f of document.querySelectorAll('.join')) f.addEventListener('submit', async e => {
  e.preventDefault(); const note = f.querySelector('.fine'), box = f.email, go = f.querySelector('button'), say = t => { note.textContent = t; note.classList.add('bad'); };
  if (!/^\S+@\S+\.\S{2,}$/.test(box.value.trim())) { say('Check your email address.'); return box.focus(); }
  go.disabled = true; let r; try { r = await fetch('/join', { method: 'POST', body: new URLSearchParams(new FormData(f)) }); } catch { /* offline */ }
  go.disabled = false;
  if (r?.ok) { for (const x of document.querySelectorAll('.join')) { x.classList.add('done'); x.querySelector('.ask').remove(); x.querySelector('label').remove(); const n = x.querySelector('.fine'); n.classList.remove('bad'); n.textContent = 'You’re on the list! We’ll email you when +EXP is ready.'; } return; }
  say(r?.status === 400 ? 'Check your email address.' : r?.status === 429 ? 'Too many tries. Please try again in an hour.' : 'That didn’t work. Try again, or email hello@plusexp.com.');
});
