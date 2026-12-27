// Turns tools/blend/desk.py's drawing into desk.svg, dressed like the second person on the website. Run from the repository root: node tools/site/desk.mjs <folder with fem-desk.json>
import { readFileSync, writeFileSync } from 'node:fs';
const desk = JSON.parse(readFileSync(`${process.argv[2]}/fem-desk.json`));
globalThis.fetch = async f => { const j = JSON.parse(readFileSync(f)); if (j.fem) j.fem.desk = desk; return { ok: true, json: async () => j }; };
const { loadHd } = await import('../../hd.js'), { LOOK } = await import('../../sprites.js'), h = await loadHd('mix');
writeFileSync('tools/site/desk.svg', h.sprite('desk', 'lowerB', { ...LOOK, fem: true, style: 'pony', hair: 3 }, 168));
