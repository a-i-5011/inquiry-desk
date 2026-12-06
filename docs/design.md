# デザイン

デザインを実装するときのルールと、Figma とコードの対応の決まりをまとめる。

- 要件は [要件定義](requirements.md) を正とする
- 色・文字サイズ・角丸・影は、コードの `app/assets/css/main.css` の `@theme` を正とする。Figma はそれを写したもの
- 画面の配置と見た目は Figma のフレームを、部品の種類と状態は Storybook を見る。この文書には、Figma や Storybook を開けば分かることを書かない

## 1. 概要

| 項目 | 内容 |
|---|---|
| Figma ファイル | [inquiry-desk](https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk) |
| 対象の幅 | PC・タブレット・モバイル（「5. 画面幅」） |
| 使わないもの | Community の UI キット。トークンをコードと一致させるため |

タブレットとモバイルも対象にしている（要件定義「利用環境」）。事業所や会社ではタブレットで使う場面が多いため。

## 2. Figma ファイル

- ページの名前と並びは、Storybook のサイドバー（トークン / 基本部品 / 組み合わせ）と揃える
- フレームの名前は「Screens / 一覧 1280」のように、画面と幅の数字で付ける
- フレームの URL とノード ID は `app/stories/figma.ts` の `FIGMA_FRAMES` を正とする。Figma にフレームを足したら、ここにも足す。ノード ID は URL の `node-id=1-56` の形で書く（Figma MCP に渡すときは `1:56` に直す）

## 3. トークンの対応

色のトークンはライトモードの値だけを持つ。ダークモードには対応していない（`prefers-color-scheme` を見ない）。

Figma の Variables は、コレクション `tokens`（モード `Value`）の1つにまとめる。名前は `@theme` の名前から作り、値は同じにする。

| `@theme` | Figma | 種類 | Figma で結び付ける先 |
|---|---|---|---|
| `--color-*` | Variable `color/*` | Color | 背景（`surface*`・`*-subtle`）、線（`border*`・`focus`）、文字（`text*`）、両方（`primary` などの意味の色） |
| `--text-*` | Variable `text/*` | Number | 文字サイズ |
| `--text-*--line-height` | Variable `text/*/line-height` | Number | 結び付けない（下の「Figma だけの制約」） |
| `--radius-*` | Variable `radius/*` | Number | 角丸 |
| `--font-sans` | Variable `font/sans` | String | フォント |
| `--shadow-*` | Effect style `shadow/*` | 影 | — |
| （文字サイズと行の高さの組） | Text style `text/{サイズ}/{regular,bold}` | 文字 | — |

- 各 Variable には WEB のコード構文（`var(--color-surface)` など）を付ける。Figma MCP の `get_variable_defs` はこの名前で返すので、そのまま CSS の変数名として読める
- 写さないもの: `--color-transparent`・`--color-current`（Figma に対応する値が無い）
- Figma で値を足したくなったら、先に `main.css` のトークンに足してから Figma に写す
- 一致の確かめ方: `get_variable_defs` で読み返した色と文字サイズを、`main.css` から取り出した値と `diff` で比べる。トークンを足したり変えたりしたら、Figma に写したあとでこの比較をする

### フォント

コードと Figma の両方で Noto Sans JP を使う。コードはフォントのファイルをアプリから配り、外部のフォント配信には通信しない。`--font-sans` の2番目以降（Hiragino Sans など）は、読み込みが終わるまでの代わり。

### Figma だけの制約

| 項目 | コード | Figma | 理由 |
|---|---|---|---|
| 行の高さ | 倍率（1.6 など） | Text style に % で入れる。Variable は文字に結び付けない | Figma の行の高さの Variable は px として扱われる |
| 数値の精度 | 1.6 | `get_variable_defs` では 1.600000023841858 | Variables の数値は 32 ビットの小数。読むときは丸める |
| フォーカスの輪 | `outline` 2px・`outline-offset` 2px（`focus`） | 影 2 枚（`surface` 2px と `focus` 4px の広がり） | Figma に outline-offset が無い |

### 色の組み合わせとコントラスト比

基準は、文字が 4.5（WCAG 2.x AA）、線やフォーカスの輪など文字以外が 3（AA）。下の組み合わせだけを使い、すべて基準を満たす。色を変えたら計算し直してこの表を更新する。

計算のしかた: `main.css` の16進数を sRGB の 0〜1 に直し、各チャンネルを線形化する（0.04045 以下は ÷12.92、それ以外は ((c+0.055)/1.055)^2.4）。相対輝度 L = 0.2126R + 0.7152G + 0.0722B。比は (明るいほうの L + 0.05) / (暗いほうの L + 0.05)。描いた画面の確かめは Storybook の a11y アドオン（axe）で行う。

| 前景 | 背景 | 比 | 基準 | 使う場所 |
|---|---|---|---|---|
| `text` | `surface` | 15.93 | 4.5 | 本文 |
| `text` | `surface-muted` | 14.59 | 4.5 | ページの背景の上の本文 |
| `text-muted` | `surface` | 7.54 | 4.5 | 補足・件数 |
| `text-muted` | `surface-muted` | 6.90 | 4.5 | Badge の neutral |
| `primary` | `surface` | 6.36 | 4.5 | リンク |
| `primary-hover` | `surface` | 8.41 | 4.5 | リンクの hover |
| `text-inverse` | `primary` | 6.36 | 4.5 | Button の primary |
| `text-inverse` | `primary-hover` | 8.41 | 4.5 | Button の primary の hover |
| `primary` | `primary-subtle` | 5.49 | 4.5 | Badge の primary |
| `danger` | `surface` | 6.57 | 4.5 | エラーのメッセージ |
| `danger` | `danger-subtle` | 5.75 | 4.5 | Badge の danger |
| `text-inverse` | `danger` | 6.57 | 4.5 | Button の danger |
| `text-inverse` | `danger-hover` | 8.96 | 4.5 | Button の danger の hover |
| `success` | `surface` | 5.90 | 4.5 | — |
| `success` | `success-subtle` | 5.20 | 4.5 | Badge の success |
| `warning` | `surface` | 6.33 | 4.5 | — |
| `warning` | `warning-subtle` | 5.64 | 4.5 | Badge の warning |
| `info` | `surface` | 6.59 | 4.5 | — |
| `info` | `info-subtle` | 5.74 | 4.5 | Badge の info |
| `border-strong` | `surface` | 4.66 | 3 | 入力欄の枠 |
| `focus` | `surface` | 6.36 | 3 | フォーカスの輪 |
| `focus` | `surface-muted` | 5.82 | 3 | ページの背景の上のフォーカスの輪 |

## 4. 部品の対応

Figma の部品の種類（Variant）とプロパティは、コンポーネントの props の名前と値に揃える。Storybook の Controls と Figma のプロパティが同じ言葉になるようにする。props に無い状態は、次のように読み替える。

| Figma のプロパティ | コード |
|---|---|
| `state=hover` | CSS の `:hover` |
| `state=focus` | CSS の `:focus-visible` |
| `state=disabled` | `isDisabled=true` |
| `state=loading`（Button） | `isLoading=true` |
| `state=error`（TextField） | `error` にエラーの文を渡したとき（`aria-invalid=true`） |
| `label` などのテキスト | スロットか、同じ名前の props |

- 塗り・線・文字の色・角丸は Variables に、文字は Text style に結び付ける。任意の値を直接入れない
- 押せるものの高さは、タブレットとモバイルで 44px、PC で 40px（大きさの種類の props は無い）。Figma の Button は 40px の1種類で、44px の形は足さない。画面幅で変わる高さはコードを正とする
- 入力欄の並びは、ラベル → 欄 → 補足 → エラー。エラーのときも補足を残す
- エラーの文は太字の赤（コードは `text-xs font-bold text-danger`、Figma は `text/xs/bold` と `color/danger`）
- 必須の欄は、ラベルの後ろの「*」で示す（`danger` の色。読み上げでは `aria-required`）。「必須」とだけ書いた補足は置かない

### Badge の対応

- 色だけで状態を伝えないため、Badge には文字を必ず入れる
- 対応状況は4つとも色を分ける。優先度は高だけ `danger` にし、中と低は `neutral` で文字で区別する。対応状況と同じ表で色が多くなりすぎないようにするため
- 値と種類の対応は、コードの InquiryStatusBadge・InquiryPriorityBadge を正とする

## 5. 画面幅

この文書では、画面幅を「PC」「タブレット」「モバイル」の3つの呼び名で書く。Figma のフレームの名前と Storybook の viewport は幅の数字で呼んでいるので、次の表で読み替える。

| 呼び名 | 画面幅 | Tailwind | 想定する端末 | Figma のフレーム | Storybook の viewport |
|---|---|---|---|---|---|
| PC | 1024px 以上 | `lg:` | 社内の PC、ノート PC、タブレット横 | 1280、1024 | `pc1280`、`pc1024` |
| タブレット | 768〜1023px | `md:` | タブレット縦 | 768 | `tablet768` |
| モバイル | 767px 以下 | 接頭辞なし | スマートフォン | 375 | `sp375` |

- 切り替えの境目は 1024px と 768px
- コードの Tailwind はモバイルを基準に書き、`md:` でタブレット、`lg:` で PC の形に変える
- PC の中で並びが変わるところは「PC の狭い幅」（1024px 付近）と書く。並びが変わる画面だけ 1024 のフレームを作る

## 6. 画面ごとの決まり

配置は Figma のフレームを見る。ここには、フレームからは読み取れない決まりと理由だけを書く。

### 一覧

- 並び替えは表の見出しではなく select にする。キーボードと読み上げで分かりやすいため
- キーワードは「検索」ボタンか Enter で反映する。1文字ごとに URL と履歴を変えないため
- 「条件をクリア」は絞り込み（対応状況・種別・担当者・キーワード）だけを解除して1ページ目へ戻る。並び替えと表示件数は見方の好みで、0件の原因にならないので残す
- 長い件名は1行で省略し、`title` かリンク先で全文を読めるようにする
- ページ移動は、今のページに `aria-current="page"`。前へ・次へは端で押せない
- 絞り込みのあとは、件数の表示を `aria-live="polite"` で読み上げる
- 詳細で保存して戻ってきたときは、保存したことの知らせにフォーカスを移して読み上げる
- タブレットで表を残すのは、複数の問い合わせを見比べながら割り振る使い方（UC-01）を保つため。列を減らす代わりに、受付日と種別を件名の下に寄せる
- モバイルはカードにする。表のままだと横に流す必要があり、件名が読めないため
  - カード全体を押せるようにし、リンクの中身は件名だけにする（`a` の `::after` をカードいっぱいに広げる）。リンクの名前と見えている文字を一致させるため（WCAG 2.5.3）。カード全体を `a` で包み、件名を `aria-labelledby` にする形は、axe の `label-content-name-mismatch` に当たるので使わない
  - Badge・受付日などは `aria-describedby` でリンクの説明にする
- モバイルの絞り込みの画面は、開いたら見出しにフォーカスを移し、閉じたら「絞り込み」ボタンに戻す。「この条件で表示」で URL のクエリに反映するまで、履歴に積まない

### 詳細

- フォームを履歴より上に置く。UC-02 の「読んで記録する」の流れで、記録が主な操作だから
- モバイルでは、見出しの下に「対応の入力へ移動」のページ内リンクを置く。押すとフォームの枠を上端に合わせ、見出しにフォーカスを移す。並びは PC・タブレットとそろえたまま（顧客と現在の状態をフォームの前）にし、指で送るときの手間だけを減らすため
- モバイルのボタンは「一覧へ戻る」「保存する」の順に見えるが、DOM とフォーカスの順は「保存する」が先（PC・タブレットと同じ）。主ボタンを親指の届く右に置くため
- 入力エラーでは、フォームの見出しの下にエラーの要約（件数と、各欄へのリンク）、欄の下にメッセージを出す。サーバーから返った `fieldErrors` も同じ見た目で出す
- 「一覧へ戻る」と保存後は、詳細を開く前の条件の一覧に戻る（FR-D05、FR-D09）

## 7. Figma MCP の使い方

### つなぎ方（開発者が行う）

1. Figma は Professional 以上のプランの Full 席が要る（書き込みに必要。読み取りだけなら Dev 席でも使える）
2. ターミナルで公式プラグインを入れる: `claude plugin install figma@claude-plugins-official`
3. `claude` を起動し、`/mcp` → `plugin:figma:figma` → Authenticate → ブラウザで Allow access
4. 認証は OAuth で、ユーザーのスコープに保存される。プロジェクトの `.mcp.json` は作らない。アクセストークンを発行・保存しない

回数の上限はプランと席で決まり、変わることがある。作業の前に公式ドキュメントで確かめる。

### 読み方

1. `figma:figma-design-to-code` のスキルを読み込んでから、`get_design_context` に `fileKey` と、`app/stories/figma.ts` のノード ID を渡す。`clientFrameworks` は `vue`
2. 返ったコードは参考として扱う。色・文字サイズ・角丸は、トークンのクラス（`bg-info-subtle`、`text-xs`、`rounded-full` など）に置き換える
3. トークンの名前と値は `get_variable_defs` でも読める。行の高さは丸めて読む

### 書き込むときの注意（`use_figma`）

- 文字の塗りに `setBoundVariableForPaint` で色の Variable を結び付けると、結び付けは付いても前の色のまま描かれることがある。変数の実際の値を入れた塗りに結び付け直すと直る
- Variables の並び順は API で変えられない。並べ替えは Figma の画面で行う
- 要らなくなったレイヤーは消さず `visible=false` にしているものがある。消すときは、インスタンスで上書きしていないか確かめてから消す

## 8. Storybook との対応

- ストーリーの Design パネルに、Figma のフレームを埋め込んで並べる（`@storybook/addon-designs`。アクセストークンは使わない）。フレームは `app/stories/figma.ts` の `figmaDesign()` で渡す
- 埋め込みは Figma の画面をそのまま出すので、見る人のブラウザが Figma にログインしていて、このファイルを見られる必要がある

### Figma に無い部品

Figma の部品は Button・Badge・TextField の3つだけにする。ほかの基本部品は、Figma に部品として足さず、Storybook を正とする。画面のフレームでは、TextField のインスタンスや部品にしていない枠で代わりに置く。

理由: Figma とコードの両方に部品を持つと、片方だけ直したときに食い違う。Figma にはトークンと見た目の要になる3つの部品だけを置いてコードと一致させ、残りは Storybook を正とする。部品を足すときは、先に Storybook の形を正として Figma に写す。

### Figma に無い画面の状態

画面のフレームは、ふつうの表示と入力エラーだけを描く。0件・読み込み中・読み込みのエラー・保存中・通信のエラー・問い合わせが見つからない、などの状態は Figma に描かず、Storybook のストーリーを正とする。
