// The EXP bar at the top fills as you scroll: ten levels from top to bottom.
const bar = document.querySelector('.exp i'), lv = document.querySelector('.exp span'); let busy = false;
const fill = () => { busy = false; const room = document.documentElement.scrollHeight - innerHeight, at = room > 0 ? Math.min(1, scrollY / room) : 1, level = Math.min(10, 1 + Math.floor(at * 9.99)); bar.style.setProperty('--full', at > .995 ? 100 : Math.round((at * 9.99 % 1) * 20) * 5); lv.textContent = at > .995 ? 'LEVEL UP!' : `LV ${level}`; };
addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(fill); } }, { passive: true }); addEventListener('resize', fill); fill();
