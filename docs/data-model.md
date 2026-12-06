# データ構造

> このファイルは `pnpm docs:schema` で生成したもの。手で編集しない。直すときは、`server/graphql/schema.graphql` の説明か `shared/utils/options.ts` の表示名を変えて、`pnpm docs:schema` を走らせる。CI で、このファイルが最新かを確かめている。

API（GraphQL）が扱うデータの形。正は `server/graphql/schema.graphql`。

## 1. ER 図

ID を持つ型と、そこから項目でたどれる型を描く。一覧や更新の結果を入れる型は「2. 型ごとの項目」にだけ書く。

- 属性はスカラーと enum の項目だけ。ほかの型を指す項目は関連の線で描く（線の名前が項目名）
- 関連の記号は、左の型の項目から決めている。リストの項目は `||--o{`（0件以上）。ID を持つ型への項目は、多くの親から指されるので左を `}o` にする。ID を持たない型は親に埋め込まれているので左を `||` にする。右は null を許すなら `o|`、許さないなら `||`

```mermaid
erDiagram
  Staff {
    ID id PK
    String name
  }
  Customer {
    String name
    String company
    String email
    String phone
  }
  FieldChange {
    String field
    String before
    String after
  }
  Response {
    ID id PK
    String createdAt
    String content
  }
  Inquiry {
    ID id PK
    String receivedAt
    String updatedAt
    Channel channel
    String subject
    String body
    InquiryCategory category
    Priority priority
    InquiryStatus status
    String nextActionDate
  }
  Response }o--|| Staff : "staff"
  Response ||--o{ FieldChange : "changes"
  Inquiry }o--o| Staff : "assignee"
  Inquiry ||--|| Customer : "customer"
  Inquiry ||--o{ Response : "responses"
```

## 2. 型ごとの項目

型の表記はスキーマのまま。`!` は null にならない、`[ ]` はリスト。

### データの型

#### Staff

問い合わせに対応するスタッフ。すべて架空

| 項目 | 型 | 説明 |
|---|---|---|
| `id` | `ID!` | スタッフの ID（例: staff-01） |
| `name` | `String!` | 氏名 |

#### Customer

問い合わせをした顧客。問い合わせに埋め込まれ、ID は持たない。すべて架空

| 項目 | 型 | 説明 |
|---|---|---|
| `name` | `String!` | 氏名 |
| `company` | `String` | 会社名。個人の問い合わせでは null |
| `email` | `String` | メールアドレス（予約済みのドメイン）。無ければ null |
| `phone` | `String` | 電話番号（架空と分かる形）。無ければ null |

#### FieldChange

対応で変えた項目。値は生の値（enum の値・スタッフ ID・YYYY-MM-DD）で、表示の言葉は画面で付ける

| 項目 | 型 | 説明 |
|---|---|---|
| `field` | `String!` | status / priority / assigneeId / nextActionDate のどれか |
| `before` | `String` | 変える前の値。未設定だったときは null |
| `after` | `String` | 変えたあとの値。未設定にしたときは null |

#### Response

問い合わせへの1回の対応。対応内容と、そのとき変えた項目を持つ

| 項目 | 型 | 説明 |
|---|---|---|
| `id` | `ID!` | 対応の ID（例: RES-000001） |
| `createdAt` | `String!` | 対応した日時（ISO 8601） |
| `staff` | `Staff!` | 対応したスタッフ |
| `content` | `String!` | 対応内容（1〜2000 文字） |
| `changes` | `[FieldChange!]!` | この対応で変えた項目。何も変えなければ空 |

#### Inquiry

問い合わせ。受け付けた内容と、いまの状態・対応履歴を持つ

| 項目 | 型 | 説明 |
|---|---|---|
| `id` | `ID!` | 問い合わせの ID（例: INQ-000123） |
| `receivedAt` | `String!` | 受付日時（ISO 8601） |
| `updatedAt` | `String!` | 最終更新の日時（ISO 8601）。受付のときは receivedAt と同じで、対応を足すとその時刻になる |
| `channel` | `Channel!` | 受付経路 |
| `subject` | `String!` | 件名 |
| `body` | `String!` | 本文 |
| `category` | `InquiryCategory!` | 種別 |
| `priority` | `Priority!` | 優先度 |
| `status` | `InquiryStatus!` | 対応状況 |
| `assignee` | `Staff` | 担当スタッフ。未割り当てなら null |
| `nextActionDate` | `String` | 次の対応日（YYYY-MM-DD）。無ければ null |
| `customer` | `Customer!` | 問い合わせをした顧客 |
| `responses` | `[Response!]!` | 対応履歴。新しい順 |

### 一覧と結果の型

#### InquiryPage

一覧の1ページ分の結果

| 項目 | 型 | 説明 |
|---|---|---|
| `items` | `[Inquiry!]!` | このページの問い合わせ |
| `total` | `Int!` | 条件に合う全件の数 |
| `page` | `Int!` | 範囲内に直したあとのページ |
| `perPage` | `Int!` | 20 か 50。ほかの値は 20 に直す |

#### FieldError

入力チェックのエラー。欄ごとに返す

| 項目 | 型 | 説明 |
|---|---|---|
| `field` | `String!` | status / priority / assigneeId / content / nextActionDate / inquiryId のどれか |
| `message` | `String!` | 画面にそのまま出せるエラーの文 |

#### AddResponsePayload

対応の追加の結果

| 項目 | 型 | 説明 |
|---|---|---|
| `inquiry` | `Inquiry` | 成功したときの更新後の問い合わせ。入力エラーのときは null |
| `fieldErrors` | `[FieldError!]!` | 入力チェックのエラー。空なら成功 |

### 入力の型

#### InquiryFilter

一覧の絞り込みの条件。指定した条件はすべて満たすもの（AND）を返す

| 項目 | 型 | 説明 |
|---|---|---|
| `statuses` | `[InquiryStatus!]` | 対応状況。複数を指定するとどれかに当たるもの。空または未指定なら絞り込まない |
| `category` | `InquiryCategory` | 種別。未指定なら絞り込まない |
| `assigneeId` | `ID` | 担当スタッフの ID。未指定なら絞り込まない |
| `unassigned` | `Boolean` | true で担当者が未設定のものだけ。assigneeId と同時には指定できない |
| `keyword` | `String` | 件名・本文・顧客名・会社名の部分一致。前後の空白を除き、100文字を超えた分は切り捨てる |

#### AddResponseInput

対応の入力。保存すると問い合わせの対応状況・優先度・担当者・次の対応日も、この値に更新する

| 項目 | 型 | 説明 |
|---|---|---|
| `status` | `InquiryStatus!` | 対応後の対応状況 |
| `priority` | `Priority!` | 対応後の優先度 |
| `assigneeId` | `ID` | 対応後の担当スタッフの ID。未対応以外では必須 |
| `content` | `String!` | 対応内容。前後の空白を除いて 1〜2000 文字 |
| `nextActionDate` | `String` | 次の対応日（YYYY-MM-DD、今日以降）。対応中・回答待ちでは必須、完了では空にする |

## 3. 操作

### Query.inquiries

問い合わせの一覧（絞り込み・並び替え・ページ分け）

返す型: `InquiryPage!`

| 引数 | 型 | 既定値 | 説明 |
|---|---|---|---|
| `filter` | `InquiryFilter` | — | 絞り込みの条件。未指定なら全件 |
| `sort` | `InquirySort` | `RECEIVED_AT_DESC` | 並び替え |
| `page` | `Int` | `1` | ページ番号（1 から）。範囲外なら範囲内に直す |
| `perPage` | `Int` | `20` | 1ページの件数（20 か 50） |

### Query.inquiry

問い合わせ1件。無ければ null

返す型: `Inquiry`

| 引数 | 型 | 既定値 | 説明 |
|---|---|---|---|
| `id` | `ID!` | — | 問い合わせの ID |

### Query.staffMembers

スタッフの一覧。絞り込みと担当者の選択肢に使う

返す型: `[Staff!]!`

### Mutation.addResponse

対応を追加し、問い合わせの状況・優先度・担当者・次の対応日を更新する。入力チェックのエラーは fieldErrors で返す

返す型: `AddResponsePayload!`

| 引数 | 型 | 既定値 | 説明 |
|---|---|---|---|
| `inquiryId` | `ID!` | — | 対応を足す問い合わせの ID。存在しなければ fieldErrors に inquiryId のエラーを返す |
| `input` | `AddResponseInput!` | — | 対応の入力 |

## 4. enum の値と表示名

表示名は画面に出す言葉で、`shared/utils/options.ts` から読んでいる。一覧の URL のクエリに出る値（対応状況・種別・並び替え）は、小文字にして使う（`IN_PROGRESS` → `in_progress`）。

### InquiryStatus

問い合わせの対応状況

| 値 | 表示名 | 説明 |
|---|---|---|
| `NEW` | 未対応 | 受け付けたまま、まだ対応していない。担当者がいなくてもよい |
| `IN_PROGRESS` | 対応中 | 担当者が対応している。担当者と次の対応日が要る |
| `WAITING` | 回答待ち | 顧客の返事を待っている。担当者と次の対応日が要る |
| `RESOLVED` | 完了 | 対応を終えた。次の対応日は持たない |

### InquiryCategory

問い合わせの種別

| 値 | 表示名 | 説明 |
|---|---|---|
| `PRODUCT` | 製品について | 製品の使い方や仕様についての質問 |
| `BILLING` | 料金と契約 | 請求・支払い・契約の手続き |
| `BUG` | 不具合 | 製品が期待どおりに動かないという報告 |
| `OTHER` | その他 | 上のどれにも当たらないもの |

### Priority

対応の優先度

| 値 | 表示名 | 説明 |
|---|---|---|
| `HIGH` | 高 | ほかより先に対応する |
| `MEDIUM` | 中 | 通常の順で対応する |
| `LOW` | 低 | 急がない |

### Channel

問い合わせを受け付けた経路

| 値 | 表示名 | 説明 |
|---|---|---|
| `WEB` | Web フォーム | Web サイトの問い合わせフォーム |
| `EMAIL` | メール | 問い合わせ窓口へのメール |
| `PHONE` | 電話 | 電話で受けたもの。受けたスタッフが内容を書き起こす |

### InquirySort

一覧の並び替え

| 値 | 表示名 | 説明 |
|---|---|---|
| `RECEIVED_AT_DESC` | 受付日の新しい順 | 受付日時の新しい順（既定） |
| `RECEIVED_AT_ASC` | 受付日の古い順 | 受付日時の古い順 |
| `PRIORITY_DESC` | 優先度の高い順 | 優先度の高い順。同じ優先度の中は受付日時の新しい順 |
