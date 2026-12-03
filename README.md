# NOIR ARCADE（noirarcade.com）

大人向けブラウザゲームサイト。`public_html/` の中身が main に入ると、GitHub Actions がエックスサーバー（nachubio.xsrv.jp の `noirarcade.com/public_html`）へ自動で送ります。

- 表現の上限は CERO D（17歳以上）相当。R18/Z相当は扱わない。全作品に対象年齢を表示。
- 色気のある作品は `public_html/adult/`（18歳確認つきの大人エリア）へ。広告枠もアダルト属性はここだけ。
- 広告（忍者AdMax）の枠は `data-admax` の付いた要素。コードを受け取ったら貼り替えて `hidden` を外す。

| パス | 中身 |
| --- | --- |
| `public_html/index.html` | トップページ |
| `public_html/games/safecracker/` | ミッドナイト・セーフクラッカー（12+） |
| `public_html/adult/` | 大人エリア（年齢確認） |
| `public_html/about.html` ほか | このサイトについて・プライバシーポリシー・利用規約 |

初回だけ：リポジトリの Settings → Secrets and variables → Actions に `XSERVER_SSH_KEY`（ayudar-site と同じ秘密鍵）を登録する。
