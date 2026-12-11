# 毎日の「読みもの＋連動ゲーム」制作手順（自動実行用）

毎日1セット、`/column/<slug>/`（記事）と `/column/<slug>/game/`（連動ゲーム）を作り、プルリクエストを出す。
GitHub Actions の品質チェックに通ると自動で main に入り、10分以内に noirarcade.com に反映され、検索エンジンへ通知される。

**このリポジトリは公開。パスワード・APIキー・個人情報は入れない。**

## 0. はじめに確認すること
1. `git fetch origin main` して main から作業ブランチを切る（ブランチ名は指定されたものを使う）。
2. 前日以前の「毎日」プルリクエストが開いたまま残っていないか確認する：
   `gh api 'repos/studio-louis/noirarcade-site/pulls?state=open&per_page=50' --jq '.[]|select(.labels[].name=="daily-auto")|{number,title,head:.head.ref}'`
   - 残っていてチェックが失敗しているなら、**新作より先にそれを直して**同じブランチに push する（その日の新作は作らない）。
   - `hold` ラベルが付いているものは、人が止めたもの。触らない。
3. `daily/articles.json` の最後の記事の `line` を見て、**今日は反対の路線**にする（adult → general → adult …）。
4. `daily/topics.md` から、その路線の「未」のネタを上から1つ選ぶ。ネタが尽きたら同じ方針で5つ足してから選ぶ。
   既存記事（articles.json）とテーマや検索キーワードがかぶらないこと。

## 1. 路線ごとのルール
| | 大人路線 `adult` | 一般路線 `general` |
|---|---|---|
| テーマ | 大人の出会い・デート・夜の過ごし方・お酒の席の作法・安全 | ミステリー・犯罪史・推理・暗号・心理・ノワール文化・夜の雑学 |
| 対象年齢 | 記事もゲームも `18+` | `全年齢` / `12+` / `15+`（CERO C相当まで） |
| 記事冒頭 | 18+注意書き（`<aside class="notice18">`、既存記事からコピー） | 不要 |
| 広告の空き枠 | `data-admax="column-dating"`（hidden）を本文の途中に1つ | なし |

共通の表現上限は **CERO D相当まで**。検索に出るページなので、性的な描写・露骨な表現は記事でもゲームでも一切書かない（色気は「雰囲気」まで）。
R18/Z相当、実在の人物を傷つける内容、未成年を思わせる人物の恋愛描写、実際のお金を賭ける要素、違法行為のやり方の解説は不可。
犯罪史を扱うときは、被害者を茶化さず、手口を「真似できる手順」として書かない（防犯・歴史・推理の視点で書く）。

## 2. 記事 `public_html/column/<slug>/index.html`
- **既存記事を複製して作る**（大人路線は `column/bar-date/`、一般路線は直近の一般記事。なければ bar-date から18+注意書きと column-dating 枠を外す）。head 一式（GA・canonical・OGP・`article:published_time`）、パンくず、目次、FAQ、末尾の連動ゲーム案内（`<aside class="gamelink">`）、`<section class="related">`、広告 `general-column` をそのまま保つ。
- slug は英小文字とハイフン（例 `locked-room-tricks`）。
- **タイトル**：検索されることば（「〜とは」「〜 方法」「〜 見分け方」など）を前半に入れ、32文字前後。
- **meta description**：80〜120文字。h1・articles.json の `title`/`description` と完全に一致させる。
- **本文**：2,500〜4,000字、h2 を4〜7個、スマホで読みやすい短い段落、結論を先に。冒頭近くに「🎮 この記事はゲームで体験できます」の箱（既存と同じ）。
- **事実**：数字・年号・事件・制度は必ず Web 検索で確かめ、記事末尾に「参考にした資料」として2つ以上の出典（公的機関・新聞・百科事典・論文など）をリンクで載せる。確かめられないことは書かない。
- **構造化データ**：Article（datePublished/dateModified は `YYYY-MM-DDT09:00:00+09:00`）、BreadcrumbList（3階層目は `short`）、FAQPage（FAQ を3問）。
- 大人路線は記事末尾の `disclaimer` も残す（相談窓口 #9110・188）。

## 3. 連動ゲーム `public_html/column/<slug>/game/index.html`
- 記事の内容を**遊んで確かめられる**ゲームにする（クイズの羅列ではなく、選ぶ・並べる・見抜く・タイミング・推理など手触りのある仕組みを1つ）。3〜5分で1周、何度も遊べる要素（ランダム・ランク・ベスト記録）を入れる。
- 既存の連動ゲーム（`column/*/game/`）の作りを手本に、共通部品 `/assets/cg/kit.css`・`/assets/cg/kit.js`（人物イラスト `K.por`、音 `K.snd`、保存 `K.store`、シェア `K.share` など）を使う。1ファイル完結、外部ライブラリ不可、画像を使うなら同じフォルダに置き合計1MB以内。
- 見た目：`</head>` の直前（ゲームの `<style>` の後）に `<link rel="stylesheet" href="/assets/game-skin.css?v=1">` を必ず入れる（読みやすいゴシック体・丸いボタン・タイトルの光と登場の動き）。文字はゴシック体（`var(--sans)`）、英字の飾り文字は `var(--disp)`（Oswald）。明朝体や Georgia は使わない。canvas の文字は `'bold 20px Oswald,Hiragino Sans,Noto Sans JP,sans-serif'` のように指定する。
- 必須：タイトル画面に「‹ 記事に戻る」（`href="/column/<slug>/"`）、対象年齢の表示（`<span class="rate">18+</span>` など）、「このゲームは記事〇〇の実践編です」、開閉式「遊び方・ゲーム紹介」（ジャンル・プレイ時間・対象年齢・無料）。VideoGame 構造化データ、canonical、OGP、GA タグ。
- スマホ縦（390x844）とPC（1280x800）の両方で、はみ出しなく指だけで遊べること。`?fast` で演出時間を短くできるようにする（自動テスト用）。
- 結果画面に、記事への導線と「ほかの読みもの」へのリンク。
- 一般路線のゲーム名・キャラは完全オリジナル（実在の作品・キャラクターの名前や見た目を使わない）。

## 4. 登録・SEO（手作業でなくスクリプトで）
1. `daily/articles.json` の**末尾に追加**：
   ```json
   {"slug":"…","line":"general","kicker":"MYSTERY","tag":"推理","title":"…","short":"パンくず用の短い名前","description":"…","date":"YYYY-MM-DD","rating":"12+",
    "game":{"name":"ゲーム名","path":"/column/<slug>/game/","og":"game-<名前>.jpg","catch":"共有画像のひと言（20字以内）"},
    "ogTitle":"共有画像の見出し（\\n で改行、任意）"}
   ```
   `date` は公開日（日本時間の今日）。
2. `node tools/og.mjs <slug>` … 記事とゲームの共有画像（1200x630）を作る。できた画像を目で見て、文字のはみ出しがないか確かめる。
3. `node tools/build-lists.mjs` … 読みもの一覧（大人／一般の2段）、トップの新着6本、各記事の「ほかの読みもの」、sitemap.xml を更新。
4. `daily/topics.md` の使ったネタを「済」にして、日付と slug を書く。

## 5. 公開前チェック（必ず通す）
```
node tools/check-site.mjs --smoke <slug>
```
- エラー（✗）が0になるまで直す。△は直せるなら直す。
- `.qa/<slug>-390.png` と `.qa/<slug>-1280.png`（自動で押し続けたあとのゲーム画面）を見て、表示崩れ・進行不能がないか確かめる。
- さらに自分でも Playwright で1周遊び、最後の結果画面まで行けることを確認する。
- 自己レビュー：誤字、事実と出典の対応、表現上限（上の1章）、記事とゲームの内容が合っているか。

## 6. プルリクエスト
- コミットとプルリクエストのタイトル：`[毎日] YYYY-MM-DD 一般/大人：記事タイトル`
- 本文：記事とゲームの概要、出典、チェック結果、スクリーンショットの説明。
- ラベル `daily-auto` を付ける（`gh api -X POST repos/studio-louis/noirarcade-site/issues/<番号>/labels -f 'labels[]=daily-auto'`）。
- 変更してよいのは `public_html/column/`、`public_html/assets/og/`、`public_html/index.html`、`public_html/sitemap.xml`、`daily/` だけ。それ以外（共通部品・CSS・ワークフロー等）を変えたいときは `daily-auto` を付けず、人の確認待ちにする。
- 自分ではマージしない。Actions のチェックが通れば自動でマージ・公開・検索エンジン通知まで進む。

## 7. 止め方
- 1本だけ止める：プルリクエストに `hold` ラベルを付ける。
- 毎日の実行を止める：Claude のスケジュールタスク「NOIR 毎日の読みもの＋ゲーム」を一時停止する。
