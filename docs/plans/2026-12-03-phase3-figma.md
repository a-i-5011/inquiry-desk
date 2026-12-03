# Phase 3: Figma（トークン・基本部品・一覧画面）

## 概要

[ワイヤーフレーム](../design.md)（作業時は `docs/design/wireframes.md`。いまは `docs/design.md` にまとめた） をもとに、Figma ファイル `inquiry-desk` に3つのページ（00 Tokens・10 Components・20 Screens）を作る。

- トークン（色・文字サイズ・角丸・影）を、`app/assets/css/main.css` の `@theme` と同じ名前と値で Figma の Variables（影は Effect style）に写す
- 基本部品の Button・Badge・TextField を、props と同じ名前のプロパティを持つ Component set として作る
- 一覧画面（1280）のフレームを、上の部品のインスタンスとダミーのデータで組む
- Figma MCP の remote サーバーで書き込める場合は Claude が `use_figma` で作り、書き込めない場合は開発者が手で作る
- 作ったフレームの URL を `docs/design/wireframes.md` の末尾の表に書き、Phase 4（MCP からの部品づくり）と Phase 6（designs アドオン）に渡す

## 完了条件

- [x] Figma の Variables に、`@theme` の色 20 個（`transparent`・`current` を除く）と文字サイズ 6 個・行の高さ 6 個・角丸 4 個が、同じ名前と値で入っている
- [x] 影 2 個（`shadow/sm`・`shadow/md`）が Effect style として、`@theme` と同じ値で入っている
- [x] 00 Tokens ページに、色・文字・角丸と影の見本のフレームがある
- [x] 10 Components ページに Button（`variant` = primary / secondary / danger、状態 = default / hover / focus / disabled / loading）・Badge（`variant` = info / primary / warning / success / danger / neutral）・TextField（状態 = default / focus / error / disabled）の Component set があり、色・文字サイズ・角丸が Variables に結び付いている
- [x] 20 Screens ページに一覧画面（1280）のフレームがあり、ワイヤーフレームの「3. 一覧」の配置（ヘッダー・h1 と件数・絞り込み・並び替えと件数・表・ページネーション）になっている。データは架空のもの
- [x] `docs/design/wireframes.md` の表に、Tokens / Color、Components / Button・Badge・TextField、Screens / 一覧 1280 のフレームの URL がある
- [x] Figma で配置を変えた場合、`wireframes.md` の図と表も直してある
- [x] MCP でできたこと・できなかったことが、根拠（ツールの結果やエラー）つきでこのプランに書いてある
- [x] アクセストークンの値が、会話・リポジトリのファイルのどちらにも無い
- [x] コードとトークン（`app/`、`main.css`、`package.json`）を書き換えていない
- [x] （追加）一覧を PC（1280・1024）、タブレット縦（768）、モバイル（375）の幅で作り、モバイルの絞り込みを開いた画面もある
- [x] （追加）画面幅ごとの配置の決めごとと URL が `wireframes.md` にある
- [x] （追加）詳細・対応入力の画面が 1280・768・375 と、1280 の入力エラーの状態である

## 背景

### Figma MCP サーバーの現状（2026-12-03 に公式ドキュメントで確認）

| 項目 | remote | desktop |
|---|---|---|
| 接続先 | `https://mcp.figma.com/mcp` | `http://127.0.0.1:3845/mcp`（Figma デスクトップアプリの Dev Mode で有効にする） |
| 読み取り | `get_design_context`、`get_metadata`、`get_screenshot`、`get_variable_defs` ほか | 同じく可 |
| 書き込み（キャンバス） | 可。`use_figma`（Plugin API のコードを実行し、ページ・フレーム・コンポーネント・Variant・Variables・スタイル・テキストを作る）、`create_new_file`（下書きに新しいファイル） | 不可（キャンバスへの書き込みに対応しないと明記） |
| 必要なプラン | 書き込みは Professional・Education・Organization・Enterprise。下書き以外に書くには Full 席。Starter は不可 | Professional 以上の Dev か Full 席 |
| 回数の上限 | Starter、または View・Collab 席は月 20 回。Professional の Full・Dev 席は 1 日 200 回・1 分 10 回 | 同じ表（サーバーの種類では分けていない） |

- 書き込みの注意（Write to canvas のページ）: 1 回の結果は最大 48,000 バイト、`use_figma` は新しい画像を足せない、フォントはアカウントにあるものだけ、出力は人の確認が要る。「下書きか複製で試す」よう勧めている
- Claude Code への接続: 推奨は公式プラグイン `claude plugin install figma@claude-plugins-official`（Figma のスキルも入る）。手動なら `claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp` のあと、新しいセッションで `/mcp` → `figma` → Authenticate → ブラウザで Allow access。OAuth なので、アクセストークンを手で発行・保存する必要がない
- 接続の確かめ方: `whoami` ツールでアカウント・プラン・席が分かる
- 出典
  - https://developers.figma.com/docs/figma-mcp-server/
  - https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/
  - https://developers.figma.com/docs/figma-mcp-server/local-server-installation/
  - https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/
  - https://developers.figma.com/docs/figma-mcp-server/write-to-canvas/
  - https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/
  - https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server

### このプロジェクトでの判断

- **remote サーバーを user スコープで入れる**: 書き込みは remote だけ。プロジェクトの `.mcp.json` には書かず、認証も OAuth なので値がリポジトリに入らない
- **ファイルは下書き（Drafts）に作る**: Full 席が無くても書け、公式も下書きでの試行を勧めているため。共有が要れば後でチームへ移す
- **Starter プランなら書き込みはしない**: 月 20 回では作り切れず、そもそも書き込みが対象外。手で作り、MCP は Phase 4 の読み取りに回数を残す
- **Community の UI キットは使わない**: トークンを `main.css` と一致させるのが目的で、キットの色や部品を持ち込むと食い違いの元になるため。ライセンスの確認も要らなくなる
- **Variables の名前**: `@theme` の `--color-text-muted` → `color/text-muted`、`--text-sm` → `text/sm`、`--text-sm--line-height` → `text/sm/line-height`、`--radius-md` → `radius/md`。値は px に直す（rem × 16）。行の高さは倍率のまま（Figma では % で使う）
- **影は Variables に置けない**ので Effect style（`shadow/sm`・`shadow/md`）にする
- **フォント**: `--font-sans` の先頭の Hiragino Sans はアカウントに無い可能性があるので、Figma では Noto Sans JP を使う（`main.css` の候補の3番目）。名前は Variables の `font/sans` に文字列で置く

## 手順

### 共通の準備（開発者）

1. Figma のプランと席を確かめる（Starter か Professional 以上か、Full 席か）
2. Professional 以上なら、ターミナルで次のどちらかを行う。値をこの会話に貼らない
   - `claude plugin install figma@claude-plugins-official`
   - `claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp`
3. Claude Code を立ち上げ直し、`/mcp`（プラグインなら `/plugin`）で Authenticate → ブラウザで Allow access
4. Phase 3 のセッション（このセッション）に「接続した」と伝える。接続した MCP のツールは新しいセッションでしか読み込まれない場合があるので、そのときは管理セッションに Phase 3 の続き用のセッションを立ててもらう

### A. MCP で書き込める場合（Claude が作る）

1. `whoami` でプランと席を確かめ、結果（値ではなくプラン名と席の種類）をこのプランに書く
2. `create_new_file` で下書きに `inquiry-desk` を作る
3. `use_figma` でページ `00 Tokens`・`10 Components`・`20 Screens` を作る
4. Variables のコレクション `tokens` を作り、色・文字サイズ・行の高さ・角丸・フォントを入れる。Effect style の影を2つ作る
5. 00 Tokens に見本のフレーム（Color・Typography・Radius / Shadow）を作る
6. 10 Components に Button・Badge・TextField の Component set を作る。塗り・文字の色・角丸は Variables に結び付け、プロパティ名は props と揃える（`variant`、`state`、`label` など）
7. 20 Screens に「一覧 1280」を作る。部品はインスタンスで置き、データは架空（スタッフ A、`example.com` など）
8. `get_variable_defs` と `get_screenshot` で読み返し、値と見た目を確かめる
9. フレームの URL（`node-id` 付き）を `wireframes.md` の表に書く

1 回の `use_figma` を小さく分け（ページ単位・部品単位）、48,000 バイトの上限と 1 分 10 回の上限に掛からないようにする。

### B. 手で作る場合（開発者が作る）

1. Claude が、Variables に入れる名前と値の表（下の「トークンの写し方」）と、部品のプロパティの一覧を `docs/design/figma-handoff.md` に書く
2. 開発者が Figma で下書きに `inquiry-desk` を作り、表のとおりに Variables・Effect style・3つのページ・部品・一覧画面を作る
3. 開発者がフレームの URL を渡す。Claude が `wireframes.md` の表に書く
4. MCP の読み取りだけ使える場合（Starter の月 20 回など）は、`get_variable_defs` を1回だけ呼んで名前と値の一致を確かめる。使えなければ、開発者に Variables の画面のスクリーンショットをもらって照らし合わせる

### トークンの写し方

| `@theme` | Figma の Variables | 型 | 値 |
|---|---|---|---|
| `--color-surface` ほか 20 個 | `color/surface` ほか | Color | `main.css` の16進数のまま |
| `--text-xs`〜`--text-2xl` | `text/xs`〜`text/2xl` | Number | 12・14・16・18・20・24 |
| `--text-*--line-height` | `text/xs/line-height` ほか | Number | 1.5・1.6・1.7・1.6・1.5・1.4 |
| `--radius-sm`〜`--radius-full` | `radius/sm`〜`radius/full` | Number | 4・6・8・9999 |
| `--font-sans` | `font/sans` | String | `Noto Sans JP`（理由は背景） |
| `--shadow-sm`・`--shadow-md` | Effect style `shadow/sm`・`shadow/md` | Drop shadow | 0 1 2 0 `#1B2230` 8%、0 2 8 0 `#1B2230` 12% |

`--color-transparent`・`--color-current` は Figma に対応する値が無いので写さない。

## 検証

- `get_variable_defs`（使えれば）か Variables の画面で、上の表と1つずつ照らし合わせる。食い違いがあれば Figma 側を直す（コードは変えない）
- `get_screenshot` か目視で、一覧 1280 がワイヤーフレームの配置どおりか確かめる
- 部品の文字と背景の組み合わせが、Phase 1 のコントラスト比の表にある組み合わせだけか確かめる
- `wireframes.md` の URL を開いて、目的のフレームが出るか確かめる
- `git diff --stat` で、変えたのが `docs/design/` とこのプランだけか確かめる。`grep` でトークンらしい文字列（`figd_` など）が無いか確かめる

## 自己レビュー

手順 A（MCP で書き込む）で進めた。`whoami` の結果はプラン tier `pro`、席 `Full`（プラン名・席の種類だけ記録し、識別子は書かない）。Figma ファイルは下書きに `inquiry-desk` として作った。

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| Variables（色 20・文字サイズ 6・行の高さ 6・角丸 4） | [x] | コレクション `tokens`（モード `Value`）に 37 個（左の 36 個と `font/sans`）を作った。`get_variable_defs` で読み返した色 20 個と文字サイズ 6 個（px を rem に直したもの）を、`main.css` から `grep` した値と `diff` で比べ、26 件とも一致した。各変数に WEB のコード構文（`var(--color-surface)` など）と用途を絞った scope を付けた |
| 影 2 個 | [x] | Effect style `shadow/sm`（0 1 2 0、`#1B2230` 8%）と `shadow/md`（0 2 8 0、`#1B2230` 12%）を作った。値は `main.css` の `--shadow-*` と同じ |
| 00 Tokens の見本 | [x] | フレーム Color（20 色、名前・16 進数・CSS 変数名つき）、Typography（6 段階）、Radius / Shadow を作り、スクリーンショットで確かめた。見本の塗りと角丸は Variables に結び付けてある |
| 10 Components の Button・Badge・TextField | [x] | Button は `variant`（primary / secondary / danger）× `state`（default / hover / focus / disabled / loading）の 15 個、Badge は `variant` 6 個、TextField は `state` 4 個の Component set。塗り・線・文字の色・角丸を Variables に、文字を Text style（`text/sm/bold` など）に結び付けた。文字は Text のプロパティ（`label`・`hint`・`value`）にした。スクリーンショットで、文字の切れや重なりが無いことを確かめた |
| 20 Screens の一覧 1280 | [x] | フレーム「一覧 1280」（1280×950）。ヘッダー・h1 と件数・絞り込み・並び替えと件数・表（8 行）・ページネーションを、ワイヤーフレームの「3. 一覧」の順に置いた。Button・Badge・TextField はインスタンスで置いている。データは架空（スタッフ A〜C、山田 花子は Phase 1 の `useCurrentStaff` と同じ架空の名前）。`get_screenshot` で確かめた |
| wireframes.md の URL | [x] | 末尾の表に 8 フレームの URL を書いた。node-id は作成時に MCP が返した ID。一覧 1280 は `get_screenshot`、ほかは作成時のスクリーンショットで、その ID にフレームがあることを確かめた。ブラウザでは開いていない |
| 配置を変えたときの wireframes.md | [x] | 配置は変えていない。部品のプロパティを `state` の軸にまとめたので、「5. 基本部品」の説明を直した。select を TextField で代わりに置いたことも表の下に書いた |
| MCP でできたこと・できなかったこと | [x] | 下の「MCP でできたこと・できなかったこと」 |
| アクセストークン | [x] | 接続は公式プラグイン（user スコープ）と OAuth。`.mcp.json` は作っていない。`grep -rnE 'figd_\|access_token\|Bearer '` の該当はこのプランの検証の行だけ |
| コードとトークンを変えていない | [x] | リポジトリでこのセッションが書いたのは `docs/design.md`（作業中は `docs/design/wireframes.md`）とこのプランだけ。`git status` の `package.json`・`pnpm-lock.yaml`・全体プラン・`server/`・`shared/` の変更は、ほかのセッション（Phase 2・管理）のもの |

コントラスト: 部品と画面で使った文字と背景の組み合わせ（text-muted / surface-muted、primary / surface、各色 / 各 subtle、text-inverse / primary・primary-hover・danger、danger / surface）は、どれも Phase 1 のコントラスト比の表にあり、基準を満たしている。

### MCP でできたこと・できなかったこと

- できた: `whoami`（プランと席の確認）、`create_new_file`（下書きにファイル作成）、`use_figma` でページ・Variables（コード構文と scope つき）・Effect style・Text style・Component set とプロパティ・インスタンスを使った画面、`get_variable_defs` と `get_screenshot` での読み返し
- `use_figma` は計 24 回（画面幅と詳細の追加、失敗した 1 回を含む）、ほかのツールは 7 回ほど。1 日 200 回の上限には遠い
- できなかった・制約
  - 新しいファイルには、Material 3・Simple Design System・Apple の UI キットが最初から「追加済みのライブラリ」として付いていた（`get_libraries` の結果）。トークンを `main.css` と一致させるため、どれも使っていない（背景の判断のとおり）
  - Variables の数値は 32 ビットの小数で持つため、行の高さ 1.6 は `get_variable_defs` で `1.600000023841858` と返る。Figma の画面では 1.6 と表示される。Phase 4 で読むときは丸めて扱う
  - 行の高さの変数は、Figma では px の値としてしか文字に結び付けられないため、結び付けずに倍率の記録として置いた（scope なし）。Text style には % で入れた
  - フォーカスの輪（outline 2px・offset 2px）は、Figma に outline-offset が無いため、影 2 枚（surface 2px と focus 4px の spread）で表した
  - `font/sans` の値は Noto Sans JP。Hiragino Sans は Figma で使えるフォントに無かった（`listAvailableFontsAsync` で確認）

### 計画から変えた点

- Text style（`text/{xs〜2xl}/{regular,bold}`）を足した。部品と画面で文字の指定を揃えるため。文字サイズは Variables に結び付けてある
- Badge の対応（未対応・対応中…）を示す行を、Components ページに足した。Component set の `label` の既定値が全種類で「ラベル」になるため、実際の言葉はインスタンスで見せる
- 部品のプロパティは、props の `isDisabled`・`isLoading` ではなく `state` の 1 軸にした。hover・focus は props ではない状態のため、1 つの軸で一覧にしたほうが見比べやすい。対応は Button と TextField の description と `wireframes.md` に書いた

### コードとの食い違い（コードは変えていない。報告のみ）

- `danger` の hover に当たるトークン（`--color-danger-hover` など）が無い。Figma の Button の danger・hover は色を変えず下線で仮に表している。Phase 4 で BaseButton を作るときに、トークンを足すか決める

### 追加: 画面幅ごとの一覧（作業の途中でユーザーが依頼）

- 依頼: 「モバイル表示も作って」「確認は PC、タブレット、モバイルで」。事業所や会社ではタブレットで使う場面が多い
- 要件定義の「8. 範囲外」に「スマートフォン向けの画面」があるため、作る前にユーザーに確かめた。答えは「要件に入れて実装もする」。要件定義と全体プランはこのセッションでは書き換えず、管理セッションへの報告に書く

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| 一覧 1024・768・375 と、375 の絞り込み | [x] | フレーム「一覧 1024」（1280 を複製して幅を変えたもの）、「一覧 768」、「一覧 375」、「一覧 375 絞り込み」を作り、それぞれスクリーンショットで確かめた |
| 配置の決めごとと URL | [x] | `wireframes.md` に「画面幅ごとの一覧」の表と図、5 つの URL を足した |

- 1024 で確かめたら、絞り込みのキーワード欄が 108px に潰れていた。1280 の配置のままでは 1024 で崩れる、という要件（1024〜1920 で崩れない）に当たる問題。欄の幅を詰め、ボタンを次の行に折り返す形にした。Phase 4 の実装でも同じ折り返しが要る
- 768 は表を残し、列を 4 つにした。375 はカードにした。理由は `docs/design.md` に書いた
- Button の高さ 40px は、指で押すには 44px 以上が望ましい。大きさの種類を足すかは Phase 4 で決める（コードは変えていない）

### 追加: 詳細・対応入力の画面（ユーザーが依頼）

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| 詳細 1280・768・375 | [x] | 同じ組み立ての手順を幅だけ変えて 3 回実行し、それぞれスクリーンショットで確かめた。並びはワイヤーフレームの「4. 詳細・対応入力」（左 2：右 1、フォームを履歴より上）に合わせ、768 と 375 では 1 列に積んだ |
| 詳細 1280 入力エラー | [x] | 1280 を複製し、対応状況「対応中」で担当者・次の対応日・対応内容が空の例にした。エラーの要約（件数とリンク）、TextField の `state=error`、対応内容の枠の赤い線とメッセージ。スクリーンショットで確かめた |
| wireframes.md | [x] | 「画面幅ごとの詳細」の表と、4 つの URL を足した |

- 顧客の名前・会社名・連絡先は架空（田中 太郎、例示テクノロジー株式会社、`tanaka@example.com`、`03-0000-0000`）
- 375 ではフォームまでのスクロールが長い。並びを変えるかページ内リンクを置くかは Phase 5 で決める（`docs/design.md` に記録）
- エラーの要約に付けたレイヤー名が、最初は「見出しにフォーカス」となっていて、ワイヤーフレームの「最初のエラーの欄にフォーカス」と食い違っていた。ワイヤーフレームに合わせて名前を直した

### ドキュメントの整理（作業の最後にユーザーと決めた）

- `docs/design/wireframes.md` と、そこに足した Figma の URL・決めごとを、`docs/design.md` の1枚にまとめ直した。`docs/design/` フォルダは無くした
- 理由: 今の量なら1枚で読め、Phase 4・5・6・9 が見る場所を1つに決められるため。URL といま正しい決めごとは `docs/design.md` に、決めた経緯はこのプランに分ける
- まとめるときに、元の文書の食い違いを1つ直した。詳細の部品の表に「1024px では右の列を本文の下に回す」とあり、画面幅ごとの表（1024 は 1280 と同じ2列）と合わなかった。Figma で決めた2列にそろえた
- 上の自己レビューの表にある `wireframes.md` は、作業した時点の名前。中身はすべて `docs/design.md` に移した
- 管理セッションへ: 全体プランの Phase 3 の行のリンク `../design/wireframes.md` を `../design.md` に直してほしい。CLAUDE.md の `docs/local/` の説明にある「`docs/design/` など」も、フォルダを作らないなら直すか決めてほしい

## つまずいたこと

- このセッションで `claude` を起動したとき、フォルダを信頼するかの確認が出て止まった。ユーザーがターミナルで答えた
- プラグインを入れた直後は MCP が「Needs authentication」のままで、Figma のツールが見つからなかった。`/mcp` で認証したあと、ToolSearch にサーバー名（`plugin:figma:figma`）を含めて探すと読み込まれた。新しいセッションは要らなかった
- Component を `resize()` したあとに自動レイアウトの幅が固定に戻り、Button の幅が 32px に潰れた。`resize()` のあとで `primaryAxisSizingMode = 'AUTO'` を付け直して直した
- select の値の末尾に付けた「▾」が画面に出なかった。原因は確かめていない。Select の部品を作るときに、矢印は文字ではなくアイコンで置く

## NEXT_ACTION

- コミット: ユーザーの確認後、`docs/design.md` とこのプランだけをステージする
- Phase 4（MCP からフレームを読んで部品を作る）
  1. 新しいセッションでも Figma のツールが見つからないときは、ToolSearch に `plugin:figma:figma` を含めて探す
  2. `figma:figma-design-to-code` のスキルを読み込んでから、`get_design_context` に Badge（`fileKey=ou09MOKVcRf8QUNXZ5dIy0`、`nodeId=4:49`）か Button（`4:35`）を渡す。`clientFrameworks` は `vue`
  3. 返ったコードは参考として扱い、色・文字サイズ・角丸は `main.css` のトークンのクラス（`bg-info-subtle`、`text-xs`、`rounded-full` など）に置き換える。Variables のコード構文が `var(--color-*)` なので、対応はそのまま読める
  4. `get_variable_defs` の行の高さは丸めて読む（32 ビットの小数）
  5. danger の hover のトークンを足すか決める（上の「コードとの食い違い」）
  6. BaseSelect を作ったら、Figma の一覧 1280 の select（いまは TextField で代用）を差し替えるか、差し替えないことを記録する
- Phase 6（designs アドオン）で使う URL: `docs/design.md` の「フレームの URL」。Button は `node-id=4-35`、Badge は `4-49`、TextField は `4-71`、一覧画面は `5-2`。ファイルは下書きにあり、Storybook で表示するときに見る人の Figma のログインが要るかは Phase 6 で確かめる
- 管理セッションへ: 要件定義の「8. 範囲外」から「スマートフォン向けの画面」を外し、表示の非機能要件（1024〜1920px）に 768px と 375px を足すこと、全体プランの完了条件と Phase 4・5 の作業に画面幅ごとの一覧を入れることを決めてもらう
- Phase 5 への追加: 詳細は 1024 以上で 2 列（右 360px）、768〜1023 で 1 列（顧客と現在の状態だけ 2 列）、767 以下ですべて 1 列（`docs/design.md` の「画面幅ごとの詳細」）。入力エラーの見た目は「詳細 1280 入力エラー」（`node-id=12-324`）
- Phase 4 への追加: 一覧は 1024 以上で表（6 列）、768〜1023 で表（4 列）、767 以下でカードに切り替える（`docs/design.md` の「画面幅ごとの一覧」）。モバイルの絞り込みの画面は、開いたら見出しにフォーカスを移し、閉じたら元のボタンに戻す
- 余裕があれば: 一覧の状態（0 件・読み込み中・エラー）、詳細の保存中・見つからない、新規登録のフレーム
- 確かめていないこと: `docs/design.md` の URL をブラウザで開くこと、Figma の Dev Mode での見え方
