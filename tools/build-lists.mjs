#!/usr/bin/env node
// 読みものの一覧・トップの新着・記事末尾の「ほかの読みもの」・sitemap.xml を daily/articles.json から作り直す。
// 使い方: node tools/build-lists.mjs   （何度実行しても同じ結果になる）
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUB = path.join(ROOT, 'public_html');
const SITE = 'https://noirarcade.com';
const read = (p) => fs.readFileSync(path.join(PUB, p), 'utf8');
const write = (p, s) => fs.writeFileSync(path.join(PUB, p), s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const all = JSON.parse(fs.readFileSync(path.join(ROOT, 'daily/articles.json'), 'utf8'));
// 新しい順（同じ日は登録順の後ろが新しい）
const arts = all.map((a, i) => ({ ...a, _i: i })).sort((a, b) => (b.date === a.date ? b._i - a._i : b.date < a.date ? -1 : 1));
const LINES = {
  adult: { label: '出会いと夜（18+）', en: 'AFTER DARK' },
  general: { label: 'ミステリーと夜の雑学', en: 'MYSTERY & NOIR' },
};

function excerpt(s, n = 70) { return s.length > n ? s.slice(0, n) + '…' : s; }
function card(a) {
  const badge = a.line === 'adult' ? '<span class="r18">18+</span>' : `<span>${esc(a.rating)}</span>`;
  return `<a class="ccard" href="/column/${a.slug}/"><img src="/assets/og/column-${a.slug}.jpg" alt="" width="1200" height="630" loading="lazy"><div><p class="kicker">${esc(a.kicker)}<span>${esc(a.tag)}</span>${a.game ? '<span>🎮 ゲームつき</span>' : ''}${badge}</p><h3>${esc(a.title)}</h3><p>${esc(excerpt(a.description))}</p></div></a>`;
}
function replaceBetween(src, start, end, body, file) {
  const i = src.indexOf(start), j = src.indexOf(end);
  if (i < 0 || j < i) throw new Error(`${file}: 目印 ${start} / ${end} が見つかりません`);
  return src.slice(0, i + start.length) + body + src.slice(j);
}

// 1) 読みもの一覧 /column/
{
  const f = 'column/index.html';
  let h = read(f);
  let body = '';
  for (const line of ['general', 'adult']) {
    const list = arts.filter((a) => a.line === line);
    if (!list.length) continue;
    body += `\n  <section class="cgroup" id="${line}"><h2 class="sec">${LINES[line].en}<span>${LINES[line].label}</span></h2>`;
    if (line === 'adult') body += `<aside class="notice18" role="note"><span class="rate r18">18+</span><p>このカテゴリーの記事とゲームは18歳以上の方を対象としています。18歳未満の方の出会い系サイト・マッチングアプリの利用は法律で禁止されています。</p></aside>`;
    body += `<div class="clist">${list.map(card).join('')}</div></section>`;
  }
  h = replaceBetween(h, '<!--LIST:START-->', '<!--LIST:END-->', body + '\n  ', f);
  h = h.replace(/("@type":"ItemList","itemListElement":)\[.*?\]\}/, (_, p) => p + JSON.stringify(arts.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/column/${a.slug}/`, name: a.title }))) + '}');
  write(f, h);
}

// 2) トップの新着（最新6本、大人・一般を混ぜる）
{
  const f = 'index.html';
  const li = arts.slice(0, 6).map((a) => `\n      <li><a href="/column/${a.slug}/">${esc(a.title)}</a>${a.line === 'adult' ? ' <small class="r18">18+</small>' : ''}</li>`).join('');
  write(f, replaceBetween(read(f), '<!--NEW:START-->', '<!--NEW:END-->', li + '\n    ', f));
}

// 3) 各記事の「ほかの読みもの」：同じ路線の新しい順に3本＋もう一方の路線から1本
for (const a of arts) {
  const f = `column/${a.slug}/index.html`;
  const h = read(f);
  const same = arts.filter((b) => b.slug !== a.slug && b.line === a.line).slice(0, 3);
  const other = arts.filter((b) => b.line !== a.line).slice(0, 1);
  const rel = [...same, ...other];
  if (!rel.length) continue;
  const sec = `<section class="related"><h2 class="sec">MORE<span>ほかの読みもの</span></h2><div class="clist">${rel.map(card).join('')}</div></section>`;
  if (!/<section class="related">[\s\S]*?<\/section>/.test(h)) throw new Error(`${f}: <section class="related"> がありません`);
  write(f, h.replace(/<section class="related">[\s\S]*?<\/section>/, sec));
}

// 4) sitemap.xml：記事と連動ゲームを足す。既存の行は日付が新しいときだけ更新
{
  const f = 'sitemap.xml';
  let x = read(f);
  const latest = arts[0].date;
  const upsert = (loc, lastmod, img) => {
    const re = new RegExp(`<url><loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc><lastmod>([^<]+)</lastmod>`);
    const m = x.match(re);
    if (m) { if (m[1] < lastmod) x = x.replace(re, `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod>`); return; }
    const line = `  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod>${img ? `<image:image><image:loc>${img}</image:loc></image:image>` : ''}</url>\n`;
    x = x.replace('</urlset>', line + '</urlset>');
  };
  upsert(`${SITE}/`, latest);
  upsert(`${SITE}/column/`, latest);
  for (const a of [...arts].reverse()) {
    upsert(`${SITE}/column/${a.slug}/`, a.date, `${SITE}/assets/og/column-${a.slug}.jpg`);
    if (a.game) upsert(`${SITE}${a.game.path}`, a.date, `${SITE}/assets/og/${a.game.og}`);
  }
  write(f, x);
}
console.log(`OK: ${arts.length}本（大人 ${arts.filter((a) => a.line === 'adult').length}・一般 ${arts.filter((a) => a.line === 'general').length}）で一覧を作り直しました`);
