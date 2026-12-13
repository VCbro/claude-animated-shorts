// node tools/thumb.mjs  -> deliver/thumb1..3.jpg (1280x720): 3D frame + bold Hindi text
import puppeteer from 'puppeteer'; import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve('.'), F = (f) => 'file://' + path.join(R, f);
const T = [
  ['out/thumbsrc/t249.500.png', 'पहली कोशिश में', 'मंगल तक!', '#ffd24a', 'मंगलयान', 'left'],
  ['out/thumbsrc/t267.000.png', '₹7 प्रति km', 'में मंगल!', '#ffffff', 'ऑटो से भी सस्ता', 'left'],
  ['out/thumbsrc/t268.500.png', 'भारत ने', 'कर दिखाया!', '#ffd24a', 'मंगलयान 2014', 'top'],
];
const b = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: (process.env.CHROME_ARGS || '').split(' ').filter(Boolean) });
const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 });
for (let i = 0; i < T.length; i++) { const [img, l1, l2, col, tag, pos] = T[i];
  const html = `<html><head><style>
  @font-face{font-family:B;src:url(${F('node_modules/@fontsource/baloo-2/files/baloo-2-devanagari-800-normal.woff2')});}
  @font-face{font-family:B;src:url(${F('node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2')});}
  body{margin:0;width:1280px;height:720px;overflow:hidden;font-family:B;background:#000}
  .bg{position:absolute;inset:0;background:url(${F(img)}) ${i === 0 ? '95% 45%/128%' : 'center/cover'} no-repeat}
  .sh{position:absolute;inset:0;background:${pos === 'left' ? 'linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.25) 55%,rgba(0,0,0,0) 70%)' : 'linear-gradient(180deg,rgba(0,0,0,.75),rgba(0,0,0,0) 55%)'}}
  .t{position:absolute;${pos === 'left' ? 'left:48px;top:150px;text-align:left' : 'left:0;right:0;top:24px;text-align:center'};line-height:1.0;color:#fff;-webkit-text-stroke:3px #000;paint-order:stroke;text-shadow:0 8px 28px rgba(0,0,0,.8)}
  .a{font-size:${pos === 'left' ? 96 : 104}px}.b{font-size:${pos === 'left' ? 136 : 130}px;color:${col}}
  .tag{display:inline-block;margin-top:18px;background:#e8281a;color:#fff;font-size:44px;padding:4px 26px 0;border-radius:14px;-webkit-text-stroke:0}
  .fl{position:absolute;right:0;bottom:0;width:100%;height:14px;background:linear-gradient(90deg,#ff9933 33%,#fff 33% 66%,#138808 66%)}
  </style></head><body><div class="bg"></div><div class="sh"></div><div class="t"><div class="a">${l1}</div><div class="b">${l2}</div><div class="tag">${tag}</div></div><div class="fl"></div></body></html>`;
  fs.writeFileSync('out/thumb.html', html); await p.goto(F('out/thumb.html'), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `deliver/thumb${i + 1}.jpg`, type: 'jpeg', quality: 92 }); console.log('thumb', i + 1); }
await b.close();
