# Phase 5: 詳細・対応入力

## 概要

詳細・対応入力の画面（`/inquiries/[id]`）を作り、対応を保存したら開く前の条件の一覧に戻れるようにする。

- 基本部品を3つ足す・直す: BaseTextarea、BaseDatePicker（ネイティブの `input type="date"`）、BaseSelect の `error`。props と emit だけで完結させ、Nuxt の自動インポートに頼らない（Phase 6 で Storybook を vue3-vite で動かすため）
- 組み合わせの部品 InquiryTimeline（`changes` の生の値をラベルとスタッフ名に変える）と InquiryResponseForm、フォームの状態と入力チェックを持つ `useResponseForm` を作る
- 入力チェックは `shared/` の `validateResponseInput` を使い、サーバーの `fieldErrors` も同じ欄に出す。エラーのときは最初のエラーの欄へフォーカスを移す
- 一覧の `onOpen` で開く前の一覧の URL を `useState('lastInquiryListQuery')` に覚え、保存後と「一覧へ戻る」でそこへ戻す。戻った一覧で保存の結果を読み上げる
- 画面幅 1280・1024（2列）、768（1列、顧客と現在の状態だけ2列）、375（すべて1列）。375 でフォームまでのスクロールが長い件を、触って決めて記録する

範囲外: 新規登録画面（機能の追加に回した）、Storybook（Phase 6）、Vitest（Phase 7）、全体プランの書き換え、コミット。

## 完了条件

- [x] BaseTextarea・BaseDatePicker が `app/components/base/` にあり、BaseSelect に `error` がある。3つとも `label` を結び付け、`error` を渡すと `aria-invalid` と `aria-describedby`（エラーの文）が付く。Nuxt の自動インポートを使わず、業務の言葉を持たない
- [x] BaseDatePicker をネイティブの `input type="date"` にした判断と理由が、このファイルの「決めたこと」にある
- [x] InquiryTimeline・InquiryResponseForm が `app/components/inquiry/` にあり、データは props、操作は emit で返す（`useRoute`・`useAsyncData`・`NuxtLink` を使わない）
- [x] 詳細に、受付日時・受付経路・件名・本文（改行を保つ）・顧客名・会社名・連絡先と、現在の対応状況・優先度・担当者・次の対応日が出る（FR-D01）
- [x] 対応履歴が新しい順に `ol` で出て、日時・対応者・変更した項目（「対応状況: 未対応 → 対応中」の形。担当者はスタッフ名、日付は表示の形）・対応内容が分かる（FR-D02）
- [x] フォームの対応状況・優先度・担当者の初期値が今の値になっている（FR-D03）
- [x] 空で保存すると保存されず、欄ごとのエラーと、フォームの上のエラーの要約（件数と各欄へのリンク）が出て、最初のエラーの欄にフォーカスが移る。欄は `aria-invalid`・`aria-describedby` でエラーの文と結び付く（FR-D04）
- [x] 4.4 のルール（未対応以外で担当者が空、対応中・回答待ちで次の対応日が空、過去の日付、完了で次の対応日あり、対応内容 2000 文字超）が画面で同じ文言のエラーになる。画面のチェックを通ってサーバーで弾かれた `fieldErrors` も、同じ欄に同じ見た目で出る
- [x] 2ページ目・絞り込みありの一覧から開いて保存すると、その条件の一覧に戻り、保存した内容（対応状況など）が一覧に反映されている。「一覧へ戻る」も同じ条件の一覧に戻る。詳細を直接開いたときは既定の一覧に戻る（FR-D05、D06、D09）
- [x] 戻った一覧で、保存したことが読み上げとフォーカスで伝わる（方法はこのファイルの「設計」）
- [x] 保存中は「保存する」が押せず「保存中…」と出る。保存に失敗したら（通信のエラー）入力を残したまま、フォームの上にエラーが出る（FR-D08）
- [x] 存在しない ID で「問い合わせが見つかりません」と一覧へのリンクが出る。読み込み中・読み込みのエラーもそれと分かる表示になる（FR-D07）
- [x] 1280・1024 で2列（右 360px）、768 で1列（顧客と現在の状態だけ2列）、375 ですべて1列。どの幅でも横スクロールが出ない。押す部品が 1023 以下で 44px（FR-R01、R06、R07）
- [x] 375 でフォームまでのスクロールが長い件を、触って決めた結果（並びを変えるか、ページ内リンクか）と理由がこのファイルにある
- [x] キーボードだけで、一覧から開く → 入力 → 保存 → 一覧に戻る、ができる
- [x] トークンにない任意の値を使っていない。`any`・`as` で GraphQL の結果を受けていない
- [x] `pnpm typecheck` と `pnpm lint`（a11y の lint を含む）が通る
- [x] 自己レビューと NEXT_ACTION をこのファイルに書き、コミットの対象とメッセージ案を出して止まる（コミットしない。全体プランはステージしない）

## 背景

- 全体プランの Phase 5 の行、検証の「詳細」、「Phase をまたぐ申し送り」（受け取る Phase が 5 の行）を受ける
  - Phase 3: 375 の詳細はフォームまでのスクロールが長い。並びを変えるか、ページ内リンクを置くかを触って決める
  - Phase 4: `useState('lastInquiryListQuery')` はまだ無い。一覧の `onOpen` で `route.fullPath` を覚えてから `navigateTo` する
  - Phase 4: BaseSelect に `error` が無い。BaseTextarea・BaseDatePicker も無い。BaseTextField と同じ形で作る
- Phase 2 の申し送り: `validateResponseInput(draft, { today: todayInTokyo() })` のエラーは欄の順（状況 → 優先度 → 担当者 → 対応内容 → 次の対応日）なので、先頭が最初のエラーの欄。サーバーの `fieldErrors` も同じ `field` 名で、`inquiryId` だけ欄に結び付かない。`changes` は生の値（enum の値、スタッフ ID、`YYYY-MM-DD`）。保存は `AddResponseDocument` で、`fieldErrors` が空なら成功
- 要件定義 FR-D01〜D09、4.4、FR-R01〜R07。`docs/design.md` の「詳細・対応入力」「画面幅ごとの詳細」「詳細の状態」。Figma のフレーム: 詳細 1280 `10:185`、1280 入力エラー `12:324`、768 `11:205`、375 `12:225`（1024 のフレームは無く、1280 と同じ並び）
- 使える部品: BaseButton（`isLoading`・`loadingLabel`・`isBlock`）、BaseTextField、BaseSelect、BaseBadge、BaseEmptyState、BaseLoadingState、InquiryStatusBadge、InquiryPriorityBadge。レイアウトの `<main>` は `tabindex="-1"`

## 設計

### 部品

| 部品 | props / emit の要点 |
|---|---|
| BaseSelect（直す） | `error` を足す（`aria-invalid`、`aria-describedby` にエラーの文、枠を `danger`）。`id`（任意。渡さなければ `useId()`）と `isRequired`（ラベルに「*」）も足す |
| BaseTextarea | `modelValue`、`label`、`hint`、`error`、`rows`、`maxLength`（渡すと「123 / 2000」を出す。数え方はコードポイント。ネイティブの `maxlength` は付けない）、`id`、`isRequired`、`isDisabled` |
| BaseDatePicker | `modelValue`（`YYYY-MM-DD` か空文字）、`label`、`hint`、`error`、`min`、`max`、`id`、`isRequired`、`isDisabled`。中身は `input type="date"` |
| BaseTextField（少し直す） | 上と揃えて `id`・`isRequired` を足す（フォームの部品の形を揃えるため） |
| InquiryTimeline | `responses`（`InquiryDetailQuery` の型）、`staffNameOf: (id) => string \| undefined`。`ol` > `li`、`<time datetime>`、変更した項目は `ul`、対応内容は改行を保つ。0件は「まだ対応の記録はありません」 |
| InquiryResponseForm | `initial`（今の状況・優先度・担当者・次の対応日）、`staffOptions`、`isSaving`、`serverErrors`（`fieldErrors`）、`formError`（通信のエラーなど欄に結び付かない文）、`backHref`。emit `submit`（入力チェックを通った値）、`back`。中で `useResponseForm` を使う |

- 必須の示し方: ラベルの後ろに「*」、フォームの見出しの下に「* は必須の項目です」。`required` 属性は付けず `aria-required` にする（ブラウザの吹き出しと、画面のエラーが二重に出ないように。フォームは `novalidate`）。担当者・次の対応日は状況によって必須が変わるので、hint に条件を書く（「未対応以外では必須」など）。Figma の入力エラーのフレームと見比べて、違えばここを直す（このあと Figma の手直しのセッションで変えた。「必須」だけの補足はなくし、条件の補足は「対応状況が未対応以外の場合は担当者を設定してください」などの文にした。担当者・次の対応日の「*」は対応状況に合わせて付け外しし、「*」は danger の色。記録は `docs/local/2026-12-03-figma-fixes.md`、Phase 6 で `docs/design.md` に移す）
- 完了を選んだら次の対応日の欄を押せなくし、値を空にする（4.4 の「入力できない（空にする）」）。hint に「完了のときは入力できません」
- 次の対応日の初期値は今の値にする。過去の日付のままなら保存時にエラーになり、日付を見直すきっかけになる

### 変更した項目の表示

- `app/utils/responseChanges.ts` に、`FieldChange` を「対応状況: 未対応 → 対応中」の形の文に変える純粋な関数を置く（Vue に依存しない。Phase 7 でテストできる）
  - `status`・`priority`: `shared/utils/options.ts` のラベル。`assigneeId`: スタッフ名（見つからなければ ID のまま）、`null` は「未割り当て」。`nextActionDate`: `formatDate`、`null` は「なし」。知らない項目は生の値

### `useResponseForm`

- `app/composables/useResponseForm.ts`。Vue の API（`ref`・`computed`）と `shared/` の関数だけを明示的に import する（Storybook でも動く）
- 持つもの: 入力中の値（`status`・`priority`・`assigneeId`・`content`・`nextActionDate`）、欄ごとのエラー、`validate()`（`validateResponseInput` に `todayInTokyo()` を渡す）、`setServerErrors(fieldErrors)`、`firstErrorField`
- 欄の値を変えたら、その欄のエラーを消す（直したのにエラーが残らないように）。要約もそれに合わせて減る
- フォーカス: 部品に `id` を渡し、エラーの要約のリンクと「最初のエラーの欄へ移す」の両方で同じ `id` を使う。要約のリンクは押したら欄にフォーカスする（`href="#id"` を残し、クリックで `focus()`。ルーターのハッシュの扱いに任せない）

### 一覧へ戻る

- `app/composables/useLastInquiryListPath.ts`: `useState<string | null>('lastInquiryListQuery')` を包み、`remember(fullPath)` と `listPath`（無ければ `/inquiries`）を返す
- 一覧の `onOpen` で `route.fullPath` を覚えてから `navigateTo`。修飾キー付きのクリックや URL の直打ちで開いたときは覚えていないので、既定の一覧に戻る（FR-D06）
- 「一覧へ戻る」（見出しの上のリンクとフォームのボタン）と保存後の移動は `listPath` へ
- 一覧のデータは、詳細から戻ったときに取り直す（`useAsyncData` がクライアントの遷移で取り直すことを確かめる。キャッシュが返るなら `refresh` を呼ぶ）

### 保存の結果を伝える

- 保存に成功したら `useState('inquirySavedNotice')` に「INQ-000123「件名」の対応を保存しました」を入れてから一覧へ移る
- 一覧は、その値があれば見出しの下に成功の知らせ（`role="status"`、`tabindex="-1"`）を出してフォーカスを移し、値を消す。フォーカスで読み上げるので、表示と同時に入れた live region が読まれない問題を避けられる。条件を変えたら知らせを消す
- 保存した問い合わせが今の条件から外れて一覧に出ないこともあるので、行へのフォーカスではなく知らせにする

### 詳細のページ

- `useAsyncData(\`inquiry-${id}\`, …)` で `InquiryDetailDocument`、`staff-members` で `StaffMembersDocument`（一覧と同じキー）
- 状態: 読み込み中（BaseLoadingState）、エラー（BaseEmptyState と再読み込み）、見つからない（BaseEmptyState と一覧へのリンク）
- 並び: CSS グリッド。DOM の順は「内容 → 顧客と現在の状態 → フォーム → 履歴」（768・375 の並び）にし、1024 以上で右の列（360px）に顧客と現在の状態を置く。キーボードの順が見た目と大きくずれない
- 見出し: h1 件名、h2 問い合わせ内容・顧客・現在の状態・対応を記録する・対応履歴。`useHead` で件名をタイトルに
- 保存: `gqlFetch(AddResponseDocument, …)`。`fieldErrors` が空なら知らせを入れて一覧へ。空でなければフォームに渡す（`inquiryId` の誤りはフォームの上のエラー）。`GqlError` や通信のエラーは中身を出さず「保存できませんでした。時間をおいてもう一度お試しください」

### 375 のフォームまでの距離

- まず Figma どおり（内容 → 顧客 → 現在の状態 → フォーム → 履歴）に作り、375 でフォームの見出しまでの距離（画面何枚分か）を測る
- 案は2つ。(a) 見出しの下に「対応を記録する」へのページ内リンクを置く（767 以下だけ）。(b) 顧客と現在の状態をフォームの後ろに回す。触ってから決め、理由をここに書く
- いまの見込みは (a)。UC-02 は「読んで記録する」流れで、本文の次に顧客を読みたい場面が残り、並びを変えると 768 以上と順がずれるため

## 手順

1. Figma の詳細のフレーム（`10:185`・`12:324`・`11:205`・`12:225`）を `get_screenshot` で見て、並び・必須の示し方・エラーの要約の形を確かめる（4回）
2. BaseSelect に `error`・`id`・`isRequired` を足し、BaseTextField を揃える。BaseTextarea・BaseDatePicker を作る
3. `app/utils/responseChanges.ts`、InquiryTimeline
4. `useResponseForm`、InquiryResponseForm（エラーの要約・フォーカス・完了のときの日付）
5. `useLastInquiryListPath`、一覧の `onOpen` と保存の知らせ
6. `app/pages/inquiries/[id].vue`（取得・状態・並び・保存）
7. 375 のフォームまでの距離を測り、決めて反映する
8. 検証、自己レビュー、NEXT_ACTION、コミットの対象とメッセージ案

## 検証

- `pnpm typecheck`、`pnpm lint`
- ブラウザ（dev サーバー、ポート 3000）で:
  - 2ページ目・絞り込みあり（例 `?status=new&status=in_progress&page=2` か件数の足りる条件）の一覧から件名を押して開く → 空で保存 → エラーの要約と欄のエラー、`document.activeElement` が最初のエラーの欄 → 入力して保存 → URL が開く前と同じ、一覧の行の対応状況などが変わっている、知らせにフォーカス
  - 4.4 の各ルール（担当者が空で対応中、次の対応日が過去、完了で日付の欄が押せない）
  - サーバーの `fieldErrors`: 画面のチェックを一時的に外すか、`gqlFetch` に直接送って、欄に出ることを確かめる（確かめたら戻す）
  - 保存中の表示（遅いネットワークの表示）、通信のエラー（一時的に宛先を変えて確かめ、戻す）で入力が残る
  - 存在しない ID（`/inquiries/INQ-999999`）、読み込み中、読み込みのエラー
  - 詳細を直接開いて保存 → `/inquiries`。「一覧へ戻る」も開く前の条件へ
  - 1280・1024・768・375 でスクリーンショットを撮り、Figma のフレームと見比べる。`document.documentElement.scrollWidth` が幅を超えない。押す部品の高さを 1024 と 768 で測る
  - キーボードだけで、一覧から開く → 入力 → 保存 → 一覧に戻る
  - アクセシビリティツリー（`read_page`）で、欄の名前・`aria-invalid`・説明、履歴の `ol`、見出しの順
- `grep` で任意の値（`-\[`）と `any`・`as` が無いこと、`components/` で `useRoute`・`NuxtLink`・`useState`・`useAsyncData` を使っていないこと

## 決めたこと

| 項目 | 決めたこと | 理由 |
|---|---|---|
| BaseDatePicker | ネイティブの `input type="date"` を包むだけにする。`min` に今日を渡すが、手で打った過去の日付は止めず、入力チェックで伝える | カレンダー・キーボード操作・読み上げ・スマートフォンの選択画面がブラウザに備わっている。自前の日付の選択は、表の形のグリッドの矢印キー操作や読み上げまで作り込みが要る。表示の形（`年/月/日`）がブラウザと OS の言語で変わる点は受け入れる |
| BaseTextarea の文字数 | `maxLength` を渡すと「12 / 2000」を出し、超えたら赤字。数え方は入力チェックと同じコードポイント。ネイティブの `maxlength` は付けない | ネイティブは UTF-16 の単位で数え、超えた分を黙って切る。入力チェック（4.4）と数え方を揃える |
| フォームの部品の `id`・`isRequired` | BaseSelect・BaseTextField・BaseTextarea・BaseDatePicker に揃えて足した。`id` を省けば `useId()` | エラーの要約のリンクと「最初のエラーの欄へフォーカス」で、外から欄を指すため |
| 必須の示し方 | （Phase 5 の時点）ラベルに「*」（`aria-hidden`）、欄の下の補足に「必須」、フォームの上に「* は必須です」。その後の Figma の手直しで、補足の「必須」はなくし、必須は「*」と `aria-required` で伝える形にした。`required` 属性は付けず `aria-required`、フォームは `novalidate` | Figma の入力エラーのフレームどおり。「*」は読み上げず、補足の「必須」で伝える。ブラウザの吹き出しと画面のエラーが二重に出ないように |
| 補足とエラー | エラーのときも補足（「今日以降」など）を残し、その下にエラーを出す | Figma はエラーのとき補足を消しているが、条件（今日以降など）がエラーを直す手がかりになる。BaseTextField と同じ形 |
| エラーの順 | 要約と「最初のエラーの欄」は画面の欄の順（状況 → 優先度 → 担当者 → 次の対応日 → 対応内容）。`useResponseForm` の `RESPONSE_FORM_FIELD_ORDER` | `validateResponseInput` の返す順は対応内容が次の対応日より先で、画面の並びと違う。対応内容と次の対応日の両方が誤りのとき、下の欄にフォーカスが飛んでいた（つまずいたこと） |
| 完了のとき | 次の対応日の欄を押せなくし、値を空にする。補足を「完了のときは入力できません」に変える | 4.4 の「入力できない（空にする）」 |
| 次の対応日の初期値 | 今の値 | 過去の日付のままなら保存時にエラーになり、日付を見直すきっかけになる |
| 一覧へ戻る | `useLastInquiryListPath`（`useState('lastInquiryListQuery')`）。一覧の `onOpen` で `route.fullPath` を覚える。`/inquiries` で始まる URL だけ覚える | Phase 4 の申し送りどおり。直接開いたとき（再読み込みを含む）は覚えていないので既定の一覧へ（FR-D06） |
| 保存の結果 | `useInquirySavedNotice`（`useState('inquirySavedNotice')`）に文を入れて一覧へ移り、一覧は見出しの下に知らせ（`role="status"`、`tabindex="-1"`）を出してフォーカスを移す。条件を変えたら消す | 表示と同時に入れた live region は読まれないことがある。保存した問い合わせが今の条件から外れて一覧に出ないこともあるので、行ではなく知らせにフォーカスする |
| 詳細の2列 | `main.css` に `@utility grid-cols-detail`（`minmax(0, 1fr) --spacing(90)`、右 360px）を足した。DOM の順は 768・375 の並びにし、1024 以上で右の列を `lg:col-start-2 lg:row-span-3` で置く | `grid-cols-[…]` の任意の値を書かないため。キーボードの順が見た目と大きくずれない |
| 375 のフォームまでの距離 | 並びは Figma のまま。見出しの下に「対応の入力へ移動 ↓」のページ内リンクを置く（767px 以下だけ）。押すとフォームの枠を上端に合わせ、見出し（`tabindex="-1"`）にフォーカス | 測ると、フォームの見出しまで画面 1.13 枚（本文が短い INQ-000066）〜1.30 枚（いちばん長い INQ-000098）、最初の欄まで 1.43 枚。並びを変えると 768 以上と順がずれ、本文の次に顧客を読む流れ（UC-02）が崩れる。キーボードでは間にフォーカスできるものが無いので Tab ですぐ届き、困るのは指で送るときだけ。リンク1つで足りる |
| 375 のボタンの順 | 見た目は「一覧へ戻る」「保存する」（主ボタンが右）。DOM とフォーカスの順は「保存する」が先（`flex-row-reverse`） | Figma どおり。1280・768 と同じフォーカスの順を保つ |
| 見つからない・読み込みのエラー | BaseEmptyState に `titleTag`（`p`・`h1`・`h2`）を足し、h1 にした | ページに h1 が無くなるのを防ぐ。読み上げ専用の h1 を別に置くと、同じ文が二度読まれる |
| 対応履歴の「受付」の行 | Figma の「システム・受付」の行は出さない | データ（`responses`）に受付の対応は無い。受付日時は問い合わせ内容にある |
| 最終更新 | スキーマの Inquiry に `updatedAt: String!`（ISO 8601）を足し、詳細はそれを出す。受付のときは `receivedAt` と同じ、`addResponse` で対応を足すとその対応の時刻。ダミーデータはいちばん新しい対応の日時（無ければ受付日時）。`docs/requirements.md` の 5・6 も揃えた（自己レビューのあと、管理セッション経由のユーザーの判断で追加） | Figma の「現在の状態」にある項目。最初は画面で対応の日時から求めていたが、更新日時はサーバーのデータとして持つべき値で、画面ごとに求め方が散らばらないようにするため。日時の型は、既存の `receivedAt`・`createdAt` と同じ `String`（ISO 8601）にした。スキーマに `DateTime` のスカラーは無い |

## つまずいたこと

- **375 で2つのボタンの幅が揃わなかった**: 「一覧へ戻る」の `a` に直接 `flex-1` を付けると、`flex-basis: 0` でも余白と枠（34px）の分は縮まないので、保存するボタン（`div` で包んで余白なし）より 34px 広くなった（126px と 160px）。`a` も `div` で包み、`div` に `flex-1` を付けて揃えた（142.5px ずつ）
- **エラーの要約の順が画面と違った**: `validateResponseInput` の順（対応内容 → 次の対応日）のまま並べていた。画面では次の対応日が上にあるので、両方が誤りのとき下の対応内容にフォーカスが飛んだ。フォームの欄の順で並べ直した
- **確かめるときの読み込み直し**: ページを読み込み直した直後に値を入れると、ハイドレーションの途中で値が戻ることがあった（画面の不具合ではなく、確かめ方の問題）。読み込みが終わってから入れ直して確かめた

## 自己レビュー

確かめたのは、同じフォルダで動いていた dev サーバー（ポート 3000。ほかのセッションが起動したもの）。コードを変えるとその場で読み直されるので、Phase 5 のコードで確かめられている。ブラウザはアプリ内のブラウザ。データはメモリ上にあり、確かめるときに INQ-000066・INQ-000029 に対応を保存した（再起動で戻る）。

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| 基本部品（BaseTextarea・BaseDatePicker・BaseSelect の `error`） | [x] | 3つとも `label` の `for` で結び付く。空で保存したとき、担当者（select）・次の対応日（date）・対応内容（textarea）に `aria-invalid="true"`、`aria-describedby` の先が「補足・（文字数）・エラーの文」になっていた。`components/` に `useRoute`・`NuxtLink`・`useState`・`useAsyncData`・`navigateTo` は無い（grep。ヒットはコメントだけ）。業務の言葉は持たない |
| BaseDatePicker の判断の記録 | [x] | 「決めたこと」の表の1行目 |
| InquiryTimeline・InquiryResponseForm が props と emit | [x] | 上の grep。フォームは `submit`・`back` を返し、ページが mutation と `navigateTo` を受け持つ |
| FR-D01 の表示 | [x] | INQ-000066 で受付日時・受付経路・種別・本文・顧客の氏名・会社名・メール・電話、現在の状態の担当者・次の対応日・最終更新、見出しの下に対応状況・優先度の Badge。本文の先頭に空白が入らず改行を保つ（`textContent` の先頭が本文の1文字目、`white-space: pre-wrap`） |
| FR-D02 の対応履歴 | [x] | 保存した対応が `ol` の先頭に「2026/12/03 16:15 ・ 山田 花子 / 担当者: 小林 恵 → 山田 花子 / 対応内容（改行あり）」で出た。変更の文は `app/utils/responseChanges.ts` |
| FR-D03 の初期値 | [x] | INQ-000066 で対応状況「対応中」・優先度「高」・担当者「小林 恵」・次の対応日 2026/12/04 が選ばれた状態 |
| FR-D04 の空で保存 | [x] | 担当者を未割り当て・日付を空にして保存 → 保存されず、要約「入力内容を確かめてください（3 件）」と各欄へのリンク、欄の下のエラー、`document.activeElement` が担当者の select。要約のリンクを押すと欄にフォーカスが移り、URL は変わらない。対応内容を入れると、その欄のエラーと要約の行が消える |
| 4.4 の各ルールとサーバーの `fieldErrors` | [x] | 画面で: 未対応以外で担当者が空、対応中で次の対応日が空、過去の日付（2026-12-02 → 「今日以降の日付にしてください」で日付の欄にフォーカス）、完了で日付の欄が押せず空になる、2001 文字（「いま2001文字」、文字数が赤）。サーバーの `fieldErrors`: ブラウザで `fetch` を差し替えて `assigneeId` と `inquiryId` の誤りを返させ、担当者の欄のエラーとフォーカス、フォームの上の「問い合わせが見つかりません」（`role="alert"`）を確かめ、差し替えを戻した。サーバーが実際に `fieldErrors` を返すことは Phase 2 で確かめている |
| FR-D05・D06・D09 の戻り先 | [x] | `?status=new&status=in_progress&page=2` の一覧で件名に Enter → 保存 → 同じ URL に戻り、その行の担当者が「山田 花子」に変わった。`?category=billing&page=2&sort=priority_desc` から開いてフォームの「一覧へ戻る」→ 同じ URL。詳細の URL を直接開くと、見出しの上のリンクの行き先が `/inquiries` |
| 保存の結果を伝える | [x] | 戻った一覧の見出しの下に「INQ-000066「領収書の再発行のお願い」の対応を保存しました」が出て、フォーカスがその知らせ（`role="status"`）にあった。「前へ」で条件を変えると消えた |
| FR-D08 の保存中と失敗 | [x] | `fetch` を 1.5 秒遅らせて、保存するボタンが `disabled`・`aria-busy="true"`・「保存中…」。`fetch` を失敗させて、フォームの上に「保存できませんでした。入力した内容は残っています。…」が出て、対応内容と日付が残り、ボタンが押せる状態に戻った |
| FR-D07 と読み込みの状態 | [x] | `/inquiries/INQ-999999` で h1「問い合わせが見つかりません」・タイトルも同じ・一覧へのリンク。`fetch` を遅らせて BaseLoadingState（`role="status"`「問い合わせを読み込んでいます」）、失敗させて h1「問い合わせを読み込めませんでした」と再読み込み、再読み込みで表示された |
| 画面幅（FR-R01・R06・R07） | [x] | 1280: 右の列 360px（x=921）。1024: 左の列 592px、右の列 x=665。768: 1列で、顧客（x=49）と現在の状態（x=421）が同じ高さに2列。375: すべて1列。4つの幅で `scrollWidth` が幅と同じ。押す部品の高さは 1024 以上で 40px、768・375 で 44px（保存する・一覧へ戻る）。Figma の 1280 入力エラー・768・375 と見比べて並びが同じ |
| 375 のフォームまでの距離 | [x] | 「決めたこと」の表。リンクを押すとフォームの枠が上端に来て、`document.activeElement` が見出し |
| キーボードだけの操作 | [x] | 一覧の件名にフォーカスして Enter → 詳細、保存するボタンで Enter → エラーと担当者の欄へフォーカス、キー入力で対応内容を打つ → 保存するボタンで Enter → 一覧に戻り知らせにフォーカス。select はネイティブなのでキーボードで選べる（今回の確かめでは値の切り替えを `form_input` で行った） |
| 任意の値・`any`・`as` | [x] | `grep -rnE '[a-z]-\['` と `grep -rnE '\bany\b\|\bas [A-Z]'`（`app/components`・`pages`・`composables`・`utils`）でヒットなし。2列は `@utility grid-cols-detail` |
| `pnpm typecheck`・`pnpm lint` | [x] | 両方とも終了コード 0（最後の変更のあとに走らせた） |
| 自己レビュー・NEXT_ACTION・コミットの案 | [x] | この節と下の NEXT_ACTION |

### 追加: `updatedAt`（自己レビューのあと、管理セッション経由のユーザーの判断）

最初の確かめに使った dev サーバー（ほかのセッションが起動したもの）が止まっていたので、このセッションで `preview_start`（`.claude/launch.json` の `dev`、ポート 3000）で起動し直して確かめた。起動し直したのでデータは初期状態に戻っている。

| 確かめたこと | 結果 | 根拠 |
|---|---|---|
| スキーマ・サーバー・ダミーデータ | [x] | `schema.graphql` の Inquiry に `updatedAt: String!`、`InquiryRecord` に `updatedAt`、`seed.ts` でいちばん新しい対応の日時（無ければ受付日時）、`addResponse` で対応の時刻に更新。GraphQL で 100 件を取り、すべて `updatedAt` が「`responses[0].createdAt`、無ければ `receivedAt`」と一致（対応の無いもの 8 件は受付日時と同じ） |
| 詳細の「最終更新」 | [x] | 画面での算出（`lastUpdatedAt`）を消し、`inquiry.updatedAt` を出す。INQ-000098 で保存前 2026/12/01 09:48（いちばん新しい対応の日時）→ 保存して一覧から開き直すと 2026/12/03 16:32（今回の対応の時刻） |
| codegen | [x] | `pnpm codegen` で `app/graphql/generated/`（`gql.ts`・`graphql.ts`）と `server/graphql/generated/resolvers-types.ts` が変わった。もう一度走らせて、4つの生成物の md5 が同じ（差分なし） |
| `requirements.md` | [x] | 5 のデータの表、6 のスキーマ（案）、`addResponse` の振る舞いに `updatedAt` を足した |
| `pnpm typecheck`・`pnpm lint` | [x] | 両方とも終了コード 0 |

## NEXT_ACTION

- コミット（ユーザーの確認後）。ステージするもの:
  - `app/assets/css/main.css`（`grid-cols-detail`）
  - `app/components/base/`: `BaseDatePicker.vue`・`BaseTextarea.vue`（新規）、`BaseSelect.vue`・`BaseTextField.vue`・`BaseEmptyState.vue`（変更）
  - `app/components/inquiry/`: `InquiryResponseForm.vue`・`InquiryTimeline.vue`（新規）
  - `app/composables/`: `useResponseForm.ts`・`useLastInquiryListPath.ts`・`useInquirySavedNotice.ts`（新規）
  - `app/utils/responseChanges.ts`（新規）
  - `app/pages/inquiries/[id].vue`（新規）、`app/pages/inquiries/index.vue`（変更）
  - `docs/design.md`（375 の決めたこと、1024 の確認）、`docs/plans/2026-12-03-phase5-detail.md`
  - `updatedAt` の追加: `server/graphql/schema.graphql`、`server/graphql/generated/resolvers-types.ts`、`server/utils/records.ts`・`seed.ts`・`inquiryStore.ts`、`app/graphql/inquiryDetail.graphql`、`app/graphql/generated/`（`gql.ts`・`graphql.ts`）、`docs/requirements.md`
  - ステージしないもの: `docs/plans/2026-12-03-overall-plan.md`（管理セッションの変更）
- Phase 6（Storybook）への申し送り
  - 新しい部品: BaseTextarea・BaseDatePicker・InquiryTimeline・InquiryResponseForm。BaseSelect・BaseTextField に `id`・`isRequired`・`error`（Select）、BaseEmptyState に `titleTag` を足した
  - InquiryResponseForm の `play`（全体プランの必須エラー）: 対応状況を「対応中」、担当者を「未割り当て」、日付を空にして「保存する」→ 要約「（3 件）」、担当者の欄にフォーカス、`aria-invalid`。`serverErrors` を渡すストーリー（サーバーのエラー）と `formError`・`isSaving` のストーリーもあるとよい
  - InquiryResponseForm は `useResponseForm`（`~/composables/…`）、`#shared/utils/…` を import する。`todayInTokyo()` を使うので、日付が絡むストーリーは今日に依存する
  - InquiryTimeline は `staffNameOf` を関数で受ける。変更の文は `formatFieldChange`
- Phase 7（Vitest）への申し送り
  - `app/utils/responseChanges.ts` の `formatFieldChange`（ラベル・スタッフ名・見つからない ID・`null`・知らない項目）
  - `useResponseForm`: エラーの順（`RESPONSE_FORM_FIELD_ORDER`）、欄を変えるとその欄のエラーが消える、完了で日付が空になる、`setServerErrors` が `inquiryId` を欄の外に返す。`validate(today)` に日付を渡せる
- Figma への反映（管理セッションで判断）
  - Figma に無い部品: Select・Textarea・DatePicker（Phase 3 からの続き）。375 の「対応の入力へ移動」のリンクは Figma の 375 のフレームに無い
  - Figma の入力エラーのフレームは、エラーのとき補足を消している。コードは補足を残した（「決めたこと」）
- 確かめていないこと
  - サーバーが返す本物の `fieldErrors` を画面に出すこと（`fetch` の差し替えで確かめた。画面のチェックを通ってサーバーで弾かれる入力は、存在しない担当者 ID くらいで、画面の select からは作れない）
  - 実機のタブレット・スマートフォン、読み上げソフトでの読み上げ（アクセシビリティツリーと属性で確かめただけ）。ラベルの「*」（`aria-hidden`）が名前から外れることは、仕様どおりの前提で、読み上げソフトでは聞いていない
  - Safari・Edge での `input type="date"` の見た目
- 管理セッションへの報告
  - 基本部品の BaseEmptyState に `titleTag` を、フォームの部品に `id`・`isRequired` を足した（全体プランの部品の表の名前は変わらない）
  - `main.css` に `@utility grid-cols-detail` を足した。トークンではなく、名前を付けたユーティリティ
  - 詳細の「最終更新」は、ユーザーの判断でスキーマに `updatedAt` を足して出すようにした。型は既存の日時と同じ `String`（ISO 8601）。依頼にあった `DateTime` のスカラーはスキーマに無いので使っていない
  - `docs/data-model.md`（Phase 9）を作るときは `updatedAt` も入る（スキーマから生成するため）

### コミットのメッセージ案

```
Phase 5: 詳細と対応入力を追加

- 詳細ページ（問い合わせ内容・顧客・現在の状態・対応履歴・対応入力）と、存在しない ID・読み込み中・エラーの表示
- 基本部品 BaseTextarea・BaseDatePicker（ネイティブの date）と、BaseSelect の error
- InquiryResponseForm と useResponseForm: 共有の入力チェックとサーバーの fieldErrors を欄に出し、要約と最初のエラーの欄へのフォーカス
- InquiryTimeline: changes の生の値をラベルとスタッフ名に変える
- 保存後と「一覧へ戻る」は開く前の条件の一覧へ（useState）。戻った一覧で保存の知らせにフォーカス
- 画面幅 1280・1024（2列）、768・375（1列）。375 にフォームへのページ内リンク
- スキーマの Inquiry に updatedAt を足し、詳細の「最終更新」に出す（ダミーデータと addResponse で更新、requirements.md も揃える）

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
