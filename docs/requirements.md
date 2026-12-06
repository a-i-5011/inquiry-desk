# 要件定義: 問い合わせ管理画面

> この要件は見本のための架空のものです。登場する組織・人物・データはすべて架空です。

## 1. 背景と目的

### 背景

架空の会社「サンプル株式会社」は、業務用ソフトウェアを販売している。サポート窓口には、Web フォーム・メール・電話で月におよそ500件の問い合わせが届く。

いまは共有のスプレッドシートで管理していて、次の問題が起きている。

- 誰が対応しているか分からず、二重対応や対応漏れが出る
- 対応の経緯が1つのセルに追記されていて、時系列で追えない
- 「自分の担当で未対応のもの」のような絞り込みを、毎回手で作り直している
- 絞り込んだ結果を同僚に共有できない（URL で渡せない）

### 目的

- 問い合わせごとに、担当者・対応状況・対応履歴を一か所で追えるようにする
- よく使う絞り込みを、すぐ作れて URL で共有できるようにする
- 対応漏れを減らすため、次の対応日を記録できるようにする

### 成功の目安

- 担当者・対応状況が空の問い合わせがなくなる
- 絞り込んだ一覧を URL で共有できる
- キーボードだけで一覧の絞り込みから対応の保存まで行える

## 2. 利用者

| 利用者 | 人数 | 主な使い方 |
|---|---|---|
| 窓口スタッフ | 約8名 | 自分の担当の問い合わせを開き、対応を記録する。電話で受けた問い合わせを登録する |
| リーダー | 1〜2名 | 全体の未対応・優先度の高いものを確認し、担当者を割り振る |

- 利用環境: 社内の PC（画面幅 1280px 以上が中心）、ノート PC（1024px 程度）に加え、事業所や外出先ではタブレット（縦 768px・横 1024px）とスマートフォン（375px 程度）でも使う
- ブラウザ: Chrome・Edge・Safari の最新版
- 支援技術: スクリーンリーダーやキーボードだけで操作するスタッフがいる前提で作る

## 3. 利用場面（ユースケース）

| ID | 利用者 | 場面 |
|---|---|---|
| UC-01 | スタッフ | 朝、自分の担当で「未対応」「対応中」のものを優先度の高い順に見る |
| UC-02 | スタッフ | 一覧から1件開き、内容と過去の対応を読んで、対応内容を記録する。保存したら、さっきの一覧に戻る |
| UC-03 | スタッフ | 顧客名や件名の一部で問い合わせを探す |
| UC-04 | リーダー | 担当者が未設定のものを絞り込み、担当者を割り当てる |
| UC-05 | リーダー | 絞り込んだ一覧の URL をチャットで共有する |
| UC-06 | スタッフ | 電話で受けた問い合わせを手で登録する（任意） |

## 4. 機能要件

### 4.1 問い合わせ一覧（`/inquiries`）

| ID | 要件 |
|---|---|
| FR-L01 | 受付日・件名・種別・優先度・対応状況・担当者を表で表示する |
| FR-L02 | 1ページの件数は 20 件（20 / 50 から選べる）。ページ番号で移動できる |
| FR-L03 | 対応状況・種別・担当者（未割り当てを含む）で絞り込める。対応状況は複数選べる |
| FR-L04 | キーワードで件名・本文・顧客名・会社名を部分一致で探せる |
| FR-L05 | 受付日（新しい順・古い順）、優先度（高い順）で並び替えられる。既定は受付日の新しい順 |
| FR-L06 | ページ・件数・絞り込み・並び替えはすべて URL のクエリに持つ。リロード、URL の共有、ブラウザの戻る・進むで同じ条件が再現される |
| FR-L07 | 絞り込みや並び替えを変えたら 1 ページ目に戻る |
| FR-L08 | 既定値のクエリは URL に出さない（`/inquiries?page=1&sort=received_at_desc` ではなく `/inquiries`） |
| FR-L09 | クエリに不正な値（存在しない状態、負のページ、範囲外のページなど）が来たら、既定値か範囲内の値に直して表示する。エラー画面にはしない |
| FR-L10 | 0件のときは「条件に合う問い合わせはありません」と条件を解除する手段を出す。読み込み中・エラーもそれと分かる表示にする |
| FR-L11 | 件名から詳細へ移動できる |

### 4.2 詳細・対応入力（`/inquiries/[id]`）

| ID | 要件 |
|---|---|
| FR-D01 | 問い合わせの内容（受付日・受付経路・件名・本文・顧客名・会社名・連絡先）と、現在の対応状況・優先度・担当者・次の対応日を表示する |
| FR-D02 | 対応履歴を新しい順に時系列で表示する（日時・対応者・変更した項目・対応内容） |
| FR-D03 | 対応を入力するフォーム: 対応状況・優先度・担当者・対応内容・次の対応日。状況・優先度・担当者は現在の値を初期値にする |
| FR-D04 | 入力チェック（4.4）に合わないときは保存せず、欄ごとにエラーを出し、最初のエラーの欄にフォーカスを移す |
| FR-D05 | 保存したら一覧に戻る。戻った一覧は、詳細を開く前の条件（ページ・絞り込み・並び替え）のまま |
| FR-D06 | 一覧を経ずに詳細を直接開いた場合、保存後は既定の条件の一覧に戻る |
| FR-D07 | 存在しない ID は「見つかりません」を表示し、一覧へのリンクを出す |
| FR-D08 | 保存中はボタンを押せなくし、二重送信を防ぐ。保存に失敗したら入力を残したままエラーを出す |
| FR-D09 | 一覧へ戻るリンクも、詳細を開く前の条件の一覧へ戻す |

### 4.3 新規登録（`/inquiries/new`、任意）

| ID | 要件 |
|---|---|
| FR-N01 | 件名・本文・種別・優先度・顧客名・会社名・連絡先（メールか電話のどちらか必須）・担当者を入力して登録できる |
| FR-N02 | 受付経路は「電話」、受付日時は登録した時刻、対応状況は「未対応」になる |
| FR-N03 | 入力欄は対応入力フォームと同じ基本部品を使う |

### 4.4 入力チェック

| 項目 | ルール |
|---|---|
| 対応状況 | 必須。定義済みの値のどれか |
| 優先度 | 必須。定義済みの値のどれか |
| 担当者 | 任意。ただし対応状況を「未対応」以外にするときは必須 |
| 対応内容 | 必須。前後の空白を除いて 1〜2000 文字 |
| 次の対応日 | 対応状況が「対応中」「回答待ち」のときは必須。今日以降の日付。「完了」のときは入力できない（空にする） |

入力チェックは画面とサーバーの両方で行う。画面のチェックは使いやすさのため、サーバーのチェックは正しさのため。

### 4.5 ログイン中のスタッフ

- 認証は作らない。ログイン中のスタッフは固定のダミー1名とし、ヘッダーに名前を出す
- 対応を保存したとき、対応者はこのスタッフになる

### 4.6 画面幅

| ID | 要件 |
|---|---|
| FR-R01 | 375px〜1920px の幅で、一覧と詳細のすべての操作ができる。横にスクロールしないと読めない状態を作らない |
| FR-R02 | 一覧の絞り込みは、1024px では入りきらないボタンを次の行に折り返す。768px では欄を2列×2行にする |
| FR-R03 | 一覧は 768px では表のまま列を4つに減らし、受付日と種別を件名の下に出す。375px ではカードの並びにし、カード全体を詳細へのリンクにする |
| FR-R04 | 375px の絞り込みは、「絞り込み（件数）」ボタンから開く画面で行う。開いたら見出しに、閉じたら元のボタンにフォーカスを戻す。「この条件で表示」で URL に反映するまで履歴に積まない |
| FR-R05 | 375px のページネーションは「前へ・3 / 7 ページ・次へ」の形にする |
| FR-R06 | 詳細は 1024px 以上で2列（左: 内容・フォーム・履歴、右: 顧客・現在の状態）、768px では1列に積み顧客と現在の状態を2列、375px ではすべて1列にする |
| FR-R07 | 押す部品（ボタン・リンク・選択欄）は、どの幅でも 24px 四方以上（WCAG 2.2 AA）にする。タブレットとスマートフォンでは 44px 四方を目安にする |

配置の詳細は Figma のフレームを正とする。デザインを実装するときのルールは [デザインの文書](design.md) にある。

## 5. データ

> この章は要件定義のときの草案。いまのデータの形の正は [データ構造の文書](data-model.md)（`server/graphql/schema.graphql` から生成したもの）で、食い違うときはそちらに従う。

### 問い合わせ（Inquiry）

| 項目 | 型 | 説明 |
|---|---|---|
| id | string | 例: `INQ-000123` |
| receivedAt | 日時 | 受付日時 |
| updatedAt | 日時 | 最終更新の日時。受付のときは受付日時と同じで、対応を足すとその時刻になる |
| channel | `WEB` / `EMAIL` / `PHONE` | 受付経路 |
| subject | string | 件名 |
| body | string | 本文 |
| category | `PRODUCT` / `BILLING` / `BUG` / `OTHER` | 種別（製品について・料金と契約・不具合・その他） |
| priority | `HIGH` / `MEDIUM` / `LOW` | 優先度 |
| status | `NEW` / `IN_PROGRESS` / `WAITING` / `RESOLVED` | 対応状況（未対応・対応中・回答待ち・完了） |
| assigneeId | string \| null | 担当スタッフ |
| nextActionDate | 日付 \| null | 次の対応日 |
| customer | object | 氏名・会社名・メール・電話（すべて架空） |
| responses | Response[] | 対応履歴 |

### 対応（Response）

| 項目 | 型 | 説明 |
|---|---|---|
| id | string | |
| createdAt | 日時 | |
| staffId | string | 対応したスタッフ |
| content | string | 対応内容 |
| changes | object | この対応で変えた状況・優先度・担当者・次の対応日（変更前と変更後） |

### スタッフ（Staff）

- id・氏名のみ。8名ほどの架空の名前

### ダミーデータ

- 問い合わせは約100件。乱数の種を固定して、毎回同じデータを作る
- メールは `example.com` などの予約済みドメイン、電話番号は架空と分かる形にする
- データはサーバーのメモリに置く。サーバー（公開先では Cloudflare Workers のインスタンス）が作り直されると初期状態に戻る。公開先での動きは README の「公開先」

## 6. API（GraphQL のモック）

> この章のスキーマは要件定義のときの草案。いまの型・項目・操作の正は [データ構造の文書](data-model.md) と `server/graphql/schema.graphql` で、食い違うときはそちらに従う。方式・振る舞い・守ることは、この章の内容が今も有効。

### 方式

- GraphQL のエンドポイントを1つ置く: `POST /api/graphql`（Nuxt の `server/` 上で動くモック）
- スキーマ（`server/graphql/schema.graphql`）を正とし、画面側の型はスキーマとクエリから生成する
- 画面側は GraphQL のクライアントライブラリのキャッシュを持たない。取得は `useAsyncData`、更新は mutation のあとに取り直す
- GraphQL を選んだ理由: 一覧と詳細で要る項目が違い、画面ごとに取る項目を選べるため。スキーマを先に決め、型を生成して画面とサーバーの食い違いを型チェックで見つけられるため

### スキーマ（案）

```graphql
enum InquiryStatus { NEW IN_PROGRESS WAITING RESOLVED }
enum InquiryCategory { PRODUCT BILLING BUG OTHER }
enum Priority { HIGH MEDIUM LOW }
enum Channel { WEB EMAIL PHONE }
enum InquirySort { RECEIVED_AT_DESC RECEIVED_AT_ASC PRIORITY_DESC }

type Staff { id: ID!, name: String! }

type Customer { name: String!, company: String, email: String, phone: String }

type FieldChange { field: String!, before: String, after: String }

type Response {
  id: ID!
  createdAt: String!        # ISO 8601
  staff: Staff!
  content: String!
  changes: [FieldChange!]!
}

type Inquiry {
  id: ID!
  receivedAt: String!       # ISO 8601
  updatedAt: String!        # ISO 8601。受付時は receivedAt と同じ、対応を足すとその時刻
  channel: Channel!
  subject: String!
  body: String!
  category: InquiryCategory!
  priority: Priority!
  status: InquiryStatus!
  assignee: Staff
  nextActionDate: String    # YYYY-MM-DD
  customer: Customer!
  responses: [Response!]!   # 新しい順
}

input InquiryFilter {
  statuses: [InquiryStatus!]
  category: InquiryCategory
  assigneeId: ID
  unassigned: Boolean       # true で担当者が未設定のものだけ。assigneeId と同時には指定できない
  keyword: String
}

type InquiryPage { items: [Inquiry!]!, total: Int!, page: Int!, perPage: Int! }

input AddResponseInput {
  status: InquiryStatus!
  priority: Priority!
  assigneeId: ID
  content: String!
  nextActionDate: String
}

type FieldError { field: String!, message: String! }

type AddResponsePayload {
  inquiry: Inquiry          # 成功したときの更新後の問い合わせ
  fieldErrors: [FieldError!]!
}

type Query {
  inquiries(filter: InquiryFilter, sort: InquirySort = RECEIVED_AT_DESC, page: Int = 1, perPage: Int = 20): InquiryPage!
  inquiry(id: ID!): Inquiry  # 無ければ null
  staffMembers: [Staff!]!
}

type Mutation {
  addResponse(inquiryId: ID!, input: AddResponseInput!): AddResponsePayload!
  # 任意: createInquiry(input: CreateInquiryInput!): CreateInquiryPayload!
}
```

### 振る舞い

| 操作 | 内容 |
|---|---|
| `inquiries` | `page` が範囲外なら範囲内に直し、直したあとの `page` を返す。`perPage` は 20 か 50 のみ（ほかは 20 にする）。`keyword` は件名・本文・顧客名・会社名の部分一致 |
| `inquiry` | 存在しない ID は `null`（REST の 404 に当たる） |
| `addResponse` | 4.4 の入力チェックに合わなければ、保存せずに `fieldErrors` で欄ごとのエラーを返す（GraphQL のエラーにはしない）。成功したら問い合わせ本体の状況・優先度・担当者・次の対応日と `updatedAt`（対応の時刻）も更新し、`inquiry` を返す。存在しない `inquiryId` は `fieldErrors` に `inquiryId` のエラーを返す |
| `staffMembers` | 絞り込みと担当者の選択肢に使う |

### 値の対応

- URL のクエリは小文字の値（`status=in_progress`、`sort=received_at_desc`）、GraphQL の enum は大文字（`IN_PROGRESS`）。変換は一覧のクエリを扱う composable の中だけで行う

### 守ること

- エラーの応答に内部情報（スタックトレースなど）を含めない。予期しないエラーは中身を隠す
- 引数は型に加えて範囲（文字数・ページ番号・件数）を検証してから使う
- 一度に取れる件数に上限を置く（`perPage` は最大 50）。クエリの入れ子は、スキーマ上 `Inquiry → responses → staff` までに留める

## 7. 非機能要件

| 区分 | 要件 |
|---|---|
| アクセシビリティ | WCAG 2.2 AA を目標にする。Storybook の a11y チェックで重大な違反がない。キーボードだけで UC-01〜05 を行える |
| 表示 | 375px〜1920px の幅で崩れない（4.6）。確かめる幅は 1280・1024・768・375。長い件名・会社名は省略し、全文を確かめる手段を残す |
| 性能 | 一覧の表示・ページ移動が体感で待たされない（モックで 300ms 以内を目安） |
| 型の整合 | 画面側の GraphQL の型はスキーマから生成し、手で書かない。スキーマを変えたら型チェックで画面側の食い違いが分かる |
| 保守性 | デザインシステムを3層（トークン → 基本部品 → 組み合わせ）に分け、全コンポーネントに Storybook のストーリーを置く |
| 品質 | 型チェック・lint・テストを CI で push のたびに走らせる |
| セキュリティ | 秘密情報をリポジトリに入れない。入力はサーバーで検証する |
| 個人情報 | 実在の個人情報は扱わない。ダミーデータのみ |

## 8. 範囲外

- 認証・権限管理（ログイン中のスタッフは固定）
- 実際のデータベース、メール送信、通知
- 添付ファイル
- 問い合わせの削除
- 集計・レポート画面
