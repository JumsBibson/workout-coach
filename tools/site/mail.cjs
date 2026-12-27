// Makes the pictures for the invite and password emails (site/mail) from the website's art. Email apps can't show SVG or web fonts, so these are PNG and GIF.
// Run from the repository root with Playwright installed, then: python3 tools/site/mail.py <folder>. Usage: node tools/site/mail.cjs <folder for the frames>
const { chromium } = require('playwright'), fs = require('fs'), out = process.argv[2], uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 400 } }), font = uri('site/fonts/press-start-2p.woff2', 'font/woff2');
  const words = async (name, html, w) => { await p.setContent(`<style>@font-face{font-family:P;src:url(${font})}body{margin:0;background:none}span{display:inline-block;font:80px/1 P;white-space:nowrap}</style>${html}`); await p.evaluate(() => document.fonts.load('80px P')); await p.locator('span').screenshot({ path: `${out}/${name}.png`, omitBackground: true }); };
  await words('logo', '<span style="color:#ffcb3d;letter-spacing:-.06em;padding:8px 14px 10px 0;text-shadow:.09em .09em 0 #c4203a">+EXP</span>');
  await words('in', '<span style="font-size:44px;color:#f4f4e8">You’re in!</span>');
  await words('password', '<span style="font-size:32px;color:#f4f4e8">Choose your password</span>');
  const svg = (n, d = 'site/img') => fs.readFileSync(`${d}/${n}.svg`, 'utf8').replace(/<style>.*?<\/style>/s, '').replace(/\.hf/g, '');
  // gym: both training. desk: one still at the computer
  for (const [name, second, x] of [['gym', svg('db-press'), 80], ['desk', svg('desk', 'tools/site'), 76]]) {
  await p.setContent(`<style>body{margin:0}.r{position:relative;width:148px;height:92px;overflow:hidden;background:#140a10 url(${uri('site/img/gym.png', 'image/png')}) 50% 100%/auto 122px no-repeat;image-rendering:pixelated}svg,svg image{image-rendering:pixelated}svg{position:absolute;bottom:4px;width:42px;height:42px}</style><div class="r"><div id="c">${svg('boss-3')}</div><div id="a">${svg('squat')}</div><div id="b">${second}</div></div>`);
  await p.addStyleTag({ content: `#a svg{left:26px}#b svg{left:${x}px}#c svg{transform:rotate(-32deg)}` });
  for (let i = 0; i < 24; i++) {
    await p.evaluate(i => { const show = (id, k) => document.querySelectorAll(`${id} .hf`).forEach(g => { g.style.visibility = +g.style.getPropertyValue('--i') === k ? 'visible' : 'hidden'; }); show('#a', (i >> 1) % 4); show('#b', (i >> 1) % 4); show('#c', i % 4); const out = i < 5 ? 48 : i < 8 ? 48 - (i - 4) * 9 : i < 20 ? 16 : 16 + (i - 19) * 9; document.querySelector('#c svg').style.cssText = `right:${-out}px;bottom:26px`; }, i);
    await p.locator('.r').screenshot({ path: `${out}/${name}${String(i).padStart(2, '0')}.png` });
  }
  }
  await b.close();
})();
