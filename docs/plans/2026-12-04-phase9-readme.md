# Phase 9: README とデータ構造の文書

## 概要

- `server/graphql/schema.graphql` の型・項目・enum の値すべてに説明（`"""`）を書き、`pnpm docs:schema` でそこから `docs/data-model.md`（ER 図・型ごとの項目の表・enum の値と表示名の対応表）を生成する。CI の Check のジョブで最新かを確かめる
- README を書く。README は pull した人が開発環境を立ち上げるのに要ることだけにし、設計の理由・開発するときの注意・Figma MCP・CI の詳しい中身・Claude Code の使い方は `docs/development.md` に置く。全体プランの Phase 9 の行と、Phase 9 宛ての申し送りは、この2つのどちらかにすべて入れる
- 「条件をクリア」の動き（コードは並び替えと表示件数を残す、`design.md` は「既定の一覧へ」）をどちらかに揃える
- 全体プランの完了条件を1つずつ確かめ、結果をこのプランの自己レビューに書く（全体プランは触らない）

## 作る・変える文書

| 文書 | 作る / 変える | 中身 |
|---|---|---|
| `README.md` | 作る | 何のサンプルか、必要なもの、動かし方、コマンド、テストの準備、CI と同じ確認の順、文書へのリンク（下の「README と docs/development.md の分け方」） |
| `docs/development.md` | 作る | 開発者向けの説明。テスト・Storybook・設計・データ構造・デザインと Figma・CI・開発するときの注意・Claude Code の使い方 |
| `docs/data-model.md` | 作る（生成物） | ER 図・型ごとの項目の表・enum の値と表示名の対応表。`pnpm docs:schema` で作り、手で編集しない |
| `docs/requirements.md` | 変える | 5・6 章の頭に、要件定義のときの草案であり、今の正は `docs/data-model.md`（と `schema.graphql`）だと書く |
| `docs/design.md` | 変える | 「条件をクリア」は案 A に決まったので、一覧の絞り込みのメモを「絞り込みだけを解除し、並び替えと表示件数は残す」に直す |
| `server/graphql/schema.graphql` | 変える | 型・項目・引数・enum の値の説明（`"""`）。`docs/data-model.md` の元になる |
| `docs/plans/2026-12-04-phase9-readme.md`（このプラン） | 変える | 自己レビュー（全体の完了条件の結果の表を含む）と NEXT_ACTION |

触らない文書: `docs/plans/2026-12-03-overall-plan.md`（管理セッションが書き込む）、`CLAUDE.md`、ほかの Phase のプラン。

## 完了条件

### データ構造の文書

- [x] `schema.graphql` のすべての型・項目・引数・enum の値に説明がある（生成スクリプトが、説明の無いものがあると失敗する）
- [x] `pnpm docs:schema` で `docs/data-model.md` が生成される。中身は ER 図（Mermaid の `erDiagram`）、型ごとの項目の表、enum の値と表示名の対応表
- [x] enum の表示名は `shared/utils/options.ts` から読む。スキーマと `options.ts` で値が食い違うと、生成スクリプトが失敗する
- [x] `docs/data-model.md` の先頭に「生成物なので手で編集しない。直すときは `schema.graphql` か `options.ts` を変えて `pnpm docs:schema`」と書いてある
- [x] 実行のための新しいパッケージを入れていない（`graphql` は既存の依存。TypeScript は Node 24 の型の除去で直接走らせる）。型チェックのために `@types/node` だけを足す（下の「入れるパッケージ」）
- [x] 生成スクリプトが型チェック（`pnpm typecheck`）と lint の対象に入っている
- [x] 生成のロジック（説明の抜け・表示名の食い違いで失敗する、ER 図の関連）に Vitest のテストがある
- [x] `pnpm codegen` を走らせ、説明が入った生成物をこの変更に含める
- [x] `.github/workflows/ci.yml` の Check のジョブに、`docs/data-model.md` が最新かを確かめるステップがある（codegen の確認と同じ形: 生成 → `git status --porcelain -- docs/data-model.md`）
- [x] `docs/requirements.md` の 5・6 章の頭に、要件定義のときの草案であり、今の正は `docs/data-model.md`（と `schema.graphql`）だと書いてある

### README と docs/development.md

- [x] README は、pull した人が開発環境を立ち上げるのに要ること（何のサンプルか、必要なもの、動かし方、データが起動し直すと戻ること、コマンド、Playwright の用意、CI と同じ確認の順、文書へのリンク）だけにしている
- [x] README から外した中身を `docs/development.md` に移し、失った情報が無い。README と `docs/development.md` の間、ほかの文書からのリンクが切れていない
- [x] 見直しで見つけた誤りを直した: unit のテストの対象の説明（ページや Nuxt の機能を使う composable も「自動インポートに頼らない」と読める）、「ログイン中のスタッフ」（認証は無く架空の1名に固定）、コマンドの表に無い `build`・`preview`・`lint:fix`、Figma MCP の節の書き出しが作業の記録に読める
- [x] 全体プランの Phase 9 の行の項目が README か `docs/development.md` にある: やったこと・つまずいたこと・状態の持ち方・戻るボタンの動き・Claude Code の使い方
- [x] 全体の完了条件にある README の項目が README か `docs/development.md` にある: Figma MCP から部品を1つ作ったやり方と手直しした点、「Claude Code の使い方」の節、状態の持ち方（Pinia を入れない理由）、URL を状態の置き場にした理由と戻るボタンの動き
- [x] Phase 9 宛ての申し送りがすべて入っている
  - [x] `pnpm test`、Playwright のブラウザの用意（`pnpm exec playwright install chromium`）、出ても害の無い警告（`react` を `optimizeDeps.include` で解けない）とその理由
  - [x] Storybook の起動、Design パネルを見るには Figma へのログインが要ること、開発中に新しいストーリーを足したら起動し直すこと
  - [x] CI で走るもの（Check と Audit の2つのジョブ）、ローカルで同じことを確かめる順（`pnpm codegen` → `pnpm typecheck` → `pnpm lint` → `pnpm test` → `pnpm build-storybook`）、`pnpm-workspace.yaml` の `tar` の override の理由と外す目安
  - [x] `docs/data-model.md` の生成と CI の確認（上の「データ構造の文書」で満たす）
  - [x] 「条件をクリア」の動きの決定（下の「条件をクリア」で満たす）
  - [x] ユーザーの指示: 実装プランの置き場所の一文（通常は `docs/local/plans/` に置いて git に含めないが、このプロジェクトでは Claude Code の使い方の例として `docs/plans/` に残している）
- [x] README と `docs/development.md` に作業の報告（日付・Phase 名・「〜した」の記録）を混ぜず、`docs/plans/` のプランへのリンクを貼っていない。つまずいたことは、注意と回避策の形で書く
- [x] 特定の企業の名前を使っていない
- [x] README と `docs/development.md` に書いたコマンドを、手元で実際に走らせて確かめた

### 条件をクリア

- [x] どちらに揃えるかをユーザーが決め、コードか `design.md` のどちらかを直して、両者が一致している
- [x] コードを変える場合は、ストーリー・テストも合わせて直し、dev サーバーで動きを確かめた（案 A でコードは変えていない。dev サーバーで今の動きが決めた内容どおりであることを確かめた）

### 確認と記録

- [x] `pnpm codegen` と `pnpm docs:schema` を走らせても差分が出ない
- [x] `pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build-storybook` が通る
- [x] 全体プランの完了条件を1つずつ確かめ、結果（満たしたか・根拠）を自己レビューに表で書いた。全体プランは触らず、ステージもしない
- [x] 自己レビューと NEXT_ACTION を書き、コミットの対象とメッセージ案を出して止まる（コミット・push はしない）

## 背景

- 全体プランの Phase 9 の行: README（やったこと・つまずいたこと・状態の持ち方・戻るボタンの動き・Claude Code の使い方）。データ構造の文書（説明・`pnpm docs:schema`・`requirements.md` の 5・6 章の注記）。全体の自己レビュー
- Phase 9 宛ての申し送りは7行（Phase 7・Phase 6・Phase 4・Phase 8 が2行・ユーザーの指示）。上の完了条件に1つずつ割り当てた
- `docs/` と README はチームや先方が読む文書なので、いま正しい内容と、まだ決めていないことだけを書く。作業の記録はこのプランに置く
- 今のスキーマは、enum と一部の項目にだけ説明がある。`Staff`・`Response`・`Inquiry` の多くの項目、enum の値には無い

## 設計

### 生成の仕組み

| 項目 | 判断 | 理由 |
|---|---|---|
| 走らせ方 | `"docs:schema": "node scripts/data-model/generate.ts"` | Node 24 は TypeScript の型を除いてそのまま走らせられる（`options.ts` も型を除くだけで動く書き方）。`tsx` などの新しいパッケージが要らない |
| スキーマの読み方 | `graphql` の `buildSchema` で `schema.graphql` を読み、型・項目・引数・enum の値の説明を取る | 既存の依存。説明の文字列の扱い（`"""` の字下げ）を自前で解かずに済む |
| ファイルの分け方 | `scripts/data-model/render.ts`（スキーマと表示名を受けて Markdown の文字列を返す純粋な関数。説明の抜けと表示名の食い違いを集めて投げる）と `scripts/data-model/generate.ts`（ファイルを読み書きする入口） | 生成のロジックを Vitest で確かめられるようにするため |
| 表示名の読み方 | `generate.ts` が `shared/utils/options.ts` を import し、enum の名前と `*_LABELS` の対応表を渡す（`InquiryStatus` → `INQUIRY_STATUS_LABELS` など） | 表示名の正は `options.ts`。スキーマに表示名を二重に書かない。対応表に無い enum がスキーマに足されたら失敗させ、足し忘れに気づけるようにする |
| 説明の抜け | 型・項目・引数・enum の値に説明が無いと、一覧を出して失敗する | 「説明を書く」を CI で守らせるため |
| ER 図に出す型 | `id` を持つオブジェクトの型と、そこから項目でたどれるオブジェクトの型（`Inquiry`・`Response`・`Staff`・`Customer`・`FieldChange`）。一覧や mutation の結果の型（`InquiryPage`・`AddResponsePayload`・`FieldError`）は表にだけ出す | データの形を表す図にし、API の入れ物を混ぜないため。規則で決めるので、型を足しても図が追従する |
| ER 図の関連 | 親の項目の型から決める。項目がリスト → `||--o{`、`id` を持つ型への単数の項目 → `}o--||`（null を許すなら `}o--o|`）、`id` を持たない型への単数の項目 → `||--||`（null を許すなら `||--o|`）。関連の名前は項目名 | `Staff` のように多くの親から参照されるものと、`Customer` のように親に埋め込まれたものを見分けるため |
| ER 図の属性 | スカラーと enum の項目だけを属性に書き、`id` に `PK` を付ける。説明は図に入れず表に書く | 図を読める大きさに保つため |
| 項目の表 | 型ごとに「項目・型（`String!`・`[Response!]!` の表記のまま）・説明」。並びは図に出す型 → 一覧と結果の型 → 入力の型 → 操作（Query・Mutation の項目と引数） | スキーマの表記のまま書くと、null を許すかが読み取れる |
| enum の表 | enum ごとに「値・表示名・説明」 | 画面の言葉と API の値の対応を1か所で引けるようにする |
| 書き出しの安定 | 並びはスキーマに書いた順。末尾の改行を1つにする | CI で差分を見るので、同じ入力から毎回同じ出力にする |
| 型チェック | `scripts/tsconfig.json`（`.nuxt/tsconfig.node.json` を継ぎ、`scripts/**/*.ts` を含める）を作り、ルートの `tsconfig.json` の references に足す | 今の構成では `scripts/` がどの tsconfig にも入らず、型チェックから漏れる |
| テスト | `test/unit/scripts/dataModel.test.ts`。小さな SDL を渡し、説明の抜け・表示名の食い違い・ER 図の関連の記号を確かめる | 生成物の中身は CI の差分の確認で見るので、テストは規則の部分だけ |

### 入れるパッケージ

| パッケージ | 版 | ライセンス | 用途 |
|---|---|---|---|
| `@types/node` | `^24.19.4`（開発用の依存） | MIT | `scripts/` の型チェックで `node:fs`・`node:url`・`node:process` の型を引く。`scripts/tsconfig.json` だけで `types: ["node"]` にする。型の定義だけで、実行時やアプリのバンドルには入らない。版は CI と手元の Node 24 に合わせる |

経緯: 実装を始めてから、`.nuxt/tsconfig.node.json` が `types: []` で、`@types/node` は依存の依存（26 系）にしか無く `scripts/` から見えないと分かった。入口（`generate.ts`）だけを型チェックから外す案と比べ、ユーザーが `@types/node` を入れる案を選んだ（2026-12-04）。

### スキーマの説明の書き方

- 型の説明は「何を表すか」を1文で。enum の型の説明から、括弧で並べた表示名（「未対応・対応中…」）を外す。表示名は `options.ts` から表に出るので、二重に持たない
- enum の値の説明は、その値の意味（いつその状態になるか）を書く。表示名の言い換えにはしない
- 項目の説明は、型から読み取れない約束（書式、null のときの意味、並び順、範囲）を書く。既存の説明は残す
- 説明を変えると codegen の生成物（JSDoc のコメント）も変わるので、同じ変更で `pnpm codegen` を走らせる

### README の構成（案）

1. このリポジトリについて（何のサンプルか、画面、使っている技術）
2. 動かし方（必要なもの: Node 24・pnpm、`pnpm install`、`pnpm dev`、GraphiQL）
3. コマンドの一覧（`dev`・`codegen`・`docs:schema`・`typecheck`・`lint`・`test`・`test:unit`・`test:storybook`・`storybook`・`build-storybook`）
4. テスト（unit と storybook の2つ、Playwright の Chromium の用意、出ても害の無い警告）
5. Storybook（起動、サイドバーの3層、Design パネルと Figma のログイン、新しいストーリーを足したら起動し直す）
6. 設計
   - 状態の持ち方（表。Pinia を入れない理由。GraphQL のクライアントのキャッシュを持たない理由）
   - URL を一覧の条件の置き場にした理由、戻るボタンの動き、詳細から一覧へ戻る動き、「条件をクリア」の動き
   - GraphQL（スキーマを正にした型の生成、入力チェックのエラーを `fieldErrors` で返す、画面とサーバーで同じ入力チェック）
   - コンポーネントの3層
7. データ構造（`docs/data-model.md` へのリンクと、生成の流れ）
8. デザインと Figma（`docs/design.md` へのリンク、Figma MCP から部品を作ったやり方と手直しした点）
9. CI（Check と Audit、ローカルで同じことを確かめる順、`tar` の override の理由と外す目安）
10. つまずきやすい点（注意と回避策の形）: `graphql` 17 の開発版と通常版、Storybook 11 を Nuxt の連携モジュールなしで動かす（`@vitejs/plugin-vue` と別名）、ネイティブの `dialog` の `close` のイベントが遅れて届く、Figma の Variables の小数、チェックボックスの `label` を押したときのフォーカスの移動 など
11. Claude Code の使い方（`CLAUDE.md`、プランから始める進め方、プランの置き場所の一文、管理セッションと Phase ごとのセッション、Figma MCP、スキルやフックはまだ無いこと）
12. 文書の一覧（`docs/requirements.md`・`docs/design.md`・`docs/data-model.md`。`docs/plans/` はリンクせず、置き場所の説明だけ）

### README と docs/development.md の分け方

上の12節で書いたあと、ユーザーの指摘で分けた（2026-12-04）。README は pull した人が最初に読むもので、開発環境を立ち上げるのに要ることだけで足りる。外す中身はほかの文書に無い情報（Pinia を入れない理由、つまずきやすい点、`tar` を外す目安など）なので、消さずに `docs/development.md` に移す。

| 置き場所 | 中身 |
|---|---|
| `README.md` | 何のサンプルか（2行）、必要なもの、動かし方（GraphiQL、データが起動し直すと戻ること）、コマンド、テストの前の Playwright の用意、CI と同じ確認の順、文書へのリンク |
| `docs/development.md` | 画面と技術、テスト（2つのプロジェクト、害の無い警告）、Storybook、設計（状態の持ち方・URL・戻るボタン・GraphQL・3層）、データ構造、デザインと Figma（Figma MCP）、CI（2つのジョブ、`tar` の override）、開発するときの注意、Claude Code の使い方（プランの置き場所の一文を含む） |

一般的な README の項目と照らした結果:

| 項目 | 扱い |
|---|---|
| 名前と何のものか | README の冒頭2行 |
| 必要なもの・インストール・起動 | README |
| 環境変数・設定 | 要らないことを README に1行で書く |
| コマンド | README。`package.json` の scripts をすべて載せる（`build`・`preview`・`lint:fix` を含む） |
| テスト | README は準備（Playwright の Chromium）だけ。中身は `docs/development.md` |
| ディレクトリ構成 | README に短い木 |
| 開発の決まりごと（コントリビュート） | README から `CLAUDE.md` と `docs/development.md` へリンク |
| 文書へのリンク | README の表 |
| トラブルシューティング | `docs/development.md` の「開発するときの注意」（3項目） |
| CI のバッジ | 入れない。リポジトリが非公開だと、見る人によって画像が出ないため |
| スクリーンショット | 入れない。画面の見た目は `docs/design.md` と Figma にある |
| ライセンス | 書かない（2026-12-04、ユーザーの判断） |

この分け方は、全体の完了条件と申し送りの「README に書く」を「README か `docs/development.md` に書く」と読み替えることになる。管理セッションへの報告に書く。

### 条件をクリア（ユーザーに決めてもらう）

| 案 | 中身 | 理由 |
|---|---|---|
| A（推奨）. 今のコードのまま、`design.md` を直す | 絞り込み（対応状況・種別・担当者・キーワード）だけを解除し、並び替えと表示件数は残す。1ページ目に戻る | ボタンは絞り込みの欄の並びにあり、「条件」は絞り込みの条件と読める。並び替えと表示件数は見方の好みで、0件の原因にならない。0件の表示の「条件をクリア」を押したときに、選んだ並びと件数が戻されると手間が増える |
| B. `design.md` のとおり既定の一覧へ | `/inquiries`（すべて既定）へ移る | 「最初の状態に戻す」1つの操作として分かりやすい。コード（`useInquiryListQuery` の `clear`）の変更は1行で済む |

どちらでも、履歴に積む（戻るでクリアの前の条件に戻れる）のは変えない。

**決定（2026-12-04、ユーザー）: 案 A**。コードは変えず、`design.md` を直す。README の「戻るボタンの動き」の節にもこの動きを書く。

## 手順

1. `schema.graphql` に説明を書く
2. `scripts/data-model/`（`render.ts`・`generate.ts`）、`scripts/tsconfig.json`、`package.json` の `docs:schema`、ルートの `tsconfig.json` の references
3. `pnpm docs:schema` で `docs/data-model.md` を作り、中身を読んで確かめる。`pnpm codegen`
4. テスト（`test/unit/scripts/dataModel.test.ts`）
5. `ci.yml` に確認のステップを足す。`requirements.md` の 5・6 章に注記を足す
6. 「条件をクリア」をユーザーの決めたほうに揃える
7. README を書く
8. 確認（下の「検証」）。README のコマンドを手元で走らせる
9. 全体の完了条件を確かめる。自己レビューと NEXT_ACTION を書く

## 検証

- `pnpm docs:schema` を2回走らせて差分が出ない。`pnpm codegen` のあとに差分が出ない
- スキーマの説明を1つ消す → `pnpm docs:schema` が失敗し、抜けた場所が出る（確かめたら戻す）
- スキーマの説明を1つ変えて `pnpm docs:schema` を走らせず、CI と同じコマンド（生成 → `git status --porcelain -- docs/data-model.md`）を走らせる → 差分ありで失敗する（確かめたら戻す）
- `docs/data-model.md` の ER 図が描けること。push はユーザーが行うので GitHub の表示では見られない。手元のアプリ内ブラウザで、mermaid を CDN から読む使い捨ての HTML（リポジトリの外の作業用フォルダ）に図を入れて描き、エラーが出ないことを確かめる
- `pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build-storybook`
- README のコマンド: `pnpm install`、`pnpm dev`（一覧が開く・GraphiQL が開く）、`pnpm codegen`、`pnpm docs:schema`、`pnpm test:unit`、`pnpm test:storybook`、`pnpm storybook`（起動する）、`pnpm build-storybook`、`pnpm exec playwright install chromium`（入っていれば何もしないことを確かめる）
- 「条件をクリア」: dev サーバーで絞り込み・並び替え・件数を変えて押し、決めた動きになる。戻るでクリアの前に戻る
- README・`data-model.md`・`requirements.md` に、特定の企業の名前・作業の記録・プランへのリンクが無い（`grep` で Phase・日付を探す）

## 自己レビュー

### 完了条件ごとの根拠

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| スキーマの説明 | [x] | 型・項目・引数・enum の値すべてに `"""` を書いた。enum の型の説明から括弧の表示名を外し、表示名は `options.ts` から出す形にした。説明を1つ消すと `pnpm docs:schema` が「説明がありません: Inquiry.subject」で終了コード 1（確かめたあと戻した） |
| `pnpm docs:schema` と中身 | [x] | `scripts/data-model/render.ts`（純粋な関数）と `generate.ts`（入口）。`docs/data-model.md` に ER 図（Inquiry・Response・Staff・Customer・FieldChange）、データの型・一覧と結果の型・入力の型の表、操作（Query・Mutation の引数と既定値）、enum 5つの値・表示名・説明 |
| ER 図が描けること | [x] | mermaid 11.4.1 を CDN から読む使い捨ての HTML（作業用フォルダ、`127.0.0.1` で配信）を Playwright のブラウザで開き、`mermaid.run` がエラーなく SVG を1つ描いた。関連の記号（`||--o{`・`}o--o|`・`}o--||`・`||--||`）も絵で確かめた |
| 表示名の食い違い | [x] | テストで、値の抜け・余分な値・対応表に無い enum・スキーマに無い enum の4つで失敗することを確かめた |
| 先頭の注記 | [x] | `data-model.md` の1段落目 |
| パッケージ | [x] | 実行用は足していない。型チェックのために `@types/node` 24.19.4（MIT、開発用の依存）を、ユーザーの承認のあと足した。ロックファイルの版の比較で、増えたのは `@types/node@24.19.4` と `undici-types@7.24.6` だけ（ほかの差分は依存の解決の印が `@types/node@26.6.11` から 24 に変わった分） |
| 型チェックと lint の対象 | [x] | `scripts/tsconfig.json` をルートの references に足した。`@types/node` を足す前は `node:fs` の型が無いと `pnpm typecheck` が落ちていたので、対象に入っていることが分かる。`pnpm lint` は `scripts/` も見る（除外していない） |
| テスト | [x] | `test/unit/scripts/dataModel.test.ts` 7件 |
| codegen | [x] | `app/graphql/generated/graphql.ts` と `server/graphql/generated/resolvers-types.ts` に説明のコメントが入った |
| CI のステップ | [x] | codegen の確認の直後に「Check docs/data-model.md is up to date」。ジョブ名は変えていない（ブランチの保護で必須のチェックに選ぶ名前のため）。手元で、生成物をステージした状態で説明を変えて生成し直すと `git status --porcelain` に `AM` が出て、CI の条件では落ちることを確かめた（確かめたあと戻した） |
| `requirements.md` の注記 | [x] | 5 章と 6 章の頭に引用の形で。6 章は「方式・振る舞い・守ることは今も有効」と範囲を書いた |
| README の絞り込み | [x] | README は 120 行で、必要なもの・動かし方・コマンド・テストの前に・CI と同じ確認・ディレクトリ構成・開発するとき・文書の8節。ほかは `docs/development.md`（232 行）に移した。移す前の README の節（設計・テスト・Storybook・データ構造・デザインと Figma・CI の中身・つまずきやすい点・Claude Code の使い方）は、すべて `docs/development.md` にある |
| リンク | [x] | README と `docs/development.md` の相対リンクと見出しへのリンク（22件）を、ファイルの有無と GitHub の見出しの ID の規則で確かめ、すべて解決した。ほかの文書から README の節を指すものは無い |
| 見直しで見つけた誤り | [x] | unit のテストの対象を「Vue や Nuxt に依存しない関数と `useResponseForm`」に直した。「ログイン中のスタッフ」を「操作しているスタッフ」にし、架空の1名に固定していることを書いた。コマンドの表に `build`・`preview`・`lint:fix` を足した。Figma MCP の節を「部品を作る流れ。BaseBadge を例にする」の形にした |
| README の項目 | [x] | 「つまずいたこと」は `docs/development.md` の「開発するときの注意」（注意と回避策の形）。「やったこと」（画面と技術の一覧）は、ユーザーの方針で文書から外した（要件定義・`package.json`・`CLAUDE.md` で分かるため） |
| 申し送り | [x] | Phase 7（テスト・Playwright・警告）、Phase 6（Storybook）、Phase 8（CI・ローカルの順・`tar`）、ユーザーの指示（プランの置き場所）を README か `docs/development.md` に（Playwright の用意は README、CI と同じ確認の順は `ci.yml` の Check のジョブを正として README から指す、警告と Storybook の起動し直しと Audit は `docs/development.md` の「開発するときの注意」）。`tar` の override の理由と外す目安は `pnpm-workspace.yaml` のコメントに置いた。CI のジョブの中身は `ci.yml` で分かるので文書には書かない。Phase 4（条件をクリア）と Phase 8（data-model の CI）は上の行 |
| 作業の報告とリンク | [x] | `grep -nE "Phase\|202[0-9]-[0-9]{2}\|\]\(docs/plans"` で README・`docs/development.md`・`data-model.md` に0件。`docs/plans/` は「プランの置き場所」の文で場所を書いただけでリンクしていない |
| 企業の名前 | [x] | 製品やツールの名前（Nuxt・Figma・GitHub Actions・Claude Code など）だけ。`@vercel/nft` は `tar` の override の理由を説明するパッケージ名として残した |
| README のコマンド | [x] | `pnpm install`、`pnpm dev`（`/` から `/inquiries` へ移り、GraphiQL の `<title>` が「Yoga GraphiQL」、POST でスタッフが返る、コンソールのエラー無し）、`pnpm codegen`、`pnpm docs:schema`、`pnpm typecheck`、`pnpm lint`、`pnpm test`（28 ファイル・208 件）、`pnpm test:unit`（131 件）、`pnpm test:storybook`（77 件）、`pnpm storybook`（起動し、サイドバーが3区分）、`pnpm build-storybook`、`pnpm exec playwright install chromium`（入っていて終了コード 0）。README を分けたあと、表に足した `pnpm build`（終了コード 0）と `pnpm preview`（`/inquiries` が 200、POST でスタッフが返り、GraphiQL は出ない）も確かめた |
| 条件をクリア | [x] | ユーザーが案 A を選んだ。`design.md` の一覧の表を直した。dev サーバーで `?status=new&category=bug&q=ログイン&sort=priority_desc`（0件）の「条件をクリア」→ `?sort=priority_desc`（100件、並び替えは残る）→ 戻るで元の条件 |
| 差分が出ない | [x] | codegen と `docs:schema` を2回ずつ走らせ、生成物のハッシュが同じ |
| typecheck・lint・test・build-storybook | [x] | すべて終了コード 0 |

### 全体プランの完了条件の結果

「このセッション」は今回このセッションで確かめたもの。「記録」は前の Phase のプランの自己レビューに頼ったもので、このセッションでは見直していない。

| 全体の完了条件 | 結果 | 根拠 |
|---|---|---|
| 一覧の URL 連動・リロードと戻る（FR-L01〜L11） | [x] | 記録: Phase 4 の自己レビュー（戻る3回、不正なクエリ、範囲外のページ、0件・読み込み中・エラー）。このセッション: 「条件をクリア」と戻るを dev サーバーで確かめた |
| 詳細の入力・保存・必須エラー・元の一覧へ（FR-D01〜D09） | [x] | 記録: Phase 5 の自己レビュー（空で保存、4.4 の各ルール、2ページ目・絞り込みありの一覧への戻り、保存の知らせ） |
| 4つの幅で Figma どおり・375 の絞り込みのフォーカス（FR-R01〜R07） | [x] | 記録: Phase 4・5 の自己レビュー（各幅の配置と Figma のノードとの比較、375 の絞り込みの画面のキーボード操作）。このセッションでは幅を変えて見ていない |
| 入力チェックが画面とサーバーで同じ・`fieldErrors` が欄に出る | [x] | このセッション: `validateResponseInput` を `server/utils/inquiryStore.ts` と `app/composables/useResponseForm.ts` の両方が import していることを grep で確かめた。記録: Phase 5（サーバーの `fieldErrors` を欄に出すことは `fetch` の差し替えで確かめた） |
| スキーマがあり、型を codegen で生成 | [x] | このセッション: `server/graphql/schema.graphql`、`pnpm codegen` が通り差分なし、`pnpm typecheck` が通る。記録: Phase 4・5 の `any`・`as` の grep が0件 |
| CI で生成した型が最新か確かめる | [x] | `ci.yml` の「Check generated GraphQL code is up to date」。`main` の CI が成功（`gh run list` の最新は Phase 8 のコミットの実行で success） |
| （削れる）`data-model.md` の生成・3つの中身・CI で確かめる | [x] | このセッションで作った。CI のステップは GitHub 上ではまだ走っていない（push の前） |
| 全コンポーネントのストーリーと Docs | [x] | 記録: Phase 6（Docs 20、ストーリー 77）。このセッション: `pnpm test:storybook` が 20 ファイル・77 件通った |
| サイドバーの3区分 | [x] | このセッション: `pnpm storybook` のサイドバーが「トークン / 基本部品 / 組み合わせ」 |
| `play` 3本以上が Vitest で通る | [x] | このセッション: `pnpm test:storybook` が通った。`play` は Pagination・MultiSelect・Dialog・FilterBar・ResponseForm・Table の6本（記録: Phase 6・7） |
| Vitest のロジックのテスト | [x] | このセッション: `pnpm test:unit` 131 件（クエリの読み書き・入力チェック・日付の整形を含む） |
| a11y で重大な違反がない | [x] | このセッション: `a11y.test: 'error'` の設定で `pnpm test:storybook` が通った（違反があると落ちる） |
| Figma のトークン・3部品・一覧のフレームと、色と文字サイズの一致 | [x] | 記録: Phase 3・Phase 4（MCP で読んだ Variables が `main.css` と同じ値）、Figma の手直し（`color/danger-hover` を足した）、Phase 6（並置で確かめた）。このセッションでは Figma を開いていない |
| Storybook に Figma のフレームが並ぶストーリー | [x] | 記録: Phase 6（Button・TextField・一覧 1280 で Design パネルを確かめた） |
| （削れる）Figma MCP から部品を作り、やり方と手直しを README に | [ ] | やり方は `docs/design.md` の「Figma MCP の使い方」にある。手直しした点の表は、BaseBadge を作ったときの実装の記録なので、ユーザーの方針で文書から外した（記録は Phase 4 のプランにある）。削れる条件なので削った扱い |
| GitHub Actions で型チェック・lint・テストが走り通る | [x] | `main` の CI が success（1分38秒）。今回足したステップを含む実行は、push のあとに確かめる |
| `CLAUDE.md`・`docs/plans/`・README の「Claude Code の使い方」 | [x] | 3つともある。`docs/development.md` を消したあとの今の置き場所: README の「開発するとき」にプランの置き場所の一文、`docs/plans/README.md` にプランの書き方とセッションの分け方（受け入れのときに管理セッションが直した） |
| README の状態の持ち方・URL の理由・戻るボタン | [x] | `docs/development.md` を消したあとの今の置き場所: URL に置く理由と履歴の積み方は `useInquiryListQuery.ts`・`InquiryFilterBar.vue` のコメント、Pinia と GraphQL のクライアントを入れない理由は `CLAUDE.md` の「決めたこと」（受け入れのときに管理セッションが直した）。状態の置き場所の表は `CLAUDE.md`、戻ったときの振る舞いは要件定義の FR-L06〜L09・FR-D05・D06・D09 |
| 秘密情報がコミットされていない | [x] | このセッション: `git ls-files` と全履歴のファイル名に `.env`・`settings.local`・`figma-token` が無い。今回の変更にも秘密情報は無い |
| データはすべてダミー | [x] | このセッション: `seed.ts` のメールは `example.com`・`example.net`・`example.org`、電話は `000-0000-` で始まる。氏名・会社名は作った組み合わせ（記録: Phase 2） |

### 決めたこと・変えたこと

- **「条件をクリア」は案 A**（ユーザーの判断）。コードは変えず、`design.md` を直した
- **`@types/node` を足した**（ユーザーの判断）。プランの承認のときは「新しいパッケージは入れない」としていたが、型チェックで Node の型が見えないと分かった。上の「入れるパッケージ」に経緯を書いた
- **「作る・変える文書」の節を足した**（ユーザーの指示）
- **README を開発環境の立ち上げに絞り、ほかを `docs/development.md` に移した**（ユーザーの指摘）。全体の完了条件と申し送りの「README に書く」を「README か `docs/development.md` に書く」と読み替えた。CI のバッジ・スクリーンショットは入れず、ライセンスは書かない（ユーザーの判断）
- **「つまずきやすい点」を「開発するときの注意」の3項目に絞った**（ユーザーの指摘）。9項目のうち、`graphql` 17 の開発版、`.graphql` のバイト列、`dialog` の `close`、BaseMultiSelect の `mousedown` は各ファイルのコメントに、Storybook を Nuxt の連携モジュールなしで動かすことは同じ文書の Storybook の節に、Figma の Variables の小数と文字色の結び付けは `design.md` の「Figma MCP の使い方」に、すでに書いてあった。作業の記録に読めるうえ二重に持つことになるので消した。残したのは、コードのそばだけでは気づきにくい3つ（`play` の Esc、部品の外からの `hidden`、`play` の幅）
- **`design.md` と `docs/development.md` を、Figma・Storybook・コード・設定ファイルを見れば分かることを書かない形にした**（ユーザーの方針、2026-12-06）。二重に持つと直し忘れて食い違い、保守が大変になるため
  - `design.md` は、デザインを実装するときのルールと Figma とコードの対応だけにした。フレームの URL の表（正は `app/stories/figma.ts`）、トークンの値、Badge の対応表、配置の図、画面幅ごとの並びの表、ストーリーとフレームの対応表を消した
  - `docs/development.md` は、設計の理由、データ構造の文書の更新、開発するときの注意、Claude Code の使い方だけにした。画面と技術の一覧、テストのプロジェクトの表、Storybook のサイドバーの表、GraphQL とコンポーネントの層の決まり（`CLAUDE.md` と重なる）、CI のジョブの表、BaseBadge の手直しの表（実装の記録）を消した
  - `tar` の override を外したあとの確かめ方は、`pnpm-workspace.yaml` のコメントに移した
  - README も同じ方針にした。コマンドの表と CI と同じ確認の順（`package.json` と `ci.yml` で分かる）、版の数字（`package.json` で分かる）、ほかの文書の中身の説明を消した。立ち上げに要ること（Node 24、Playwright の用意、GraphiQL、データが起動し直すと戻ること）、生成物の扱い、ディレクトリ構成は残した
- **`docs/development.md` を消し、中身を置き場所ごとに移した**（ユーザーの方針、2026-12-06）。設計の判断の寄せ集めになっていたため。`CLAUDE.md` には足さない
  - 実装するときのルール → `.claude/rules/`（`graphql-schema.md`: スキーマを変えたら説明・codegen・docs:schema、`stories.md`: `play` の幅と `dialog` の閉じ方、`styling.md`: 部品を画面幅で隠すときは `div` で囲む）
  - 実装のときの判断 → コードのコメント。URL を唯一の置き場所にすること、push と replace、キーワードを「検索」で返すことは、`useInquiryListQuery.ts`・`InquiryFilterBar.vue` のコメントにすでにあった。Storybook を起動し直すことと `react` の警告は `.storybook/main.ts`、Audit が落ちることがあるのは `ci.yml` のコメントに足した
  - 残す仕様 → URL と戻るの振る舞いは要件定義の FR-L06〜L09・FR-D05・D06・D09 にある。キーワードを「検索」か Enter で反映することは `design.md` の「画面ごとの決まり」に足した。Pinia と GraphQL のクライアントを入れない理由は `CLAUDE.md` の「決めたこと」にある
  - 作業の進め方 → README の「開発するとき」にプランの置き場所の一文、`docs/plans/README.md` にプランの書き方とセッションの分け方
- **コードのコメント・テスト名・要件定義から、Phase の番号とプランへの言及を消した**（ユーザーの指摘、2026-12-06）。プランは本来ローカルに置くもので、第三者には Phase が何かが分からないため。`.storybook/preview.ts`、`BaseDialog.stories.ts`、`responseChanges.ts`、`inquiryListQuery.test.ts` のテスト名、`requirements.md` の FR-R07 の5か所
- **CI のジョブ名は変えていない**: 中身は data-model の確認が増えたが、名前は必須のチェックに選ぶときの識別子になるため
- **ER 図に出す型は規則で決める**: ID を持つ型とそこからたどれる型。結果の型（`InquiryPage` など）は表だけに出す
- **Channel の説明**: `PHONE` を「スタッフが手で登録する」と書きかけたが、新規登録の画面がまだ無いので「電話で受けたもの。受けたスタッフが内容を書き起こす」にした

### つまずいたこと

- `scripts/` は、どの tsconfig にも入っていなかった。`.storybook/main.ts` は Storybook の型の経由で Node の型が入るので `node:url` を使えていたが、`scripts/` からは見えなかった
- アプリ内のブラウザは `file:` のページを操作できず、Playwright のブラウザは `file:` を開けなかった。作業用フォルダを `127.0.0.1` で一時的に配信して確かめた（確かめたあと止めた）

### 変えたファイル

- 新規: `README.md`、`docs/data-model.md`（生成物）、`docs/plans/README.md`、`.claude/rules/` の3ファイル、`scripts/data-model/render.ts`・`generate.ts`、`scripts/tsconfig.json`、`test/unit/scripts/dataModel.test.ts`、このプラン
- 変更: `server/graphql/schema.graphql`、`app/graphql/generated/graphql.ts`・`server/graphql/generated/resolvers-types.ts`（codegen）、`.github/workflows/ci.yml`、`docs/requirements.md`、`docs/design.md`、`package.json`、`pnpm-lock.yaml`、`tsconfig.json`

## NEXT_ACTION

### コミット（ユーザーが行う）

`docs/plans/2026-12-03-overall-plan.md` は管理セッションの変更なのでステージしない。中身が2つに分かれるので、2つのコミットにする。1つ目だけでも CI が通る分け方にしている。

1つ目: データ構造の文書の生成

```bash
git add server/graphql/schema.graphql app/graphql/generated server/graphql/generated scripts test/unit/scripts docs/data-model.md package.json pnpm-lock.yaml tsconfig.json .github/workflows/ci.yml
```

```
Phase 9: スキーマからデータ構造の文書を生成する

- schema.graphql の型・項目・引数・enum の値すべてに説明を書く。codegen の生成物にも説明のコメントが入る
- pnpm docs:schema で docs/data-model.md（ER 図、型ごとの項目、操作、enum の値と表示名）を生成する。表示名は shared/utils/options.ts から読み、説明の抜けや表示名の食い違いがあると失敗する
- 生成スクリプトは Node で TypeScript をそのまま走らせる。scripts/ を型チェックの対象に足し、Node の型のために @types/node を開発用の依存に入れる
- CI の Check のジョブで docs/data-model.md が最新かを確かめる。Audit のジョブが依存の新しい脆弱性で落ちうることをコメントに書く

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

2つ目: README と文書の整理

```bash
git add README.md docs/design.md docs/requirements.md docs/plans/README.md docs/plans/2026-12-04-phase9-readme.md .claude/rules .storybook/main.ts .storybook/preview.ts pnpm-workspace.yaml app/stories/figma.ts app/assets/css/main.css app/components/inquiry/InquiryTable.stories.ts app/components/inquiry/InquiryStatusBadge.stories.ts app/components/base/BaseDialog.stories.ts app/components/base/BasePagination.stories.ts app/components/inquiry/InquiryFilterBar.stories.ts app/utils/responseChanges.ts test/unit/app/utils/inquiryListQuery.test.ts
```

```
Phase 9: README を書き、文書をいま正しい仕様だけにする

文書が Figma・Storybook・コード・設定ファイルと同じことを持つと、片方だけ直して食い違うため、
それらを見れば分かることは文書に書かない。

- README: 開発環境の立ち上げに要ることだけを書く（必要なもの、動かし方、生成物の扱い、Playwright の用意、ディレクトリ構成、文書へのリンク）
- design.md: デザインを実装するときのルールと、Figma とコードの対応だけにする。フレームの URL の表（正は app/stories/figma.ts）、トークンの値、配置の図などを消す。「条件をクリア」は、絞り込みだけを解除して並び替えと表示件数を残す今の動きに合わせる
- requirements.md: 5・6 章に、いまの正は docs/data-model.md だと注記する
- 実装するときのルールを .claude/rules/ に置く（スキーマを変えるとき、ストーリーの play、部品を画面幅で隠すとき）。気づきにくい注意は .storybook/main.ts と pnpm-workspace.yaml のコメントに置く
- コメントとテスト名から、外から分からない作業の段階の番号を消し、design.md の消えた節を指していたコメントを直す
- docs/plans/README.md にプランの置き場所と書き方を書き、Phase 9 のプランを足す

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

### push のあとに確かめること

- CI の「Check docs/data-model.md is up to date」が通ること
- GitHub の画面で `docs/data-model.md` の ER 図と README が描けること（手元では mermaid 11.4.1 で確かめただけ）

### 機能の追加への申し送り

- 新規登録（`createInquiry`）や BaseCombobox でスキーマを変えたら、新しい型・項目・引数・enum の値にも説明を書く。説明が無いと `pnpm docs:schema` と CI が落ちる
- enum を足したら、`shared/utils/options.ts` に表示名を足し、`scripts/data-model/generate.ts` の `ENUM_LABELS` にも足す
- 新規登録の画面ができたら、`CLAUDE.md` の「画面」の表と、`Channel` の `PHONE` の説明（電話で受けたものを手で登録する）を見直す

### デプロイへの申し送り

- README の「動かし方」は手元の開発だけ。デプロイしたら、アプリと Storybook の URL、メモリのデータがインスタンスごとに消えることを README に足す
- Storybook を公開すると、Design パネルは見る人の Figma のログインが要る（`app/stories/figma.ts` のコメントと `docs/design.md`）。公開先で見せるなら、そのことを公開ページにも書く
- `nuxt build` を CI で回すかは、デプロイのワークフローと一緒に決める（全体プランの申し送りのまま）

### 確かめていないこと

- GitHub 上での CI の実行（push の前のため）と、GitHub での Markdown・Mermaid の表示
- 4つの画面幅の見た目と Figma のフレームとの一致は、このセッションでは見直していない（前の Phase の記録による）
- Figma のファイルそのもの（このセッションでは開いていない）
- ライセンスは書かないと決めた。リポジトリを公開するときは、改めて決めて `LICENSE` と README に足す
