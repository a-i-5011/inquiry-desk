# デザイン

問い合わせ管理画面のデザインの入口。Figma のファイルと URL、コードのトークンとの対応、画面ごとの配置をこの1枚にまとめる。

- 要件は [要件定義](requirements.md) を正とする
- 色・文字サイズ・角丸・影は、コードの `app/assets/css/main.css` の `@theme` を正とする。Figma はそれを写したもの
- この文書には、いま正しい内容と、まだ決めていないことだけを書く
- Storybook でのストーリーと Figma のフレームの対応は「8. Storybook との対応」にある
- 図は mermaid の `block-beta`（配置）と `flowchart`（遷移）で描く。箱の大きさは比率の目安で、実寸ではない

## 1. 概要

| 項目 | 内容 |
|---|---|
| Figma ファイル | [inquiry-desk](https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk)（作成者の下書きにある） |
| 作り方 | Claude Code から Figma MCP（remote）の `use_figma` で書き込んだ。文言など一部は Figma の画面で直している |
| 作ったもの | トークン（Variables・スタイル）、基本部品 3 つ（Button・Badge・TextField）、一覧と詳細の画面（PC・タブレット・モバイル） |
| 確認した幅 | PC・タブレット・モバイル（それぞれの幅は「5. 画面幅」） |
| 使っていないもの | Community の UI キット。トークンをコードと一致させるため |

タブレットとモバイルも対象にしている（要件定義「利用環境」）。事業所や会社ではタブレットで使う場面が多いため。

## 2. Figma ファイル

### ページの構成

```mermaid
flowchart LR
  file["Figma ファイル: inquiry-desk"]
  file --> p1["00 Tokens"]
  file --> p2["10 Components"]
  file --> p3["20 Screens"]
  p1 --> t1["Color"]
  p1 --> t2["Typography"]
  p1 --> t3["Radius / Shadow"]
  p2 --> c1["Button / Badge / TextField"]
  p2 --> c2["Badge の対応"]
  p3 --> s1["一覧 1280 / 1024 / 768 / 375 / 375 絞り込み"]
  p3 --> s2["詳細 1280 / 1280 入力エラー / 768 / 375"]
```

- ページの名前は、Storybook のサイドバー（トークン / 基本部品 / 組み合わせ）と揃える
- 20 Screens は、上の行に一覧、下の行に詳細を、幅の広い順に左から並べている

### フレームの URL

Storybook の designs アドオンと、Figma MCP で読むときは、この表を使う。node-id は URL の `node-id=1-56` を `1:56` に直したもの。Storybook 側は `app/stories/figma.ts` に同じ表を持つ。フレームを足したら両方を直す。

| フレーム | URL |
|---|---|
| Tokens / Color | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=1-56 |
| Tokens / Typography | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=1-139 |
| Tokens / Radius / Shadow | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=1-160 |
| Components / Button | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=4-35 |
| Components / Badge | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=4-49 |
| Components / Badge の対応 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=4-73 |
| Components / TextField | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=4-71 |
| Screens / 一覧 1280 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=5-2 |
| Screens / 一覧 1024 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=8-221 |
| Screens / 一覧 768 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=8-76 |
| Screens / 一覧 375 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=7-52 |
| Screens / 一覧 375 絞り込み | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=9-170 |
| Screens / 詳細 1280 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=10-185 |
| Screens / 詳細 1280 入力エラー | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=12-324 |
| Screens / 詳細 768 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=11-205 |
| Screens / 詳細 375 | https://www.figma.com/design/ou09MOKVcRf8QUNXZ5dIy0/inquiry-desk?node-id=12-225 |

## 3. トークンの対応

Figma の Variables は、コレクション `tokens`（モード `Value`）の1つにまとめた。名前は `@theme` の名前から作り、値は同じにする。

| `@theme` | Figma | 種類 | 値 | Figma で結び付けられる先 |
|---|---|---|---|---|
| `--color-surface` ほか 21 個 | Variable `color/surface` ほか | Color | `main.css` の16進数のまま | 背景（`surface*`・`*-subtle`）、線（`border*`・`focus`）、文字（`text*`）、両方（`primary` などの意味の色） |
| `--text-xs`〜`--text-2xl` | Variable `text/xs`〜`text/2xl` | Number | 12・14・16・18・20・24（px） | 文字サイズ |
| `--text-*--line-height` | Variable `text/xs/line-height` ほか | Number | 1.5・1.6・1.7・1.6・1.5・1.4 | 結び付けない（記録だけ） |
| `--radius-sm`〜`--radius-full` | Variable `radius/sm`〜`radius/full` | Number | 4・6・8・9999（px） | 角丸 |
| `--font-sans` | Variable `font/sans` | String | `Noto Sans JP` | フォント |
| `--shadow-sm`・`--shadow-md` | Effect style `shadow/sm`・`shadow/md` | 影 | 0 1 2 0 `#1B2230` 8%、0 2 8 0 `#1B2230` 12% | — |
| （文字サイズと行の高さの組） | Text style `text/{xs〜2xl}/{regular,bold}` | 文字 | Noto Sans JP、行の高さは % | — |

- 各 Variable には WEB のコード構文（`var(--color-surface)` など）を付けた。Figma MCP の `get_variable_defs` はこの名前で返すので、そのまま CSS の変数名として読める
- 写していないもの: `--color-transparent`・`--color-current`（Figma に対応する値が無い）
- Figma で値を足したくなったら、先に `main.css` のトークンに足してから Figma に写す
- 一致の確かめ方: `get_variable_defs` で読み返した色と文字サイズを、`main.css` から取り出した値と `diff` で比べる。トークンを足したり変えたりしたら、Figma に写したあとでこの比較をする
- Storybook の「トークン / デザイントークン」は、`main.css` の `@theme` を文字列として読んで見本を描く。値をストーリーに書き写していないので、`main.css` を変えれば見本も変わる

### フォント

コードと Figma の両方で Noto Sans JP を使う。コードは `@fontsource-variable/noto-sans-jp`（可変フォント、太さ 100〜900、OFL-1.1）を `main.css` で読み込み、アプリから配る。外部のフォント配信には通信しない。文字の範囲ごとにファイルが分かれていて、画面で使う文字の分だけ読み込まれる（一覧の1ページ目で約 30 ファイル・630 KB、2回目からはキャッシュ）。`--font-sans` の2番目以降（Hiragino Sans など）は、読み込みが終わるまでの代わり。

### Figma だけの制約

| 項目 | コード | Figma | 理由 |
|---|---|---|---|
| 行の高さ | 倍率（1.6 など） | Text style に % で入れる。Variable は文字に結び付けない | Figma の行の高さの Variable は px として扱われる |
| 数値の精度 | 1.6 | `get_variable_defs` では 1.600000023841858 | Variables の数値は 32 ビットの小数。読むときは丸める |
| フォーカスの輪 | `outline` 2px・`outline-offset` 2px（`focus`） | 影 2 枚（`surface` 2px と `focus` 4px の広がり） | Figma に outline-offset が無い |

### 色の組み合わせとコントラスト比

WCAG 2.x の相対輝度で、`main.css` の値から計算した結果。基準は、文字が 4.5（AA）、線やフォーカスの輪など文字以外が 3（AA）。すべて基準を満たす。色を変えたら計算し直してこの表を更新する。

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

部品の種類（Variant）とプロパティの名前は、コンポーネントの props の名前と値に揃える。Storybook の Controls と Figma のプロパティが同じ言葉になるようにする。

| Figma | コンポーネント | Figma のプロパティ | props との対応 |
|---|---|---|---|
| Button | BaseButton | `variant` = primary / secondary / danger | `variant` |
| | | `state` = default / hover / focus / disabled / loading | `disabled` → `isDisabled=true`、`loading` → `isLoading=true`。`hover`・`focus` は CSS の `:hover`・`:focus-visible` |
| | | `label`（テキスト） | 表示する文字（スロット） |
| Badge | BaseBadge | `variant` = info / primary / warning / success / danger / neutral | `variant` |
| | | `label`（テキスト） | 表示する文字。必ず入れる |
| TextField | BaseTextField | `state` = default / focus / error / disabled | `error` → エラーメッセージを渡したとき（`aria-invalid=true`）、`disabled` → `isDisabled=true`、`focus` は `:focus-visible` |
| | | `label`・`hint`・`value`・`error`（テキスト） | `label`（`<label>` で結び付ける）、`hint`（`aria-describedby` で結び付く補足）、`value`、`error`（エラーの文。`state=error` のときだけ見える） |

- 塗り・線・文字の色・角丸は Variables に、文字は Text style に結び付けてある
- 押せるものの高さは、タブレットとモバイルで 44px、PC で 40px（大きさの種類の props は無い）。Figma の Button は 40px の1種類
- TextField の並びは、ラベル → 欄 → 補足 → エラー（コードの BaseTextField と同じ）。エラーのときも補足を残す
- 必須の欄は、ラベルの後ろの「*」で示す（`danger` の色。読み上げでは `aria-required`）。「必須」とだけ書いた補足は置かない

### Badge の対応

| 項目 | 値 | Badge の種類 |
|---|---|---|
| 対応状況 | 未対応 | info |
| 対応状況 | 対応中 | primary |
| 対応状況 | 回答待ち | warning |
| 対応状況 | 完了 | success |
| 優先度 | 高 | danger |
| 優先度 | 中・低 | neutral（文字で区別する） |

- 色だけで状態を伝えないため、Badge には文字を必ず入れる
- 優先度の中と低を色で分けないのは、対応状況と同じ表で色が多くなりすぎないようにするため。並び替えと文字で区別できる
- Component set の `label` の既定値は全種類で「ラベル」になるため、実際の言葉は「Badge の対応」のフレームでインスタンスとして見せている

## 5. 画面幅

この文書では、画面幅を「PC」「タブレット」「モバイル」の3つの呼び名で書く。Figma のフレームの名前と Storybook の viewport は幅の数字で呼んでいるので、次の表で読み替える。

| 呼び名 | 画面幅 | Tailwind | 想定する端末 | Figma のフレーム | Storybook の viewport |
|---|---|---|---|---|---|
| PC | 1024px 以上 | `lg:` | 社内の PC、ノート PC、タブレット横 | 1280（一覧・詳細）、1024（一覧だけ） | `pc1280`（PC 1280）、`pc1024`（PC 1024） |
| タブレット | 768〜1023px | `md:` | タブレット縦 | 768 | `tablet768`（タブレット 768） |
| モバイル | 767px 以下 | 接頭辞なし | スマートフォン | 375、375 絞り込み | `sp375`（モバイル 375） |

- 切り替えの境目は 1024px と 768px
- PC の中で並びが変わるところは「PC の狭い幅」（1024px 付近）と書く。いまは一覧の絞り込みのボタンが折り返すところだけ
- コードの Tailwind はモバイルを基準に書き、`md:` でタブレット、`lg:` で PC の形に変える

| 呼び名 | 一覧 | 詳細 |
|---|---|---|
| PC | 表（6列）。絞り込みは1行（狭い幅ではボタンを次の行に折り返す） | 2列（右 360px） |
| タブレット | 表（4列）。絞り込みは 2列×2行 | 1列（顧客と現在の状態だけ2列） |
| モバイル | カードの並び。絞り込みは別の画面で開く | すべて1列 |

## 6. 画面ごとの配置

### 画面遷移

```mermaid
flowchart LR
  root["/"] -->|リダイレクト| list["一覧 /inquiries?条件"]
  list -->|件名を押す| detail["詳細 /inquiries/ID"]
  detail -->|保存に成功| list
  detail -->|一覧へ戻る| list
  detail -->|入力エラー| detail
  list -->|条件を変える| list
  list -.->|任意| new["新規登録 /inquiries/new"]
  new -.->|登録に成功| detail
```

- 「一覧へ戻る」と保存後は、詳細を開く前の条件の一覧に戻る（FR-D05、FR-D09）
- 条件を変えると URL のクエリが変わり、履歴に積まれる（FR-L06）

### 一覧（`/inquiries`）

```mermaid
block-beta
  columns 6
  header["ヘッダー: 問い合わせ管理（左） / ログイン中のスタッフ名（右）"]:6
  title["h1 問い合わせ一覧 / 該当 123 件"]:6
  fStatus["対応状況（複数選択）"] fCategory["種別"] fAssignee["担当者（未割り当てを含む）"] fKeyword["キーワード"]:2 fActions["検索 / 条件をクリア"]
  space:4 sort["並び替え: 受付日の新しい順"] perPage["表示件数: 20"]
  h1["受付日"] h2["件名（リンク）"] h3["種別"] h4["優先度"] h5["対応状況"] h6["担当者"]
  r1a["2026-12-03 09:12"] r1b["ログインできない…"] r1c["不具合"] r1d["高"] r1e["未対応"] r1f["未割り当て"]
  r2a["2026-12-02 17:40"] r2b["請求書の宛名を変更したい"] r2c["料金と契約"] r2d["中"] r2e["対応中"] r2f["スタッフ A"]
  r3a["…"] r3b["…"] r3c["…"] r3d["…"] r3e["…"] r3f["…"]
  pager["ページネーション: 前へ 1 2 3 … 7 次へ / 41〜60 件目"]:6
```

| 部分 | コンポーネント | メモ |
|---|---|---|
| 絞り込み | InquiryFilterBar（BaseSelect、BaseTextField、BaseButton） | キーワードは「検索」か Enter で反映。条件をクリアは既定の一覧へ |
| 並び替え・件数 | BaseSelect | 並び替えは表の見出しではなく select にする（キーボードと読み上げで分かりやすい） |
| 表 | InquiryTable（BaseBadge） | `table` 要素。件名は詳細へのリンク。長い件名は1行で省略し、`title` かリンク先で全文 |
| 優先度・対応状況 | BaseBadge | 色と文字の両方で示す（「4. 部品の対応」の Badge の対応） |
| ページ移動 | BasePagination | 今のページに `aria-current="page"`。前へ・次へは端で押せない |

#### 画面幅ごとの一覧

| 画面幅 | 絞り込み | 一覧 | ページ移動 |
|---|---|---|---|
| PC | 1行に4つの欄とボタン。狭い幅では、ボタンが入りきらなければ次の行に折り返す | 表（6列）。件名は1行で省略 | 前へ・番号・次へ |
| タブレット | 2列×2行の欄と、右寄せのボタン | 表（4列）。受付日と種別は件名の下に小さく出す | 同上（番号は今のページの前後だけ） |
| モバイル | キーワードと「絞り込み（件数）」ボタン。押すと絞り込みの画面を開く | カードの並び（`ul` > `li` > `a`）。件名は2行まで | 前へ・「3 / 7 ページ」・次へ |

```mermaid
block-beta
  columns 2
  block:tablet
    columns 1
    t0["タブレット"]
    t1["絞り込み: 対応状況・種別 / 担当者・キーワード（2列）"]
    t2["表: 件名（下に受付日・種別）/ 優先度 / 対応状況 / 担当者"]
  end
  block:mobile
    columns 1
    m0["モバイル"]
    m1["キーワード / 絞り込み（2）・検索"]
    m2["カード: 件名 / Badge / 受付日・種別・担当者"]
    m3["絞り込みの画面: 対応状況・種別・担当者 / 条件をクリア・この条件で表示"]
  end
```

- PC の狭い幅で広い幅と同じ配置にすると、キーワードの欄が潰れる。ボタンを次の行に折り返す
- タブレットで表を残すのは、タブレットでも複数の問い合わせを見比べながら割り振る使い方（UC-01）を保つため。列を減らす代わりに、受付日と種別を件名の下に寄せる
- モバイルはカードにする。表のままだと横に流す必要があり、件名が読めないため。カード全体を押せるようにし、リンクの中身は件名だけにする（`a` の `::after` をカードいっぱいに広げる）。リンクの名前と見えている文字を一致させるため（WCAG 2.5.3。カード全体を `a` で包み、件名を `aria-labelledby` にする形は、axe の `label-content-name-mismatch` に当たるので使わない）。Badge・受付日などは `aria-describedby` でリンクの説明にする
- モバイルの絞り込みの画面は、開いたら見出しにフォーカスを移し、閉じたら「絞り込み」ボタンに戻す。「この条件で表示」で URL のクエリに反映する（PC・タブレットと同じく、反映するまで履歴に積まない）

#### 一覧の状態

```mermaid
block-beta
  columns 3
  block:empty
    columns 1
    e1["0件"]
    e2["条件に合う問い合わせはありません"]
    e3["条件をクリア（ボタン）"]
  end
  block:loading
    columns 1
    l1["読み込み中"]
    l2["表の形のプレースホルダー"]
    l3["aria-busy と読み上げ: 読み込んでいます"]
  end
  block:error
    columns 1
    x1["エラー"]
    x2["一覧を読み込めませんでした"]
    x3["再読み込み（ボタン）"]
  end
```

- 0件は BaseEmptyState、読み込み中は BaseLoadingState を使う（FR-L10）
- 絞り込みのあとは件数の表示を `aria-live="polite"` で読み上げる

### 詳細・対応入力（`/inquiries/[id]`）

```mermaid
block-beta
  columns 3
  header["ヘッダー"]:3
  back["← 一覧へ戻る（開く前の条件の一覧へ）"]:3
  titleRow["h1 件名 / INQ-000123 / 対応状況・優先度の Badge"]:3
  body["問い合わせ内容: 受付日時・受付経路・種別・本文"]:2 customer["顧客: 氏名・会社名・メール・電話"]
  formTitle["h2 対応を記録する"]:2 current["現在の状態: 担当者・次の対応日"]
  status["対応状況 *"] priority["優先度 *"] space
  assignee["担当者"] nextDate["次の対応日"] space
  content["対応内容 *（複数行）"]:2 space
  submit["保存する（主ボタン）"] cancel["一覧へ戻る"] space
  timeline["h2 対応履歴（新しい順）: 日時・対応者・変更した項目・対応内容"]:2 space
```

| 部分 | コンポーネント | メモ |
|---|---|---|
| 問い合わせ内容 | ページ内の定義リスト（`dl`） | 本文は改行を保つ |
| 対応の入力 | InquiryResponseForm（BaseSelect、BaseDatePicker、BaseTextarea、BaseButton） | 状況・優先度・担当者は現在の値を初期値に。必須は「*」と文字の両方で示す |
| 対応履歴 | InquiryTimeline | `ol` で時系列。変更した項目は「対応状況: 未対応 → 対応中」の形 |
| 顧客・現在の状態 | ページ内の定義リスト | PC では右の列（360px）。タブレットとモバイルの並びは下の表 |

- フォームを履歴より上に置くのは、UC-02 の「読んで記録する」の流れで、記録が主な操作だから。履歴が長くてもフォームに届きやすい

#### 画面幅ごとの詳細

| 画面幅 | 並び | フォーム |
|---|---|---|
| PC | 左（残りの幅）: 問い合わせ内容 → 対応を記録する → 対応履歴。右（360px）: 顧客 → 現在の状態 | 欄は2列。ボタンは「保存する」「一覧へ戻る」の順に左から |
| タブレット | 問い合わせ内容 → 顧客と現在の状態（2列）→ 対応を記録する → 対応履歴 | 欄は2列 |
| モバイル | 問い合わせ内容 → 顧客 → 現在の状態 → 対応を記録する → 対応履歴（すべて1列） | 欄は1列。ボタンは横いっぱいに2つ並べ、主ボタンの「保存する」を右（親指の届く側）に置く |

- 詳細には PC の狭い幅（1024）のフレームを作っていない。右の列が 360px のままでも左の列に約 590px 残り、広い幅と同じ並びで足りる
- モバイルではフォームまで画面 1.1〜1.4 枚分のスクロールがある。並びは Figma のまま（顧客と現在の状態をフォームの前）にし、見出しの下に「対応の入力へ移動」のページ内リンクを置く（モバイルだけ）。押すとフォームの枠を上端に合わせ、見出しにフォーカスを移す。並びを変えないのは、PC・タブレットと読む順がそろい、本文の次に顧客を読む流れを保てるため。キーボードでは間にフォーカスできるものが無く Tab ですぐ届くので、指で送るときのためにリンクを1つ置く
- モバイルのボタンは「一覧へ戻る」「保存する」の順に見えるが、DOM とフォーカスの順は「保存する」が先（PC・タブレットと同じ）

#### 詳細の状態

```mermaid
block-beta
  columns 3
  block:invalid
    columns 1
    v1["入力エラー"]
    v2["フォームの上にエラーの要約（件数とリンク）"]
    v3["欄の下にメッセージ、欄は aria-invalid"]
    v4["最初のエラーの欄にフォーカス"]
  end
  block:saving
    columns 1
    s1["保存中"]
    s2["保存するボタンを押せない・保存中と表示"]
    s3["入力欄はそのまま"]
  end
  block:notfound
    columns 1
    n1["見つからない"]
    n2["問い合わせが見つかりません"]
    n3["一覧へ戻る（リンク）"]
  end
```

- Figma の「詳細 1280 入力エラー」は、対応状況を「対応中」にして担当者・次の対応日・対応内容が空の例。フォームの見出しの下にエラーの要約（件数と、各欄へのリンク）、欄の下に赤のメッセージを出す
- 入力エラーの例（要件定義 4.4）: 対応内容が空、対応中・回答待ちで次の対応日が空、次の対応日が過去、未対応以外で担当者が空
- サーバーから返った `fieldErrors` も同じ見た目で出す

## 7. Figma MCP の使い方

### つなぎ方（開発者が行う）

1. Figma は Professional 以上のプランの Full 席が要る（書き込みに必要。読み取りだけなら Dev 席でも使える）
2. ターミナルで公式プラグインを入れる: `claude plugin install figma@claude-plugins-official`
3. `claude` を起動し、`/mcp` → `plugin:figma:figma` → Authenticate → ブラウザで Allow access
4. 認証は OAuth で、ユーザーのスコープに保存される。プロジェクトの `.mcp.json` は作らない。アクセストークンを発行・保存しない

### 読み方

1. Figma のツールが見つからないときは、ToolSearch に `plugin:figma:figma` を含めて探す
2. `figma:figma-design-to-code` のスキルを読み込んでから、`get_design_context` に `fileKey=ou09MOKVcRf8QUNXZ5dIy0` と、上の表の node-id を渡す。`clientFrameworks` は `vue`
3. 返ったコードは参考として扱う。色・文字サイズ・角丸は、トークンのクラス（`bg-info-subtle`、`text-xs`、`rounded-full` など）に置き換える
4. トークンの名前と値は `get_variable_defs` でも読める。行の高さは丸めて読む

### 回数の上限

Professional の Full 席は、1日 200 回・1分 10 回まで。上限は変わるので、作業の前に公式ドキュメントで確かめる。

### 書き込むときの注意（`use_figma`）

- 文字の塗りに `setBoundVariableForPaint` で色の Variable を結び付けると、結び付けは付いても前の色のまま描かれることがある。変数の実際の値を入れた塗りに結び付け直すと直る
- Variables の並び順は API で変えられない。並べ替えは Figma の画面で行う
- 要らなくなったレイヤーは消さず `visible=false` にしているものがある（TextField の「必須」の補足など）。消すときは、インスタンスで上書きしていないか確かめてから消す

## 8. Storybook との対応

Storybook（`pnpm storybook`）のサイドバーは、Figma のページと同じ順で「トークン / 基本部品 / 組み合わせ」に分けた。ストーリーの Design パネルに Figma のフレームを埋め込んで並べる（`@storybook/addon-designs`。アクセストークンは使わない）。

- 埋め込みは Figma の画面をそのまま出すので、見る人のブラウザが Figma にログインしていて、このファイルを見られる必要がある（ファイルは作成者の下書きにある）。見せる前に、同じブラウザで Figma にログインしておく
- フレームの URL は `app/stories/figma.ts` の `figmaDesign()` で渡す

### ストーリーとフレーム

Figma のフレームは名前のまま（幅の数字）で書く。呼び名との対応は「5. 画面幅」の表にある。

| Storybook | Figma のフレーム |
|---|---|
| トークン / デザイントークン（色・文字・角丸・影） | Tokens / Color・Typography・Radius / Shadow |
| 基本部品 / BaseButton（一覧） | Components / Button |
| 基本部品 / BaseBadge（一覧） | Components / Badge |
| 基本部品 / BaseTextField（一覧） | Components / TextField |
| 組み合わせ / InquiryStatusBadge・InquiryPriorityBadge（一覧） | Components / Badge の対応 |
| 組み合わせ / InquiryFilterBar | 一覧 1280・1024・768・375・375 絞り込み |
| 組み合わせ / InquiryTable | 一覧 1280・768・375 |
| 組み合わせ / InquiryResponseForm | 詳細 1280・1280 入力エラー・768・375（「必須のエラー」は入力エラーだけ） |
| 組み合わせ / 画面 / 一覧（PC 1280・PC 1024・タブレット・モバイル） | 一覧の各幅（モバイルは 375 絞り込みも） |

- 「組み合わせ / 画面 / 一覧」は、ページ（`app/pages/inquiries/index.vue`）と同じ部品の組み合わせを、API と URL を除いて並べたもの。ヘッダー（`layouts/default.vue`）は含めないので、Figma のフレームより上が短い
- 一覧の状態（0件・読み込み中・エラー）は Figma にフレームが無いので、「組み合わせ / InquiryTable」の「状態: …」のストーリーで見せる。フォームの保存中（`isSaving`）・通信のエラー（`formError`）・サーバーの入力チェックのエラー（`serverErrors`）も同じく「組み合わせ / InquiryResponseForm」で見せる

### Figma に無い部品の扱い

Figma の部品は Button・Badge・TextField の3つだけにしている。ほかの基本部品は、Figma に部品として足さず、Storybook を正とする。

| 部品 | Figma での見え方 | 扱い |
|---|---|---|
| BaseSelect | 画面のフレームでは TextField のインスタンス（例: 入力エラーの担当者 `12:360`）で代わりに置いている | 見た目は TextField と同じ枠・高さ・文字にそろえてあるので、部品は足さない。違いは Storybook で見る |
| BaseTextarea | 詳細のフォームでは部品にしていない枠（例: 入力エラーの対応内容 `12:362`） | 文字数の表示（「12 / 2000」）はコードにだけある。Figma には足さない |
| BaseDatePicker | TextField のインスタンス（例: 入力エラーの次の対応日 `12:361`） | ネイティブの日付の欄なので、カレンダーの見た目はブラウザに任せる。Figma には描かない |
| BaseCheckboxGroup・BaseDialog | 一覧 375 絞り込みのフレームの中 | 一覧 375 絞り込みのフレームと、Storybook の BaseDialog・InquiryFilterBar（モバイル）で見比べる |
| BaseMultiSelect | 一覧のフレームでは閉じた形だけ（部品ではない） | 開いた形は Storybook だけにある |
| BasePagination・BaseEmptyState・BaseLoadingState | ページネーションは一覧のフレームの中。0件・読み込み中は無い | Storybook を正とする |

理由: 1日で作る範囲では、Figma の部品を増やすより、トークンと3つの部品をコードと一致させ、残りは Storybook で見せるほうが食い違いが少ない。部品を足すときは、先に Storybook の形を正として Figma に写す。

## 9. まだ無いもの・決めていないこと

| 項目 | いまの Figma | 決めること |
|---|---|---|
| Select・DatePicker・Textarea ほか | TextField のインスタンスと、部品にしていない枠で代わりに置いている | 部品にはしない（「Figma に無い部品の扱い」） |
| Button の大きさ | 40px の1種類 | コードはタブレットとモバイルで 44px。Figma に 44px の形を足すかは未定 |
| エラーの文の太さ | コードは太字（`text-xs font-bold`。TextField・Select・Textarea・DatePicker）、Figma は標準（`text/xs/regular`） | どちらにそろえるか未定。読みやすさでは太字が有利 |
| `color/danger-hover` の並び | Variables の末尾（`radius/full` の後ろ） | Figma の画面で `color/danger` の隣へ動かす（API では動かせない） |
| 作っていないフレーム | 一覧の状態（0件・読み込み中・エラー）、詳細の保存中・見つからない、詳細の PC の狭い幅（1024）、新規登録 | 状態は Storybook で見せる。新規登録は機能の追加のときに決める |
