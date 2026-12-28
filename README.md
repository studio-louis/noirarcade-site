# NOIR ARCADE（noirarcade.com）

大人向けブラウザゲームサイト。`public_html/` の中身が main に入ると、サーバー側のCronが10分ごとに main の最新版を取りに来て反映します（鍵やパスワードは使いません）。

**このリポジトリは公開です。パスワード・APIキー・広告の管理画面情報などは絶対に入れないこと。**

- 表現の上限は CERO D（17歳以上）相当。R18/Z相当は扱わない。全作品に対象年齢を表示。
- 色気のある作品は `public_html/adult/`（18歳確認つきの大人エリア）へ。広告枠もアダルト属性はここだけ。
- 広告（忍者AdMax）の枠は `data-admax` の付いた要素。コードを受け取ったら貼り替えて `hidden` を外す。

| パス | 中身 |
| --- | --- |
| `public_html/index.html` | トップページ |
| `public_html/games/safecracker/` | ミッドナイト・セーフクラッカー（12+） |
| `public_html/games/getaway/` | ネオン・ゲッタウェイ（12+、夜の街のカーチェイス） |
| `public_html/games/lastorder/` | ラストオーダー（15+、バーで注ぐ精度ゲーム） |
| `public_html/games/alibi/` | アリバイ・ブレイカー（15+、証言の矛盾から犯人を当てる推理パズル。事件は自動生成） |
| `public_html/games/ricochet/` | リコシェ・ノワール（15+、跳弾で悪党だけを撃ち抜くパズル。全18ステージ） |
| `public_html/games/corridor/` | 午前0時の回廊（15+、異変を見抜くループ系ホラー） |
| `public_html/games/swing/` | ネオン・スイング（12+、看板から看板へ飛ぶワイヤーアクション） |
| `public_html/games/royal/` | ロイヤル・ノワール（12+、ポーカーの役で戦うカードバトル） |
| `public_html/games/jewel/` | ジュエル・フォール（全年齢、落として合わせる宝石合体パズル） |
| `public_html/games/sniper/` | ワンショット・ナイト（15+、手がかりから標的を見つける狙撃） |
| `public_html/games/highway/` | ミッドナイト・ハイウェイ（12+、すり抜けで加速する深夜ドライブ） |
| `public_html/games/yokocho/` | ネオン横丁（全年齢、夜の街を育てる放置経営ゲーム） |
| `public_html/games/knuckle/` | ナックル・ブルース（15+、予備動作を読むボクシング） |
| `public_html/games/blackout/` | ブラックアウト・ナイト（15+、懐中電灯で闇を払うサバイバル） |
| `public_html/games/nineball/` | ナインボール・ノワール（全年齢、夜のビリヤード場で本格9ボール） |
| `public_html/games/abyss/` | ディープ・ナイト（全年齢、光る生きものを探す深海探索） |
| `public_html/games/speakeasy/` | スピークイージー1926（15+、合言葉と手入れをさばくもぐり酒場の経営アクション） |
| `public_html/games/solitaire/` | ソリティア・ノワール（全年齢、必ず解ける配りだけのクロンダイク） |
| `public_html/games/shadow/` | シャドウ・ランナー（12+、光をよけて影を走るステルス全24面） |
| `public_html/games/nightview/` | シティライト（全年齢、回路を回してつなぐパズル） |
| `public_html/games/florist/` | ミッドナイト・フローリスト（全年齢、同じ花を3つ集めるタイルパズル） |
| `public_html/games/darts/` | ダーツ・ノワール（全年齢、カウントアップ・ゼロワン・クリケット） |
| `public_html/games/signal/` | ラスト・シグナル（全年齢、モールス信号で船を導く） |
| `public_html/games/fake/` | 贋作ギャラリー（全年齢、2枚の絵の間違い探し） |
| `public_html/games/cellar/` | セラー・ソート（12+、色を注ぎ分けるパズル） |
| `public_html/adult/` | 大人エリア（年齢確認） |
| `public_html/adult/velvet/` | ベルベット・トラップ（18+、色仕掛けのスパイゲーム。ページ単体でも年齢確認） |
| `public_html/adult/liar/` | ライアーズ・ナイト（18+、ブラフ・ダイスの心理戦） |
| `public_html/adult/masquerade/` | マスカレード・ハイスト（18+、ターン制ステルス・パズル全8幕） |
| `public_html/adult/tango/` | ミッドナイト・タンゴ（18+、タンゴのリズムゲーム3曲） |
| `public_html/column/` | 読みもの（検索対象）。大人路線（出会い・夜、18+注意書き）と一般路線（ミステリー・雑学）を毎日交互に1本ずつ追加 |
| `public_html/column/*/game/` | 記事ごとの連動ゲーム（18+）：how-adults-meet＝コンシェルジュ・ノワール、matching-app-safety＝レッドフラッグ、first-message＝ファースト・メッセージ、bar-date＝ワン・モア・グラス |
| `public_html/assets/cg/` | 連動ゲームの共通部品（kit.js：人物イラスト・音・画面、kit.css） |
| `public_html/assets/ng/` | 2026年12月の新作20本の共通部品（ng.js：画面の切りかえ・入力・光と粒・自動演奏の音楽・結果画面、ng.css）。`/assets/cg/kit.js` の後に読み込む |
| `public_html/assets/thumb/` | トップのゲームカード用の画像（640x400） |
| `public_html/assets/site.css` | サイト共通の見た目（本文はゴシック体、英字見出しは Oswald）。変えたら全ページの `site.css?v=` の番号を上げる |
| `public_html/assets/game-skin.css` | 全ゲーム画面の共通仕上げ（ゴシック体・丸いボタン・タイトルの光と動き）。各ゲームの `<style>` の後に読み込む |
| `public_html/assets/fonts/` | 英字見出し用フォント Oswald（自前配信、OFLライセンス） |
| `public_html/assets/og/` | SNSや検索で使う共有画像（1200x630）。ゲームを足したら1枚作る |
| `daily/` | 毎日の自動制作：手順書 `PLAYBOOK.md`、ネタ帳 `topics.md`、記事の台帳 `articles.json`（一覧・サイトマップはここから作る） |
| `tools/` | `build-lists.mjs`（一覧・トップ新着・関連記事・sitemap を台帳から作り直す）、`og.mjs`（共有画像）、`check-site.mjs`（公開前の品質チェック） |
| `.github/workflows/daily.yml` | 毎日のプルリクエストをチェックし、合格したら自動マージ→反映を待って IndexNow で検索エンジンへ通知 |
| `public_html/sitemap.xml` | 検索エンジン向けのページ一覧。ゲームを足したら追記する |
| `public_html/about.html` ほか | このサイトについて・プライバシーポリシー・利用規約 |

反映のしくみ：Cronが GitHub の main の最新コミットを確認し、前回と違えば `public_html/` の中身を上書きします（サーバー側のファイルは消しません）。
