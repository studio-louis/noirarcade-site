#!/usr/bin/env node
// 共有画像（1200x630 JPEG）を作る。daily/articles.json の内容を使う。
//   node tools/og.mjs <slug>   → assets/og/column-<slug>.jpg と、連動ゲームの assets/og/<game.og> を作る
// ゲームの画像は、ゲームのタイトル画面を撮って右側に貼る。記事の画像は文字だけのカード。
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUB = path.join(ROOT, 'public_html');
const slug = process.argv[2];
const a = JSON.parse(fs.readFileSync(path.join(ROOT, 'daily/articles.json'), 'utf8')).find((x) => x.slug === slug);
if (!a) { console.error('articles.json に ' + slug + ' がありません'); process.exit(1); }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const adult = a.line === 'adult';
const acc = adult ? '#c9a24a' : '#7fb4d9';
// 見出しは「。」「？」の後ろで改行。ogTitle があればそれを使う（\n で改行）
const head = (a.ogTitle || a.title.split(/(?<=[。？！])/)[0]).split('\n');

const srv = http.createServer((q, s) => {
  let p = decodeURI(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(PUB, p);
  if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  const t = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(f)];
  s.writeHead(200, t ? { 'content-type': t } : {}); fs.createReadStream(f).pipe(s);
}).listen(0);
const port = srv.address().port;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const font = `'Noto Serif CJK JP','Hiragino Mincho ProN','Yu Mincho',serif`;
const sans = `'Noto Sans CJK JP','Hiragino Sans',sans-serif`;

async function shoot(html, out) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#0b0b0f;color:#efe9df}</style></head><body>${html}</body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
  console.log('作成: ' + path.relative(ROOT, out));
}

// 記事
await shoot(`
<div style="position:absolute;inset:0;background:radial-gradient(600px 400px at 85% 15%,${acc}55,transparent 70%),repeating-linear-gradient(105deg,transparent 0 28px,rgba(255,255,255,.025) 28px 29px),#0e0d12"></div>
<div style="position:absolute;inset:34px;border:1px solid ${acc}88"></div>
<div style="position:absolute;left:90px;top:160px;right:120px">
  <p style="font:20px Georgia,serif;letter-spacing:.35em;color:${acc}">${esc(a.kicker)}</p>
  <h1 style="font:700 ${head.join('').length > 22 ? 52 : 64}px/1.45 ${font};margin-top:30px">${head.map(esc).join('<br>')}</h1>
  <p style="font:26px ${font};color:#a9a196;margin-top:26px;letter-spacing:.05em">${esc(a.short)}</p>
</div>
<p style="position:absolute;left:90px;bottom:62px;font:18px Georgia,serif;letter-spacing:.1em;padding:3px 12px;border:1px solid ${adult ? '#c0392b' : acc};color:${adult ? '#e46b5d' : acc}">${adult ? '18+ COLUMN' : esc(a.rating) + ' COLUMN'}</p>
<p style="position:absolute;right:86px;bottom:60px;font:24px Georgia,serif;letter-spacing:.3em">NOIR <span style="color:${acc}">ARCADE</span></p>`,
path.join(PUB, `assets/og/column-${a.slug}.jpg`));

// 連動ゲーム
if (a.game) {
  const gp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await gp.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await gp.goto(`http://127.0.0.1:${port}${a.game.path}`, { waitUntil: 'load' });
  await gp.waitForTimeout(1200);
  const shot = (await gp.screenshot({ type: 'jpeg', quality: 85 })).toString('base64');
  const gacc = a.game.color || acc;
  await shoot(`
<div style="position:absolute;inset:0;background:radial-gradient(700px 500px at 75% 50%,#2a2118,transparent 70%),#0b0b0f"></div>
<div style="position:absolute;left:64px;top:128px;width:440px">
  <p style="font:700 17px Georgia,serif;letter-spacing:.35em;color:${gacc}">NOIR ARCADE</p>
  <h1 style="font:700 ${a.game.name.length <= 7 ? 64 : a.game.name.length <= 10 ? 50 : 42}px/1.25 ${sans};color:${gacc};margin-top:22px">${esc(a.game.name)}</h1>
  <p style="font:30px/1.55 ${sans};margin-top:24px">${esc(a.game.catch || a.short)}</p>
  <p style="font:20px ${sans};color:#a9a196;margin-top:26px">読みもの連動ゲーム ／ 無料 ／ ${esc(a.rating)}</p>
</div>
<img src="data:image/jpeg;base64,${shot}" style="position:absolute;left:525px;top:105px;width:630px;height:394px;object-fit:cover;border-radius:18px;box-shadow:0 30px 80px #000;transform:perspective(1400px) rotateY(-8deg) rotateZ(1.5deg);border:1px solid #ffffff22">`,
  path.join(PUB, 'assets/og', a.game.og));
}
await browser.close(); srv.close();
