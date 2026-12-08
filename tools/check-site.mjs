#!/usr/bin/env node
// 公開前の品質チェック。エラーが1つでもあれば終了コード1。
//   node tools/check-site.mjs                 静的チェック（全ページ）
//   node tools/check-site.mjs --smoke slug…   さらに、指定した記事と連動ゲームをブラウザで開いて動作確認（Playwright）
//   node tools/check-site.mjs --smoke-new     daily/articles.json のうち main にない記事だけ動作確認
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUB = path.join(ROOT, 'public_html');
const SITE = 'https://noirarcade.com';
const errors = [], warns = [];
const err = (f, m) => errors.push(`✗ ${f}: ${m}`);
const warn = (f, m) => warns.push(`△ ${f}: ${m}`);

// ---- 共通 ----
function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); }
const files = walk(PUB);
const htmls = files.filter((f) => f.endsWith('.html'));
const rel = (f) => '/' + path.relative(PUB, f).split(path.sep).join('/');
const urlOf = (f) => SITE + rel(f).replace(/index\.html$/, '');
function resolveLocal(href) {
  const p = decodeURI(href.split('#')[0].split('?')[0]);
  if (!p.startsWith('/')) return true;
  const abs = path.join(PUB, p);
  if (p.endsWith('/')) return fs.existsSync(path.join(abs, 'index.html'));
  return fs.existsSync(abs) || fs.existsSync(path.join(abs, 'index.html'));
}
function jpegSize(file) {
  const b = fs.readFileSync(file);
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '');

// 検索に出るページで使わない言葉（R18相当・違法な賭け事など）。必要なら追加する。
const NG = ['セックス', '性交', 'エッチ', 'エロ', '裸', 'ヌード', '乳首', '射精', '勃起', '愛撫', 'フェラ', 'アダルトビデオ', 'AV女優', '風俗店', 'ソープ', 'デリヘル', 'パパ活', '援助交際', '援交', '18禁', 'R18', '出会い系で即', 'ワンナイト', 'オンラインカジノ', '覚醒剤', '大麻'];

// ---- 1. 全ページ ----
for (const f of htmls) {
  const r = rel(f), h = fs.readFileSync(f, 'utf8');
  const isAdult = r.startsWith('/adult/'), is404 = r === '/404.html';
  if (!/<html lang="ja">/.test(h)) err(r, 'lang="ja" がない');
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (!title) err(r, '<title> がない');
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!is404) {
    if (!desc) err(r, 'meta description がない');
    else if (desc.length < 50 || desc.length > 200) warn(r, `description が ${desc.length} 文字（目安 80〜160）`);
  }
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(h);
  if (isAdult && !noindex) err(r, '大人エリアなのに noindex がない');
  if (!isAdult && !is404 && noindex) err(r, '検索対象のページに noindex が付いている');
  if (!is404 && !isAdult) {
    const can = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
    if (can !== urlOf(f)) err(r, `canonical が ${can}（正しくは ${urlOf(f)}）`);
    const og = (h.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
    if (!og) err(r, 'og:image がない');
    else if (og.startsWith(SITE)) {
      const p = path.join(PUB, og.slice(SITE.length));
      if (!fs.existsSync(p)) err(r, `og:image のファイルがない ${og}`);
      else if (/\.jpe?g$/.test(p)) { const s = jpegSize(p); if (!s || s.w !== 1200 || s.h !== 630) err(r, `og:image が1200x630ではない (${s && s.w}x${s && s.h})`); }
    }
    if (!h.includes('G-JF21C61YSZ')) err(r, 'Googleアナリティクスのタグがない');
  }
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { err(r, `構造化データのJSONが壊れている: ${e.message}`); }
  }
  for (const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!resolveLocal(m[1])) err(r, `リンク切れ ${m[1]}`);
  if (!isAdult && !is404) {
    const t = text(h);
    for (const w of NG) if (t.includes(w)) err(r, `検索に出るページに使わない言葉「${w}」`);
  }
}

// ---- 2. sitemap ----
const sm = fs.readFileSync(path.join(PUB, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) err('sitemap.xml', 'URLが重複している');
for (const u of locs) {
  if (!u.startsWith(SITE)) continue;
  const p = u.slice(SITE.length);
  if (!resolveLocal(p)) { err('sitemap.xml', `存在しないページ ${u}`); continue; }
  if (p.startsWith('/adult/')) err('sitemap.xml', `大人エリア（noindex）が入っている ${u}`);
}
for (const m of sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) err('sitemap.xml', `lastmod の形式 ${m[1]}`);

// ---- 3. 読みもの（daily/articles.json）----
const arts = JSON.parse(fs.readFileSync(path.join(ROOT, 'daily/articles.json'), 'utf8'));
const slugs = new Set();
const colIndex = fs.readFileSync(path.join(PUB, 'column/index.html'), 'utf8');
for (const a of arts) {
  const id = `記事 ${a.slug}`;
  if (slugs.has(a.slug)) err(id, 'slug が重複'); slugs.add(a.slug);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug)) err(id, 'slug は半角小文字・数字・ハイフンだけ');
  if (!['adult', 'general'].includes(a.line)) err(id, 'line は adult か general');
  if (a.line === 'adult' && a.rating !== '18+') err(id, '大人路線は rating 18+');
  if (a.line === 'general' && !['全年齢', '12+', '15+'].includes(a.rating)) err(id, '一般路線の rating は 全年齢/12+/15+');
  for (const k of ['kicker', 'tag', 'title', 'short', 'description', 'date']) if (!a[k]) err(id, `${k} がない`);
  const af = path.join(PUB, 'column', a.slug, 'index.html');
  if (!fs.existsSync(af)) { err(id, '記事ページがない'); continue; }
  const h = fs.readFileSync(af, 'utf8');
  if (!fs.existsSync(path.join(PUB, `assets/og/column-${a.slug}.jpg`))) err(id, `assets/og/column-${a.slug}.jpg がない`);
  if (!h.includes(`<h1>${a.title}</h1>`)) err(id, 'h1 と articles.json の title が一致しない');
  if (!h.includes(`content="${a.description}"`)) err(id, 'meta description と articles.json の description が一致しない');
  if (!locs.includes(`${SITE}/column/${a.slug}/`)) err(id, 'sitemap にない');
  if (!colIndex.includes(`href="/column/${a.slug}/"`)) err(id, '読みもの一覧にない（node tools/build-lists.mjs を実行）');
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return {}; } });
  const types = JSON.stringify(ld);
  for (const t of ['"Article"', '"BreadcrumbList"']) if (!types.includes(t)) err(id, `構造化データ ${t} がない`);
  if (!types.includes(`"datePublished":"${a.date}`)) err(id, `datePublished が ${a.date} で始まっていない`);
  if (a.line === 'adult' && !h.includes('class="notice18"')) err(id, '大人路線なのに冒頭の18+注意書きがない');
  const art = (h.match(/<article[\s\S]*?<\/article>/) || [''])[0];
  const n = text(art).length;
  if (n < 2000) err(id, `本文が短い（${n}文字、2000文字以上）`);
  if ((art.match(/<h2/g) || []).length < 3) err(id, '見出し h2 が3つ未満');
  if (a.game) {
    const gp = a.game.path;
    if (!h.includes(`href="${gp}"`)) err(id, '記事から連動ゲームへのリンクがない');
    const gf = path.join(PUB, gp, 'index.html');
    if (!fs.existsSync(gf)) { err(id, `連動ゲーム ${gp} がない`); continue; }
    const g = fs.readFileSync(gf, 'utf8');
    if (!g.includes(`href="/column/${a.slug}/"`)) err(id, 'ゲームから記事へ戻るリンクがない');
    if (!/class="rate[^"]*"[^>]*>\s*(18\+|15\+|12\+|全年齢)/.test(g)) err(id, 'ゲームに対象年齢の表示がない');
    if (!g.includes('"VideoGame"')) err(id, 'ゲームに VideoGame 構造化データがない');
    if (!fs.existsSync(path.join(PUB, 'assets/og', a.game.og))) err(id, `ゲームの共有画像 ${a.game.og} がない`);
    if (!locs.includes(`${SITE}${gp}`)) err(id, 'ゲームが sitemap にない');
    if (fs.statSync(gf).size > 400_000) warn(id, 'ゲームのHTMLが400KBを超えている');
  }
}

// ---- 4. ブラウザでの動作確認 ----
const argv = process.argv.slice(2);
let smoke = [];
if (argv.includes('--smoke-new')) {
  let base = [];
  try { base = JSON.parse(execSync('git show origin/main:daily/articles.json', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString()).map((a) => a.slug); } catch {}
  smoke = arts.filter((a) => !base.includes(a.slug)).map((a) => a.slug);
} else if (argv.includes('--smoke')) smoke = argv.slice(argv.indexOf('--smoke') + 1).filter((s) => !s.startsWith('--'));

if (smoke.length) {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
  const srv = http.createServer((q, s) => {
    let p = decodeURI(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(PUB, p);
    if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
  }).listen(0);
  const port = srv.address().port;
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  for (const slug of smoke) {
    const a = arts.find((x) => x.slug === slug);
    if (!a) { err(slug, 'articles.json にない'); continue; }
    for (const [label, p, vp] of [['記事(スマホ)', `/column/${slug}/`, { width: 390, height: 844 }], ['ゲーム(スマホ)', a.game && a.game.path, { width: 390, height: 844 }], ['ゲーム(PC)', a.game && a.game.path, { width: 1280, height: 800 }]]) {
      if (!p) continue;
      const ctx = await browser.newContext({ viewport: vp, hasTouch: vp.width < 500 });
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
      const page = await ctx.newPage();
      const pe = [];
      page.on('pageerror', (e) => pe.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) pe.push(m.text()); });
      await page.goto(`http://127.0.0.1:${port}${p}?fast`, { waitUntil: 'load' });
      await page.waitForTimeout(800);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (ov > 2) err(`${slug} ${label}`, `横にはみ出している（${ov}px）`);
      if (p.includes('/game/')) {
        // 見えているボタンを押し続けて、最後まで遊べるか・エラーが出ないかを見る
        let clicks = 0;
        for (let i = 0; i < 160; i++) {
          const btns = await page.$$('button:visible, .btn:visible, [data-pick]:visible, [role=button]:visible');
          if (btns.length) { try { await btns[Math.floor(Math.random() * btns.length)].click({ timeout: 500 }); clicks++; } catch {} }
          else { await page.mouse.click(vp.width * (0.2 + Math.random() * 0.6), vp.height * (0.3 + Math.random() * 0.5)); }
          await page.waitForTimeout(120);
        }
        if (!clicks) err(`${slug} ${label}`, '押せるボタンが見つからない');
        fs.mkdirSync(path.join(ROOT, '.qa'), { recursive: true });
        await page.screenshot({ path: path.join(ROOT, `.qa/${slug}-${vp.width}.png`) });
      }
      for (const e of [...new Set(pe)].slice(0, 5)) err(`${slug} ${label}`, `JavaScriptエラー: ${e}`);
      await ctx.close();
    }
  }
  await browser.close(); srv.close();
}

for (const w of warns) console.log(w);
for (const e of errors) console.log(e);
console.log(errors.length ? `\n品質チェック NG：${errors.length}件` : `\n品質チェック OK（ページ ${htmls.length}・記事 ${arts.length}${smoke.length ? `・動作確認 ${smoke.join(', ')}` : ''}）`);
process.exit(errors.length ? 1 : 0);
