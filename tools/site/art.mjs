// Makes the pictures for the website (site/img) from the app's own art. Run from the repository root: node tools/site/art.mjs
import { readFileSync, writeFileSync } from 'node:fs';
globalThis.fetch = async f => ({ ok: true, json: async () => JSON.parse(readFileSync(f)) });
const { loadHd } = await import('../../hd.js'), { LOOK } = await import('../../sprites.js'), { BOSSES } = await import('../../loot.js'), h = await loadHd('mix');
// Pictures on a page can't use the app's stylesheet, so the frames are timed in here
const save = (name, svg, t) => {
  const n = +(svg.match(/class="hf h(\d+)/)?.[1] || 1), css = n > 1 ? `<style>.hf{visibility:hidden;animation:f ${t}s step-end infinite;animation-delay:calc(${t}s*(var(--i)/${n} - 1))}@keyframes f{0%{visibility:visible}${100 / n}%,100%{visibility:hidden}}@media(prefers-reduced-motion:reduce){.hf{animation:none}.first{visibility:visible}}</style>` : '<style></style>';
  writeFileSync(`site/img/${name}.svg`, svg.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' data-foe ', ' ').replace(/(<svg[^>]*>)/, `$1${css.replace('<style>', '<style>image{image-rendering:pixelated}')}`)); console.log(name, n, Math.round(svg.length / 1024) + ' KB', svg.match(/viewBox="[^"]*"/)[0]);
};
const sam = { ...LOOK }, pal = { ...LOOK, fem: true, style: 'pony', hair: 3 };
for (const [id, t, look = sam, s = 'upperA'] of [['running', .6], ['chef', 1.2], ['swimming', 1.1, pal, 'lowerA'], ['highfive', 1.4], ['highfive-2', 1.4, pal, 'lowerB'], ['yoga', 2.4, pal, 'lowerB'], ['squat', 2], ['db-press', 1.7, pal, 'lowerB']]) save(id, h.sprite(id.replace('-2', ''), s, look, 168), t);
BOSSES.forEach((b, i) => save(`boss-${i}`, h.foe(b[0], 168, ''), 1.1));
