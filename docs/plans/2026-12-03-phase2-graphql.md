# Phase 2: 型・GraphQL モック API

## 概要

[全体プラン](2026-12-03-overall-plan.md) の Phase 2。画面（Phase 4・5）が使うデータの土台を作る。

- `shared/` に、選択肢の定義（対応状況・種別・優先度・受付経路の値と日本語ラベル）、入力チェック（要件定義 4.4）、日付の整形を、Vue に依存しない純粋な関数で置く。画面とサーバーで同じ関数を使う
- `server/` に、固定の乱数の種で作るダミーデータ（問い合わせ約100件・スタッフ8名・対応履歴）をメモリに置き、graphql-yoga で `POST /api/graphql` を作る
- スキーマ（`server/graphql/schema.graphql`）を正とし、GraphQL Code Generator で画面側の型（client preset）とサーバー側のリゾルバの型を生成する。生成物はコミットする
- 画面から呼ぶ薄い関数 `gqlFetch` を置く。GraphQL のクライアントライブラリは入れない
- 画面とコンポーネント、Vitest は作らない（Phase 4・5・7）

## 完了条件

- [x] `inquiries` が要件どおりに返る: 既定は受付日の新しい順・20件、`statuses`（複数）・`category`・`assigneeId`・`unassigned`・`keyword`（件名・本文・顧客名・会社名の部分一致）で絞り込める、3種の並び替えが効く
- [x] `inquiries` の範囲外の `page`（0、負、最終ページより後）は範囲内に直り、直した `page` が返る。`perPage` は 20 / 50 以外なら 20 になる
- [x] `inquiry(id)` が詳細と対応履歴（新しい順）を返し、存在しない ID では `null` が返る
- [x] `staffMembers` が8名を返し、その1人が `useCurrentStaff` と同じ ID・名前である
- [x] `addResponse` が、4.4 に合わない入力では保存せず `fieldErrors` を返す（対応内容の空、未対応以外で担当者なし、対応中・回答待ちで次の対応日なし、過去の日付、完了で次の対応日あり、存在しない担当者）。存在しない `inquiryId` では `fieldErrors` に `inquiryId` が返る
- [x] `addResponse` が成功すると、問い合わせ本体の状況・優先度・担当者・次の対応日が変わり、対応履歴の先頭に変更内容（`changes`）付きで1件増える
- [x] 予期しないエラーで、応答にスタックトレースや元のエラーメッセージが含まれない（開発モードでも）
- [x] 入力チェックの関数は `shared/` の1つで、画面（自動インポート）とサーバー（`#shared`）の両方から import できる
- [x] `pnpm codegen` で `app/graphql/generated/` と `server/graphql/generated/` が作られ、もう一度走らせても差分が出ない
- [x] GraphQL の結果を、手書きの型・`any`・`as` で受けていない（生成物を除く）
- [x] `pnpm typecheck` と `pnpm lint` が通る
- [x] ダミーデータの氏名・会社名・連絡先が架空と分かる形である（メールは `example.com` などの予約済みドメイン、電話は `000-` で始まる）。乱数の種が固定で、再起動しても同じデータになる
- [x] 新しい依存のバージョンが graphql-yoga 6 系・`graphql` 17 系（または 16 系）・codegen 8 系・client preset 7 系である
- [x] 秘密情報を含むファイルを作っていない・ステージしていない

## 背景

- 決めごとは `CLAUDE.md` の「GraphQL」と、全体プランの「バージョンと構成の判断」に従う
- 調べたこと（2026-12-03 時点の npm）
  - graphql-yoga 6.1.1（peer: `graphql` ^16 || ^17）、graphql 17.1.0、`@graphql-codegen/cli` 8.0.0、`@graphql-codegen/client-preset` 7.0.1（peer: `graphql` ^16 || ^17。`graphql-sock` は任意）、`@graphql-codegen/typescript-resolvers` 7.0.1
  - どれも `graphql` 17 に対応しているので、17 系を使う。合わなければ全体プランの「リスク」どおり 16 系に下げる
  - Nuxt 4.7.1 のサーバーは nitropack 2.14（h3 1.15）。Nitro は `raw:` を付けた import でファイルを文字列として読める。スキーマのファイルはこれで読み込み、`fs` での実行時の読み込みはしない（ビルド後にファイルが無くなるため）
- Phase 1 からの申し送り: `useCurrentStaff` の型を生成した `Staff` 型に寄せ、ID（`staff-01`）と名前（山田 花子）をダミーのスタッフと揃える。`shared/` の自動インポートの範囲を確かめる。ビルドスクリプトが要る依存は `pnpm approve-builds <名前>` で個別に許可する

### このプランで決めること

| 項目 | 判断 | 理由 |
|---|---|---|
| 画面側の生成物の形 | client preset の `documentMode: 'string'`（`TypedDocumentString`）。`gqlFetch` はこれを受けて、文字列のまま `$fetch` で送る | 全体プランでは `TypedDocumentNode` を `print()` して送る案だった。文字列で生成すれば、画面のバンドルに `graphql`（パーサーと `print`）を入れずに済み、型（結果・変数）は同じように付く。codegen の公式ガイドでも、クライアントライブラリを使わずに `fetch` で送る場合はこの形が案内されている |
| enum の生成 | `enumsAsTypes: true`（文字列の union 型） | `shared/` の選択肢の定義（`as const` の配列から作る union 型）と構造が同じになり、そのまま受け渡せる。TypeScript の `enum` を画面に持ち込まない |
| フラグメントのマスク | 使わない（`fragmentMasking: false`） | 組み合わせの部品は props で生成した型の一部を受け取る方針で、`useFragment` を挟む利点が小さい |
| サーバー側の型 | `@graphql-codegen/typescript-resolvers` でリゾルバの型を生成する（`server/graphql/generated/resolvers-types.ts`）。メモリ上のレコードは `mappers` で結び付ける | スキーマとリゾルバの食い違いも型チェックで見つけるため |
| 選択肢と enum の一致 | サーバーに型だけのチェック（生成した enum の型と `shared/` の union 型が等しいこと）を置く | スキーマに値を足したのに `shared/` を直し忘れた場合に、型チェックで気づけるようにする |
| 日付と時刻 | 受付日時・対応日時は ISO 8601（UTC）で持ち、表示は `Asia/Tokyo` で整形する。「今日」も `Asia/Tokyo` で決める | サーバー（SSR）とブラウザでタイムゾーンが違っても、表示と入力チェックの結果が変わらないようにする（ハイドレーションの食い違いも防ぐ） |
| ログイン中のスタッフ | `shared/utils/loggedInStaff.ts` に1名（`staff-01`・山田 花子）を置き、ダミーのスタッフ一覧の先頭と `useCurrentStaff` の両方がそれを使う | 2か所に同じ値を書かず、ずれないようにするため。`addResponse` の対応者もこのスタッフにする（要件定義 4.5） |
| `FieldChange` の値 | `field` は `status`・`priority`・`assigneeId`・`nextActionDate`、`before`・`after` は生の値（enum の値・スタッフ ID・日付） | API は表示の言葉を持たず、ラベルへの変換は画面が `shared/` の定義とスタッフ一覧で行う。Phase 5 に申し送る |
| 完了で次の対応日があるとき | `fieldErrors` にする（黙って空にしない） | 4.4「入力できない」。画面は欄を無効にするが、サーバーは受け取った値をそのまま検証する |
| `assigneeId` と `unassigned` の同時指定 | GraphQL のエラー（`BAD_USER_INPUT`）にする | 要件定義のスキーマ案で「同時には指定できない」とされている。画面の作りの誤りなので、入力チェックのエラー（`fieldErrors`）ではない |
| `keyword` の長さ | 前後の空白を除き、100文字を超えた分は切り捨てる | FR-L09 の「エラー画面にせず直す」に合わせる。長さを抑えるのは要件定義 6「引数の範囲を検証する」のため |
| 対応内容の文字数 | 前後の空白を除き、コードポイント単位（`Array.from`）で 1〜2000 文字 | 絵文字などを2文字と数えないため |
| GraphiQL | 開発時だけ出す（`graphiql: import.meta.dev`） | 本番相当のビルドで探索の画面を出さない |
| エラーの隠し方 | `maskedErrors` で、開発時でも元のエラーメッセージとスタックを返さない。`GraphQLError` として投げたもの（`BAD_USER_INPUT` など）だけ文言を返す | 要件定義 6「予期しないエラーは中身を隠す」。yoga は開発時に元のエラーを `extensions` に載せる設定があるため、明示的に切る |

## 手順

1. 依存を入れる
   - `graphql-yoga@^6`、`graphql@^17`
   - 開発用: `@graphql-codegen/cli@^8`、`@graphql-codegen/client-preset@^7`、`@graphql-codegen/typescript`（resolvers が要るもの。入れたら 7.0.1 だった）、`@graphql-codegen/typescript-resolvers@^7`
   - ビルドスクリプトを求められたら、名前を確かめて `pnpm approve-builds <名前>` で個別に許可する
   - 入れた版の README・型定義で、yoga の `maskedErrors`・`graphiql`・`graphqlEndpoint` と、client preset の `documentMode`・`enumsAsTypes`・`fragmentMasking` の設定を確かめる
2. `shared/`（Vue に依存しない。Nuxt 4 では `shared/utils` と `shared/types` の直下が自動インポートの対象。入れた版のドキュメントで確かめる）
   - `shared/utils/options.ts`: `INQUIRY_STATUSES` などの値の配列（`as const`）、union 型、日本語ラベル、`xxxLabel(value)`、`isInquiryStatus(value)` のような判定
   - `shared/utils/loggedInStaff.ts`: ログイン中のスタッフ1名
   - `shared/utils/date.ts`: `todayInTokyo(now)`（`YYYY-MM-DD`）、`isValidDateString`、`formatDate`（`2026/12/03`）、`formatDateTime`（`2026/12/03 14:05`）。`Intl.DateTimeFormat` に `timeZone: 'Asia/Tokyo'` を渡す
   - `shared/utils/responseValidation.ts`: `validateResponseInput(input, { today, isKnownStaffId? })` → `{ field, message }[]`。4.4 のルールと日本語のメッセージ。欄の順番（状況 → 優先度 → 担当者 → 対応内容 → 次の対応日）で返し、画面が「最初のエラーの欄」を選べるようにする
3. ダミーデータ（`server/utils/`）
   - `random.ts`: 種を固定した乱数（mulberry32 など）
   - `seed.ts`: スタッフ8名（先頭がログイン中のスタッフ）、問い合わせ100件（ID は `INQ-000001` 形式、受付日は固定の基準日 2026-12-01 から過去約90日、状況・優先度・種別・経路・担当者の偏りを持たせる、担当者なしを数件、対応中・回答待ちには次の対応日）、対応履歴（状況に応じて0〜4件）。顧客は架空の姓名、会社は「サンプル商事」「デモ物産」のように架空と分かる名前、メールは `example.com`・`example.net`・`example.org`、電話は `000-0000-0000` 形式
   - `inquiryStore.ts`: メモリ上の配列と、一覧の絞り込み・並び替え・ページの補正、1件の取得、対応の追加。GraphQL に依存しない関数にする
4. GraphQL（`server/graphql/`、`server/api/graphql.ts`）
   - `schema.graphql`: 要件定義 6 のスキーマ案のとおり。説明文（`"""`）を付ける
   - `resolvers.ts`: 生成した `Resolvers` 型で書く。`Inquiry.assignee`・`Response.staff` は ID からスタッフを引く
   - `enumCheck.ts`: 生成した enum の型と `shared/` の union 型が等しいことの型チェック
   - `server/api/graphql.ts`: `createYoga` を1つ作り、h3 のハンドラで `toWebRequest(event)` を渡して `Response` を返す。`graphqlEndpoint: '/api/graphql'`、`maskedErrors`、`graphiql: import.meta.dev`
   - スキーマの文字列は `import typeDefs from 'raw:./schema.graphql'` で読む。`raw:*` の型宣言を `server/` に置く
5. codegen
   - `codegen.ts`: スキーマ `server/graphql/schema.graphql`、画面のドキュメント `app/graphql/*.graphql`
     - `app/graphql/generated/`: client preset（`documentMode: 'string'`、`enumsAsTypes: true`、`fragmentMasking: false`、`useTypeImports: true`）
     - `server/graphql/generated/resolvers-types.ts`: typescript + typescript-resolvers（`mappers` でメモリ上のレコードを結び付ける、`enumsAsTypes: true`、`useTypeImports: true`）
   - `app/graphql/`: `InquiryList`（一覧に要る項目だけ）、`InquiryDetail`（詳細と対応履歴）、`StaffMembers`、`AddResponse`（`fieldErrors` と更新後の問い合わせの要点）
   - `package.json` に `"codegen": "graphql-codegen --config codegen.ts"`
   - `eslint.config.mjs` で生成物を lint の対象外にする
6. `app/utils/gqlFetch.ts`: `TypedDocumentString<TResult, TVariables>` と変数を受け、`$fetch` で `/api/graphql` に POST し、`data` を `TResult` として返す。`errors` があれば例外にする（中身は画面に出さず、Phase 4 でエラー表示にする）
7. `useCurrentStaff`: 型を生成した `Staff` 型（`id`・`name`）に寄せ、値は `shared/` のログイン中のスタッフを使う
8. 検証（下の節）。`pnpm lint:fix` → `pnpm lint` → `pnpm typecheck`
9. 自己レビュー・つまずいたこと・NEXT_ACTION をこのファイルに書く。コミットはユーザーの確認後、Phase 2 のファイルだけをステージする

## 検証

- `pnpm dev` を起動し、curl で `POST /api/graphql` に送って確かめる（送ったクエリと結果の要点をこのファイルに残す）
  - `inquiries`: 既定（20件・新しい順・`total` 100 前後）、`statuses: [NEW, IN_PROGRESS]`、`unassigned: true`、`assigneeId`、`keyword`（顧客名の一部・会社名の一部）、`PRIORITY_DESC`、`page: 0`・`page: -3`・`page: 999`（直った値）、`perPage: 30`（20 に直る）・`perPage: 50`、`assigneeId` と `unassigned` の同時指定（`BAD_USER_INPUT`）
  - `inquiry`: 既存の ID（対応履歴が新しい順）、存在しない ID（`null`）
  - `staffMembers`: 8名、先頭が `staff-01` 山田 花子
  - `addResponse`: 不正な入力の各パターンで `fieldErrors` が返り、`inquiry` で取り直しても変わっていないこと。正しい入力で本体が更新され、履歴の先頭に `changes` 付きで増えること。存在しない `inquiryId`
  - 予期しないエラー: 一時的にリゾルバで例外を投げ、応答に元のメッセージ・スタックが無いことを確かめて戻す
  - GET で GraphiQL が開発時に出ること
- dev サーバーを再起動して、`inquiries` の先頭の数件が同じであること（種の固定）
- `pnpm codegen` を2回走らせ、2回目で `git status` に差分が出ないこと
- `grep -rnE '\bany\b|\bas [A-Z]' app/utils app/composables app/graphql/*.graphql server shared --include=*.ts`（生成物を除く）で、GraphQL の結果を `any`・`as` で受けていないこと
- `pnpm typecheck`、`pnpm lint`
- ダミーデータの会社名・メールのドメイン・電話番号の形を目で確かめる
- `git status` で、ステージするものに秘密情報が無いこと

## 自己レビュー

curl での確認は、同じフォルダで動いていた dev サーバー（ポート 3000）に送った。サーバーのコードを変えるとその場で読み直されるので、Phase 2 のコードで確かめられている。

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| `inquiries` が要件どおり | [x] | 既定で `total` 100・`page` 1・`perPage` 20・受付日の新しい順（先頭 `INQ-000100`）。状況別の件数は NEW 14・IN_PROGRESS 21・WAITING 12・RESOLVED 53。`statuses: [NEW, IN_PROGRESS]` で2種だけ、`unassigned: true` で8件（すべて担当者なし）、`assigneeId: staff-01` で17件（すべて staff-01）、`category: BUG` で BUG だけ、`keyword: "  請求書 "` で件名に「請求書」を含む3件、`RECEIVED_AT_ASC` で `INQ-000001` から、`PRIORITY_DESC` の2ページ目は MEDIUM と LOW だけ |
| 範囲外の `page`・`perPage` | [x] | `page` 0・-3 → 1、999 → 5（最終ページ）。0件のときに `page: 5` → 1。`perPage` 30・-1 → 20、50 → 50 |
| `inquiry(id)` | [x] | `INQ-000098` で詳細・顧客・対応履歴が新しい順（`RES-000197` → `RES-000196`）、`changes` に生の値。`INQ-999999` で `{"inquiry":null}` |
| `staffMembers` と `useCurrentStaff` | [x] | 8名を返し、先頭が `staff-01` 山田 花子。値は `shared/utils/loggedInStaff.ts` の1か所にあり、`server/utils/seed.ts` の `STAFF` と `app/composables/useCurrentStaff.ts` の両方がそれを使う |
| `addResponse` の入力エラー | [x] | 対応内容が空白だけ → `content`。対応中で担当者・日付なし → `assigneeId` と `nextActionDate`。回答待ちで 2026-12-02（今日 2026-12-03 より前）→ `nextActionDate`。`2026-02-30` → 形のエラー。完了で日付あり → `nextActionDate`。`staff-99` → `assigneeId`。2001文字 → `content`。絵文字2000個は `content` のエラーにならない（コードポイント数え）。`INQ-999999` → `inquiryId`。エラーのあとに取り直しても、状況・履歴は変わっていなかった |
| `addResponse` の成功 | [x] | `INQ-000099`（NEW・担当なし）に対応中・HIGH・staff-01・今日の日付で保存 → 本体が変わり、履歴の先頭に `RES-000199`（対応者 山田 花子、内容は前後の空白を除いたもの、`changes` 4項目）。続けて完了・日付 null で保存 → `changes` は `status` と `nextActionDate` の2項目 |
| 予期しないエラーを隠す | [x] | 一時的に `staffMembers` で `Error('secret internal detail /etc/passwd')` を投げ、応答が `{"message":"処理中にエラーが起きました","extensions":{"code":"INTERNAL_SERVER_ERROR"}}` だけになることを開発モードで確かめて戻した（`diff` で元どおり）。`assigneeId` と `unassigned` の同時指定は `BAD_USER_INPUT` と文言が返る |
| 入力チェックを画面とサーバーで共有 | [x] | `shared/utils/responseValidation.ts` の `validateResponseInput`。サーバーは `#shared/utils/responseValidation` から import、画面は `.nuxt/imports.d.ts` に自動インポートとして出ている（`useCurrentStaff` で同じ仕組みの `LOGGED_IN_STAFF` を使い、型チェックが通る） |
| `pnpm codegen` | [x] | `app/graphql/generated/`（`gql.ts`・`graphql.ts`・`index.ts`）と `server/graphql/generated/resolvers-types.ts` ができた。2回目の実行の前後で `shasum` が同じ |
| 手書きの型・`any`・`as` で受けない | [x] | 生成物を除いて `grep -rnE '\bany\b\|\bas [A-Za-z{]'` が0件（`as const` だけ）。`gqlFetch` は `TypedDocumentString<TResult, TVariables>` から結果と変数の型を決める。リゾルバは生成した `Resolvers` 型で書いた |
| `pnpm typecheck`・`pnpm lint` | [x] | どちらも終了コード 0。加えて、`shared/` の `CHANNELS` に値を1つ足すと `server/graphql/enumCheck.ts` で型エラーになることを確かめて戻した |
| ダミーデータが架空 | [x] | 会社名は「サンプル／デモ／テスト／ダミー／架空」＋業種＋株式会社だけ。メールのドメインは `example.com`・`example.net`・`example.org` だけ、電話はすべて `000-` で始まる。連絡先が両方空の顧客は0件。dev サーバーがサーバーのコードを読み直したあと、一覧の先頭8件が1回目と同じだった（`diff` で一致） |
| 依存のバージョン | [x] | graphql-yoga 6.1.1、graphql 17.1.0、`@graphql-codegen/cli` 8.0.0、`@graphql-codegen/client-preset` 7.0.1、`@graphql-codegen/typescript` 7.0.1、`@graphql-codegen/typescript-resolvers` 7.0.1、`@graphql-typed-document-node/core` 3.2.0。ビルドスクリプトを求める依存は無かった（`pnpm-workspace.yaml` は変えていない） |
| 秘密情報 | [x] | 作ったのはソース・設定・生成物・プランだけ。`.env` やトークンは作っていない |

### プランから変えた点

- **スキーマの読み込み**: Nitro の `raw:` は、MIME 型が `text/*` でない拡張子（`.graphql`）を文字列ではなく `Uint8Array` で渡す。`TextDecoder` で文字列に戻し、型宣言（`server/types/raw.d.ts`）も `Uint8Array` にした
- **公開してよいエラー**: `graphql` の `GraphQLError` を直接投げると、開発時に yoga に隠された（下の「つまずいたこと」）。自前の `PublicGraphQLError` と、それだけを通す `maskError`（`server/graphql/errors.ts`）にした。サーバーのコードは `graphql` を直接 import しない
- **codegen の設定名**: client preset 7 では `enumsAsTypes` ではなく `enumType: 'string-literal'`。サーバー側（typescript プラグイン）は `enumsAsTypes: true` のまま
- **`@graphql-typed-document-node/core` を開発用の依存に足した**: 生成した `graphql.ts` がこれを型として import するが、pnpm では client preset の依存はルートから見えないため
- **生成物の形**: client preset 7 は、操作で使う型（`InquiryListQuery` など）と enum・input だけを出し、`Staff` のようなオブジェクトの型は出さない。`useCurrentStaff` の型は `StaffMembersQuery['staffMembers'][number]` にした
- **ダミーデータの偏り**: 最初は未対応5件・担当者なし3件で、一覧の確認に足りなかった。直近20日の問い合わせを多めにし、未対応のうち担当者を付ける割合を下げた。対応の日時は分の単位にそろえた

## つまずいたこと

- **`graphql` 17 の開発版と通常版が混ざる**: `graphql` 17 は `development` の条件で別のビルド（`__dev__`）を出す。Nitro は開発時に `development` の条件で解決するので、サーバーのコードからの `import { GraphQLError } from 'graphql'` は開発版になる。graphql-yoga は Node から通常版を読むので、`instanceof GraphQLError` が一致せず、意図して投げた `BAD_USER_INPUT` まで「処理中にエラーが起きました」に隠された。本番のビルドでは `production` の条件になるので起きない見込みだが、開発時に困るので、`graphql` を直接 import しない形にした
- **`raw:` の `.graphql` がバイト列になる**: 最初は `createSchema` に `Uint8Array` を渡してしまい、モジュールの読み込みで失敗した。そのとき dev サーバーは 500 とスタックトレースを返した（Nitro の開発時のエラー画面。yoga を通らない失敗なので `maskedErrors` は効かない。本番では Nitro がスタックを隠す）
- **dev サーバーが別に動いていた**: 同じフォルダで `nuxt dev`（ポート 3000）が動いていたので、2つ目は立てず、それに curl で送った。本番ビルド（`pnpm build`）は、動いている dev サーバーの `.nuxt` を書き換えるおそれがあるので、走らせていない

## NEXT_ACTION

- コミット: ユーザーの確認後、Phase 2 のファイルだけをステージする
  - `app/composables/useCurrentStaff.ts`、`app/graphql/`（生成物を含む）、`app/utils/gqlFetch.ts`、`codegen.ts`、`eslint.config.mjs`、`package.json`、`pnpm-lock.yaml`、`server/`（生成物を含む）、`shared/`、`docs/plans/2026-12-03-phase2-graphql.md`
  - ステージしないもの: `docs/design/`、`docs/plans/2026-12-03-phase3-figma.md`（Phase 3）、`docs/plans/2026-12-03-overall-plan.md`（管理セッションの変更）
- Phase 4（基本部品・一覧）への申し送り
  - 一覧の取得は `gqlFetch(InquiryListDocument, { filter, sort, page, perPage })`（`~/graphql/generated/graphql` から import）。返る `page`・`perPage` はサーバーが直した値なので、URL と違ったら URL を直す（FR-L09）
  - URL の小文字の値と enum の大文字の変換は `useInquiryListQuery` の中で行う。値の一覧と日本語ラベルは `shared/utils/options.ts`（`INQUIRY_STATUSES`、`INQUIRY_STATUS_LABELS`、`toOptions()`、`isInquiryStatus()` など）。自動インポートされる
  - `assigneeId` と `unassigned` を同時に送ると GraphQL のエラーになる。URL の `assignee=unassigned` のような値を composable で振り分ける
  - 日付の表示は `formatDateOfDateTime(receivedAt)`（一覧の受付日）、`formatDateTime`、`formatDate`。すべて Asia/Tokyo で、SSR とブラウザで同じ結果になる
  - `gqlFetch` は `errors` があると `GqlError` を投げる。中身は画面に出さず、エラーの表示（FR-L10）にする
  - 長い件名のデータ（「権限ごとに表示する画面を分けたい（…）」）を入れてある。省略表示の確認に使える
- Phase 5（詳細・対応入力）への申し送り
  - 入力チェックは `validateResponseInput(draft, { today: todayInTokyo() })`。返るエラーは欄の順番（状況 → 優先度 → 担当者 → 対応内容 → 次の対応日）なので、先頭が「最初のエラーの欄」。サーバーの `fieldErrors` も同じ `field` 名で、`inquiryId` だけ欄に結び付かない
  - 対応履歴の `changes` は生の値（`status`・`priority` は enum の値、`assigneeId` はスタッフ ID、`nextActionDate` は `YYYY-MM-DD`）。表示はラベルとスタッフ一覧（`StaffMembersDocument`）で変換する
  - 保存の結果は `AddResponseDocument`。`fieldErrors` が空なら成功
- Phase 7（Vitest）への申し送り: `shared/utils/` の関数と `server/utils/inquiryStore.ts` は Vue と GraphQL に依存しないので、そのままテストできる。サーバーのコードは `#shared/...` の別名を使っているので、Vitest の設定で別名を解決する
- Phase 8（CI）への申し送り: `pnpm codegen` のあとに `git diff --exit-code app/graphql/generated server/graphql/generated` で生成物が最新か確かめる
- 確かめていないこと
  - 本番ビルド（`pnpm build`）での動作と、GraphiQL が出ないこと。動いている dev サーバーとぶつかるので走らせていない。Phase 8 の CI か、dev サーバーを止めたときに確かめる
  - 画面からの `gqlFetch` の呼び出し（画面がまだ無い。Phase 4 で確かめる）
- 管理セッションへの報告: 全体プランの「バージョンと構成の判断」の「GraphQL のクライアント」は、`print()` ではなく `TypedDocumentString`（`documentMode: 'string'`）になった。「リスク」の表に、`graphql` 17 の開発版と通常版が混ざる件を足すとよい
