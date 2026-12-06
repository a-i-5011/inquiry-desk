# 全体の実装プラン

## 概要

[要件定義](../requirements.md) の問い合わせ管理画面を、1日で作る。

- Nuxt4 + TypeScript + Tailwind CSS v4 で、一覧（URL と連動する絞り込み）と詳細・対応入力を作る。PC（1280・1024）、タブレット（768）、スマートフォン（375）の幅で使えるようにする
- API は GraphQL のモック（`server/` 上の graphql-yoga）にし、画面側の型はスキーマから生成する。クライアントのキャッシュは持たず `useAsyncData` で取る
- コンポーネントを3層（トークン → 基本部品 → 組み合わせ）に分け、すべてに Storybook 11 のストーリーを付ける
- デザインを先に Figma で作り（トークン・基本部品・一覧画面）、Figma MCP から部品を1つ作る。Storybook には Figma のフレームを並べる
- `play` 関数のインタラクションテスト、a11y チェックを Storybook に入れる
- Vitest でロジックと `play` を実行し、GitHub Actions で型チェック・lint・テストを回す
- 作業は下の Phase ごとに別のプラン（`docs/plans/`）を立て、終わったら自己レビューを書く

## 完了条件

- [x] 一覧で、ページネーション・絞り込み・並び替えが URL のクエリと連動し、リロードや戻るボタンで条件が残る（FR-L01〜L11）
- [x] 詳細画面で対応を入力・保存でき、必須の抜けにエラーが出る。保存後、開く前の条件の一覧に戻る（FR-D01〜D09）
- [x] 一覧と詳細が 1280・1024・768・375 の幅で Figma のフレームどおりに並び、崩れない。375 の絞り込みの画面でフォーカスが行き来する（FR-R01〜R07）
- [x] 入力チェックが画面とサーバーの両方にあり、同じルールを使っている（4.4）。サーバーの入力チェックのエラーは `addResponse` の `fieldErrors` で返り、画面の欄ごとのエラーに出る
- [x] GraphQL のスキーマが `server/graphql/schema.graphql` にあり、画面側のクエリの型が codegen で生成されている（手書きの型や `any` で受けていない）
- [x] CI で、生成した型がスキーマとクエリに対して最新であることを確かめている
- [x] （削れる）`docs/data-model.md` が `schema.graphql` の説明から生成されていて、ER 図・型ごとの項目の表・enum の値と表示名の対応表がある。CI で最新か確かめている
- [x] 基本部品と組み合わせのコンポーネントすべてに Storybook のストーリーがあり、Docs が表示される
- [x] Storybook のサイドバーが「トークン / 基本部品 / 組み合わせ」に分かれている
- [x] `play` のインタラクションテストが3つ以上あり（Pagination の「次へ」、FilterBar の絞り込み、ResponseForm の必須エラー）、Vitest から実行して通る
- [x] Vitest のテスト（一覧のクエリの読み書き、入力チェック、日付の整形）が通る
- [x] a11y アドオンで重大な違反がない
- [x] Figma にトークン・基本部品（Button・Badge・TextField）・一覧画面のフレームがあり、色と文字サイズがコードのトークンと一致している
- [x] Storybook に Figma のフレームが並んで表示されるストーリーが1つ以上ある
- [ ] （削れる）Figma MCP からコンポーネントを1つ作り、そのやり方と手直しした点が README にある
- [x] GitHub Actions で型チェック・lint・テストが走り、通る
- [x] `CLAUDE.md`、`docs/plans/`、README の「Claude Code の使い方」の節がある
- [x] README に、状態の持ち方（Pinia を入れない理由）、URL を状態の置き場にした理由と戻るボタンの動きが書いてある
- [x] 秘密情報を含むファイルがコミットされていない
- [x] データはすべてダミーで、実在の人・会社・連絡先を使っていない

結果と根拠は末尾の「自己レビュー」にある。

## 背景

- Nuxt3 以降・Storybook の運用・Figma を用いた開発を、一通り載せた見本として作る
- README と `docs/plans/` は、作り方を説明する材料にする
- 題材は一般的な業務画面にして、ほかの Vue/Nuxt のプロジェクトでも使えるようにする
- 表示の幅は当初 1024〜1920 だったが、タブレットとスマートフォンも要件に入れた（2026-12-03、Phase 3 の途中でユーザーが判断）。事業所や外出先ではタブレットで使う場面が多いため。Figma に各幅のフレームがある
- API は当初 REST の3本の予定だったが、GraphQL に変えた（2026-12-03）。スキーマを先に決めて型を生成する進め方と、入力チェックのエラーを結果の型で返す設計を見せるため。その分、時間は30分ほど増える

## 設計の要点

### バージョンと構成の判断

| 項目 | 判断 | 理由 |
|---|---|---|
| Nuxt | 4.7 系、`app/` ディレクトリ構成 | 最新の安定版 |
| Tailwind | v4（`@tailwindcss/vite`）。トークンは `app/assets/css/main.css` の `@theme` | v4 では設定ファイルではなく CSS に置くのが標準。指示書の「Tailwind の設定」はこれに当たる |
| Storybook | 11 系、`@storybook/vue3-vite` | Nuxt 連携の `@storybook-vue/nuxt` は Storybook 10 まで。designs アドオンの最新版は 11 が要る。最新版を優先し、コンポーネントを Nuxt に依存させない設計で補う |
| TypeScript | 5.9 系 | `vue-tsc` が TypeScript の JS API に依存するため、7 系（ネイティブ版）は避ける |
| API | GraphQL。サーバーは `graphql-yoga`（6 系）を Nuxt の `server/api/graphql.ts` に載せる。`graphql` は 16 系か 17 系（yoga の対応範囲で選ぶ） | Nitro（h3）の上でそのまま動き、エンドポイントが1つで済む |
| 型の生成 | GraphQL Code Generator（`@graphql-codegen/cli` 8 系 + `client-preset` 7 系）。生成物はコミットし、CI で最新か確かめる | クエリから `TypedDocumentNode` を作り、変数と結果に型を付ける。生成物をコミットすると、型チェックの前に生成の手順が要らない |
| GraphQL のクライアント | ライブラリを入れず、codegen が作る `TypedDocumentString`（`documentMode: 'string'`）を `$fetch` で送る薄い関数（`gqlFetch`）と `useAsyncData`。Phase 2 で `print()` 案から変えた（画面のバンドルに `graphql` 本体を入れないため） | Apollo や urql の正規化キャッシュを入れると、サーバーのデータを二重に持つことになり、Pinia を入れない理由と食い違う |
| 状態管理 | Pinia なし | 要件定義の「状態の持ち方」のとおり |
| テスト | Vitest 5。`unit`（Node の環境）と `storybook`（`@storybook/addon-vitest`、ブラウザモード・Playwright の Chromium）の2つのプロジェクト。`@nuxt/test-utils` は入れていない（Phase 7 で決めた） | テストするコードは明示の import と純粋な関数だけで書いてあり、Nuxt の環境は要らない。Nuxt の環境は起動が遅く依存も増える。`useRoute` を使う composable やページのテストを書くときに足す |

### URL と状態

- 一覧のクエリは `useInquiryListQuery()` に集める
  - 読み: `route.query` → 検証・正規化 → 型の付いた条件（`page`、`perPage`、`status[]`、`category`、`assignee`、`q`、`sort`）
  - 書き: 条件 → 既定値を除いたクエリ → `router.push`
  - 条件 → GraphQL の変数（`InquiryFilter`、`InquirySort`、`page`、`perPage`）への変換もここに置く。URL は小文字、enum は大文字
  - 変換の部分は Vue に依存しない純粋な関数に分け、Vitest で確かめる
- ページ移動・絞り込み・並び替えは `push` で履歴に積む。戻るボタンで一つ前の条件に戻れる
- キーワードは入力のたびではなく、「検索」ボタンか Enter で反映する（履歴が1文字ごとに積まれないように）
- 詳細を開く前の一覧の条件は `useState('lastInquiryListQuery')` に覚えておき、保存後と「一覧へ戻る」でその条件の一覧に移る。直接開いたときは既定の一覧へ
- サーバーのデータは `useAsyncData` + `gqlFetch` で取り、変数を `watch` の対象にして取り直す
- 対応の保存は `addResponse` の mutation。`fieldErrors` が空なら一覧へ戻り、空でなければフォームの欄ごとのエラーに渡す

### ディレクトリ

```
app/
  assets/css/main.css        トークン（@theme）
  components/base/           基本部品（業務の言葉を知らない）
  components/inquiry/        組み合わせ（業務の言葉を持つ）
  composables/               useInquiryListQuery、useResponseForm、useCurrentStaff
  graphql/                   画面で使うクエリと mutation（*.graphql か gql タグ）
  graphql/generated/         codegen の生成物（コミットする。手で編集しない）
  pages/inquiries/           index.vue、[id].vue、new.vue（new.vue は機能の追加で作る）
  utils/gqlFetch.ts          TypedDocumentNode を受けて $fetch で送る薄い関数
shared/                      選択肢の定義・入力チェック・日付の整形（画面とサーバーで共有）
server/api/graphql.ts        GraphQL のエンドポイント（graphql-yoga）
server/graphql/              schema.graphql とリゾルバ
server/utils/                ダミーデータの生成とメモリ上の保存
codegen.ts                   GraphQL Code Generator の設定
docs/requirements.md         要件定義
docs/data-model.md           データ構造の文書（schema.graphql から生成する。手で編集しない）
docs/plans/                  作業ごとのプラン
```

### コンポーネント

| 層 | コンポーネント | play テスト |
|---|---|---|
| トークン | 色・余白・文字サイズの見本（MDX か Story） | — |
| 基本部品 | BaseButton、BaseTextField、BaseTextarea、BaseSelect、BaseCheckboxGroup、BaseMultiSelect、BaseDatePicker、BaseBadge、BasePagination、BaseEmptyState、BaseLoadingState、BaseDialog（BaseCheckboxGroup・BaseMultiSelect・BaseDialog は Phase 4 で足した） | BasePagination の「次へ」 |
| 組み合わせ | InquiryFilterBar、InquiryTable、InquiryTimeline、InquiryResponseForm、（InquiryStatusBadge、InquiryPriorityBadge） | FilterBar の絞り込み、ResponseForm の必須エラー |

- 組み合わせの部品も、データは props で受け取り、操作は emit で返す。`useAsyncData` や `useRoute` はページだけが使う
- Badge は色と文字の両方で状態を伝える

## 手順

| Phase | 時間 | やること | 成果物 |
|---|---|---|---|
| 0 | — | 準備: 要件定義、全体プラン、`CLAUDE.md`、`.gitignore`（秘密情報の除外を最初のコミットに入れる） | 要件定義と全体プラン |
| 1 | 〜30分 | 雛形: Nuxt4・TS・Tailwind v4・ESLint。トークンを定義。画面の外枠 | 起動する空のアプリ |
| 2 | 〜1.5時間 | `shared/` に選択肢・入力チェック・日付の整形。`server/` にダミーデータ、GraphQL のスキーマ・リゾルバ・エンドポイント。codegen と `gqlFetch` を用意する | GraphiQL か curl でクエリと mutation が返る。生成した型で型チェックが通る |
| 3 | 〜1時間（Phase 2 と並行） | Figma: MCP の対応状況（読み取り・書き込み、必要なプラン）をその日の公式ドキュメントで確かめる。[デザインの文書](../design.md) のワイヤーフレームをもとに、トークン・基本部品・一覧画面のフレームを作る。MCP で書き込めれば Claude が、できなければ開発者が手で作るか Community の UI キットを使う | Figma のファイルとフレームの URL 一覧 |
| 4 | 〜2時間 | 基本部品を作る。Figma MCP からフレームを読み、部品を1つ（BaseBadge か BaseButton）作る。一覧ページと `useInquiryListQuery`、FilterBar・InquiryTable。画面幅ごとの一覧（1024 の折り返し、768 の4列、375 のカードと絞り込みの画面） | URL と連動し、4つの幅で崩れない一覧 |
| 5 | 〜1.5時間 | 詳細ページ、InquiryTimeline、InquiryResponseForm と `useResponseForm`。保存後に元の一覧へ戻す。画面幅ごとの詳細（768 と 375 は1列） | 対応の保存ができ、4つの幅で崩れない詳細 |
| 6 | 〜1.5時間 | Storybook 11 を入れ、全コンポーネントのストーリー、サイドバーの3層、`play` 3本、a11y アドオン、designs アドオンで Phase 3 のフレームを並べる | Storybook が起動しチェックが通る |
| 7 | 〜1時間 | Vitest: ロジックのテストと、Storybook の `play` を Vitest から実行する設定 | `pnpm test` が通る |
| 8 | 〜45分 | GitHub Actions（codegen の生成物と `docs/data-model.md` が最新か・typecheck・lint・test）。GitHub の非公開リポジトリ作成と push は、この時点で可否を確認する | CI が通る |
| 9 | 〜30分＋データ構造の文書に〜45分 | README（やったこと・つまずいたこと・状態の持ち方・戻るボタンの動き・Claude Code の使い方）。データ構造の文書: `schema.graphql` の型・項目・enum の値に説明（`"""`）を書き、`pnpm docs:schema` で `docs/data-model.md`（ER 図・項目の表・enum の値と表示名の対応表。表示名は `shared/utils/options.ts` から読む）を生成する。`requirements.md` の 5・6 章に、要件定義のときの草案で、今の正は `data-model.md` だと書く。全体の自己レビュー | README、`docs/data-model.md` |
| 機能の追加（Phase 9 のあと） | — | 一通りの実装が済んでから、機能の追加として行う。新規登録画面（FR-N01〜N03。対応入力のフォーム部品を使い回す）、担当者の欄を入力で絞れる BaseCombobox（Phase 4 の提案。約1時間）。それぞれ Phase と同じく、プランを書いて別のセッションで行う | 新規登録画面、BaseCombobox |
| デプロイ（任意。余裕があれば） | — | GitHub Actions からのデプロイを試す。アプリは Cloudflare（Nitro の Cloudflare 向けのプリセット。モックの GraphQL ごとサーバーで動かす）、Storybook は GitHub Pages（`build-storybook` の静的なファイル）。プランで確かめること: 公開してよい範囲（データはすべてダミーだが、ページは誰でも見られる）、非公開のリポジトリから Pages を出せるプランか（出せなければ Storybook も Cloudflare に置くか、リポジトリを公開にするかを決める）、Cloudflare の API トークンは GitHub の Secrets に置きコミットしない、モックのデータはメモリに持つので保存した対応はインスタンスごとに消える、`CLAUDE.md` の「入れないもの（バックエンドやインフラ）」の書き換え | アプリと Storybook の URL、デプロイのワークフロー |
| 余裕があれば | — | a11y の手直し、スキル（基本部品＋ストーリー＋テスト）、フック（編集後に型チェックと lint）、E2E 1本 | — |

Phase 1 以降は、始めに `docs/plans/2026-12-03-phaseN-<題名>.md` を書き、終わりにコミットする。

### 進め方（セッションの分け方）

- 全体のプランを立てたセッションを **管理セッション** にする。管理セッションはコードを書かず、次を受け持つ
  - Phase ごとのセッションを立て、指示（目的・範囲・完了条件・参照する文書）を出す
  - 各 Phase のセッションの報告を受け、プランの自己レビューと差分を確かめる
  - このファイルの進捗表と NEXT_ACTION を更新する。Phase をまたぐ判断（削る・順番を変える）をする
- **Phase のセッション** は、その Phase のプラン（`docs/plans/2026-12-03-phaseN-<題名>.md`）を書いて、実装・検証・自己レビューまで行う。全体のプランは書き換えず、気づいたことは報告に書く
- Phase は前の Phase の結果に依存するので、基本は1つずつ順に進める。同じフォルダで作業し、Phase の終わりにコミットしてから次を立てる
- Phase 3（Figma）は Phase 2 と触るものが重ならない（Figma 側の作業と `docs/` の記録だけ）ので、並行して立てる。Figma の接続（ログインや許可）は開発者が行い、アクセストークンはリポジトリに置かない
- 理由: 管理セッションの会話を短く保ち、全体の判断の経緯を1か所で追えるようにするため。Phase ごとの細部は各セッションとそのプランに残す

### 進捗

| Phase | 状態 | セッション | プラン |
|---|---|---|---|
| 0 準備 | 完了 | 管理セッションで実施 | このファイル |
| 1 雛形 | 完了 | phase1-scaffold | [phase1](2026-12-03-phase1-scaffold.md) |
| 2 型・モック API | 完了 | phase2-graphql | [phase2](2026-12-03-phase2-graphql.md) |
| 3 Figma | 完了 | phase3-figma | [phase3](2026-12-03-phase3-figma.md) |
| 4 基本部品・一覧 | 完了 | phase4-list | [phase4](2026-12-03-phase4-list.md) |
| 5 詳細・対応入力 | 完了 | phase5-detail | [phase5](2026-12-03-phase5-detail.md) |
| Figma の手直し（Phase 5 のあと） | 完了 | figma-fixes | 記録は `docs/local/2026-12-03-figma-fixes.md`（Phase 6 で `design.md` に移す） |
| 6 Storybook・Figma 並置 | 完了 | phase6-storybook | [phase6](2026-12-03-phase6-storybook.md) |
| 7 Vitest | 完了 | phase7-vitest | [phase7](2026-12-03-phase7-vitest.md) |
| 8 CI | 完了 | phase8-ci | [phase8](2026-12-04-phase8-ci.md) |
| 9 README・自己レビュー | 完了 | phase9-readme | [phase9](2026-12-04-phase9-readme.md) |
| 機能の追加（新規登録・BaseCombobox） | 未着手 | — | — |
| デプロイ（任意） | 未着手 | — | — |

### 詰まったときに削る順

1. データ構造の文書（`docs/data-model.md` の生成。削るときも、`schema.graphql` に説明を書くところまでは残す）
2. Figma MCP（Phase 3 のフレームは手で作り、Phase 4 の MCP からの部品づくりをやめる。フレームと designs アドオンの並置は残す）
3. スキルとフック
4. `play` を Vitest から実行する仕組み（Storybook 上で手で確かめるだけにする）

Storybook のストーリー、Vitest のロジックのテスト、CI は削らない。

画面幅を要件に入れたことで Phase 4・5 が合わせて1時間ほど延びる。Phase 4 のあとに決めた（ユーザーの判断）: 新規登録画面を Phase 9 までの範囲から外し、一通りの実装が済んだあとの機能の追加として行う。延びた分はこれで吸収する。新規登録は削るのではなく後に回すので、削る順からは外した。

### Phase をまたぐ申し送り

| 出どころ | 内容 | 受け取る Phase |
|---|---|---|
| Phase 3 | `danger` の hover のトークンが無い。Figma では仮に下線で表している。BaseButton を作るときにトークンを足すか決める → 対応済み（コードに `--color-danger-hover: #8f1c13`。Figma への反映は下の Phase 4 の行） | 4 |
| Phase 3 | 1280 の絞り込みの並びのままだと 1024 でキーワード欄が潰れる。ボタンを次の行に折り返す（FR-R02） → 対応済み | 4 |
| Phase 3 | Button の高さ 40px はタッチには小さい。大きさの種類（44px）を足すか決める（FR-R07） → 対応済み（props は足さず、1023 以下で 44px・1024 以上で 40px） | 4 |
| Phase 3 | 375 の詳細はフォームまでのスクロールが長い。並びを変えるか、ページ内リンクを置くかを触って決める → 対応済み（並びは Figma のまま、767px 以下だけ見出しの下に「対応の入力へ移動」のページ内リンク） | 5 |
| Phase 3 | Figma の Variables の数値は 32 ビットの小数（1.6 が 1.600000023841858 になる）。MCP で読んだら丸める → 対応済み（小数第3位で丸めて読む） | 4 |
| Phase 4 | 詳細を開く前の一覧の条件を覚える `useState('lastInquiryListQuery')` はまだ無い。一覧の `onOpen` で `route.fullPath` を覚えてから `navigateTo` する → 対応済み（`useLastInquiryListPath`） | 5 |
| Phase 4 | BaseSelect に `error` が無い。BaseTextarea・BaseDatePicker も無い。BaseTextField と同じ形（`aria-invalid`・`aria-describedby`）で作る → 対応済み（BaseDatePicker はネイティブの date） | 5 |
| Phase 4 | → 対応済み（Phase 6）。部品は `~/…` と `#shared/…` を import している。`.storybook/main.ts` の `viteFinal` で別名を足す。BaseMultiSelect・BaseDialog の開閉とフォーカスは `play` で確かめる。一覧の 0件・読み込み中・エラーは Figma にフレームが無いのでストーリーで見せる | 6 |
| Phase 4 | Figma に `color/danger-hover`（`#8f1c13`）が無く、Button の danger・hover が仮の下線のまま。完了条件「Figma の色がコードと一致」のため Variables に足して置き換える → 対応済み（figma-fixes） | 6 |
| Phase 5 | → 対応済み（Phase 6）。新しい部品（BaseTextarea・BaseDatePicker・InquiryTimeline・InquiryResponseForm）と、足した props（フォームの部品の `id`・`isRequired`、BaseSelect の `error`、BaseEmptyState の `titleTag`）のストーリー。InquiryResponseForm の `play`（必須エラー: 要約の件数・最初のエラーの欄へのフォーカス・`aria-invalid`）と、`serverErrors`・`formError`・`isSaving` のストーリー。日付が絡むストーリーは今日に依存する | 6 |
| Phase 5 | Figma をコードに揃える（ユーザーの判断）: 375 の詳細のフレームに「対応の入力へ移動」のリンクを足す。入力エラーのフレームは、エラーのときも補足を残してその下にエラーを出す形に直す → リンクと入力エラーは対応済み（figma-fixes）。Select・Textarea・DatePicker などが Figma に無い件は、Figma に足さず `design.md` の「8. Storybook との対応」に扱いを書いた（Phase 6）。並置のストーリーで要るものだけ足し、残りは `design.md` に書く | 6 |
| Figma の手直し | → 記録の移し替えと TextField の `error` の確認は対応済み（Phase 6）。`docs/local/2026-12-03-figma-fixes.md` の記録を整理して `docs/design.md` に移す。TextField の部品に `error` のプロパティを足したので、並置のストーリーで見る。新しい変数 `color/danger-hover` の並びはユーザーが Figma の画面で `color/danger` の隣へ動かす | 6 |
| Figma の手直し | → 対応済み（Phase 7）。`shared/utils/responseValidation.ts` の `isAssigneeRequired`・`isNextActionDateRequired` のテスト（画面の必須の印と入力チェックの条件） | 7 |
| Phase 5 | → 対応済み（Phase 7）。`app/utils/responseChanges.ts` の `formatFieldChange` と `useResponseForm`（エラーの順 `RESPONSE_FORM_FIELD_ORDER`、欄を変えるとエラーが消える、完了で日付が空になる、`setServerErrors`）のテスト | 7 |
| Phase 6 | → 対応済み（Phase 7）。`npx storybook add @storybook/addon-vitest` で `play` を Vitest から走らせる。a11y も Vitest で走らせ、手で回した一括チェックを置き換える（`preview.ts` の `a11y.test` は今 `todo`）。Pagination の「次へ」と FilterBar の絞り込みの `play` は描く幅が 1280 より狭いと落ちる（管理セッションの確認で、狭いプレビューでは Fail、広げると Pass）。Vitest のブラウザでも viewport の指定どおりの幅で描かれるか確かめる。`themeTokens.ts` の `parseThemeTokens` と `app/stories/dates.ts` もテストの候補 | 7 |
| Phase 6 | → 対応済み（Phase 7）。原因は待ち方ではなく部品にあった（close のイベントが遅れて届き、その前に開く操作をすると開けない・開き直したものを閉じる）。BaseDialog を `open` 属性の変化（MutationObserver）で閉じたことを知る形に直し、`play` を20回続けて通した。BaseDialog の `play`（開いて閉じる）は、管理セッションのプレビュー（表に出ていないブラウザ）では「閉じたあともう一度開く」手順が Fail だった。手で開く → 閉じる（Esc・`dialog.close()`）→ もう一度開く、はどれも正しく動いた。Phase 6 の環境では Pass。表に出ていないページで待ち時間が延びたためと見ている。Vitest のブラウザで安定して通るか確かめ、落ちるなら待ち方を直す | 7 |
| Phase 6 | → 対応済み（Phase 8）。CI で `pnpm build-storybook` も回す（約5秒） | 8 |
| Phase 7 | → 対応済み（Phase 8）。CI の手順: `pnpm install --frozen-lockfile` → `pnpm exec playwright install --with-deps chromium` → `pnpm test`。ブラウザは `~/.cache/ms-playwright` に入るので `playwright` の版（1.65.2）をキーにキャッシュする。a11y の違反でも落ちる（`a11y.test: 'error'`）。Linux（GitHub Actions）でも 201 件が通った | 8 |
| Phase 7 | → 対応済み（Phase 9）。README に、`pnpm test`・Playwright のブラウザの用意（`pnpm exec playwright install chromium`）、出ても害の無い警告（`react` を `optimizeDeps.include` で解けない）の理由を書く | 9 |
| Phase 6 | → 対応済み（Phase 9）。README に、Storybook の起動、Design パネルを見るには Figma へのログインが要ること、開発中に新しいストーリーを足したら起動し直すことを書く | 9 |
| Phase 4 | → 対応済み（Phase 7）。`app/utils/inquiryListQuery.ts` の変換は Vue に依存しないのでそのままテストする。不正な値の例は Phase 4 のプランの自己レビューにある | 7 |
| Phase 4 | → 対応済み（Phase 9）。「条件をクリア」は並び替えと表示件数を残す（`design.md` は「既定の一覧へ」）。この動きでよいか、どちらかに揃える | 9 |
| Phase 8 | → 対応済み（Phase 9）。`docs/data-model.md` の生成を作ったら、`ci.yml` の codegen の確認と同じ形（生成 → `git status --porcelain -- docs/data-model.md`）のステップを Check のジョブに足す | 9 |
| Phase 8 | → 対応済み（Phase 9）。README に、CI で走るもの（`ci.yml` の Check と Audit の2つのジョブ）、ローカルで同じことを確かめる順（`pnpm codegen` → `pnpm typecheck` → `pnpm lint` → `pnpm test` → `pnpm build-storybook`）、`pnpm-workspace.yaml` の `tar` の override の理由と外す目安を書く | 9 |
| ユーザーの指示 | → 対応済み（Phase 9）。README に、実装プランの置き場所について一文を入れる。趣旨: 通常のプロジェクトでは実装プランを `docs/local/plans/` に置いて git には含めないが、このプロジェクトでは Claude Code の使い方の例として `docs/plans/` に残している | 9 |
| Phase 9 のあと | Storybook のビルドは、GitHub Actions の既定の Node のメモリ（約 2.2GB）では docgen のワーカーが足りずに落ちる。`ci.yml` の Build Storybook のステップで `NODE_OPTIONS: --max-old-space-size=4096` にしている。Storybook をデプロイするワークフローでも同じ指定が要る | デプロイ |
| Phase 8 | `nuxt build` を CI で回すか決める（Phase 8 では入れていない。override のあとも手元では通る）。デプロイのワークフローと一緒に決める | デプロイ |


## 検証

- 画面幅: 1280・1024・768・375 で一覧と詳細を開き、Figma のフレームと見比べる。375 の絞り込みの画面をキーボードで開閉し、フォーカスの行き来を確かめる
- 一覧: 条件を変える → リロード → 同じ条件。条件を3回変える → 戻る3回で順に戻る。不正なクエリ（`?page=-1&status=foo`）で既定値に直る
- 詳細: 2ページ目・絞り込みありの一覧から開く → 対応内容を空で保存 → エラーとフォーカス移動 → 入力して保存 → 元の条件の一覧に戻り、変更が反映されている
- API: `addResponse` に不正な入力を送ると保存されず `fieldErrors` が返る。存在しない ID の `inquiry` は `null`。範囲外の `page` は直した値が返る。予期しないエラーで内部情報が返らない
- スキーマを変えると、codegen の生成物と画面側の型チェックで食い違いが分かる
- スキーマの説明を変えて `pnpm docs:schema` を走らせると `docs/data-model.md` が変わり、走らせずに push すると CI が落ちる
- キーボードだけで UC-01〜05 を行う
- `pnpm typecheck`、`pnpm lint`、`pnpm test`、Storybook の a11y パネル、CI の結果

## その日に公式ドキュメントで確かめること

- Storybook 11 の Vitest 連携（`@storybook/addon-vitest`）の設定方法と、Vitest のブラウザモードに要るもの
- Storybook 11 と `@storybook/addon-designs` 13 の設定
- `@nuxt/test-utils` の現行の設定（Vitest のプロジェクト分け）→ Phase 7 で入れないと決めた
- graphql-yoga を Nuxt（Nitro / h3）に載せる方法と、本番以外での GraphiQL の出し方
- GraphQL Code Generator の client preset の現行の設定（Nuxt4 の `app/` 構成、`graphql` のメジャー版との組み合わせ）
- Figma MCP サーバーの対応状況と設定方法（リモートかデスクトップか、読み取りだけか書き込みもできるか、必要な Figma のプランや席）

## リスク

| リスク | 対策 |
|---|---|
| Storybook の Vue3 構成で、Tailwind v4 やパスの別名（`~/`）が効かない | `.storybook/main.ts` の `viteFinal` で Tailwind のプラグインと別名を足す。早めに Phase 6 の頭で確かめる |
| Vitest のブラウザモードの準備（Playwright のブラウザ）が CI で重い | CI ではブラウザのキャッシュを使う。だめなら `play` は Storybook 上の確認に落とす（削る順の4） |
| Figma MCP で書き込めない、または今のプランで使えない | フレームは手で作るか UI キットを使う。MCP は読み取り（フレーム → コード）だけ試す。それも使えなければ削る順の2に従う |
| graphql-yoga・codegen・`graphql` のメジャー版の組み合わせが合わない | `graphql` を 16 系に下げる。それでも合わなければ codegen をやめず、yoga の代わりに `graphql` の `execute` を h3 のハンドラから直接呼ぶ |
| 開発時に `graphql` 17 の開発版（Nitro）と通常版（graphql-yoga）が混ざり、`instanceof GraphQLError` が一致しない | Phase 2 で対処済み。サーバーのコードは `graphql` を直接 import せず、公開してよいエラーは自前の `PublicGraphQLError` で判定する。本番ビルドでは起きないことを管理セッションで確かめた |
| 時間が足りない | 削る順に従う。README は最後の30分を必ず確保する |

## 自己レビュー

Phase 9 の終わりに、管理セッションが完了条件を1つずつ確かめた（2026-12-06）。各 Phase の受け入れで確かめたことと、Phase 9 のプランの「全体プランの完了条件の結果」の表を根拠にした。

- [x] 一覧で、ページネーション・絞り込み・並び替えが URL のクエリと連動し、リロードや戻るボタンで条件が残る（FR-L01〜L11）
  - Phase 4 の受け入れで、本番ビルドを使って次を確かめた: 戻る、不正なクエリ、範囲外のページ。Phase 9 では「条件をクリア」のあとに戻ると、元の条件に戻ることを確かめた
- [x] 詳細画面で対応を入力・保存でき、必須の抜けにエラーが出る。保存後、開く前の条件の一覧に戻る（FR-D01〜D09）
  - Phase 5 の受け入れで確かめた
- [x] 一覧と詳細が 1280・1024・768・375 の幅で Figma のフレームどおりに並び、崩れない。375 の絞り込みの画面でフォーカスが行き来する（FR-R01〜R07）
  - 幅ごとの並びは Phase 4・5 と Figma の手直しで確かめた
  - 375 の絞り込みは、Phase 7 の受け入れで本番ビルドを使い、本物の Esc で確かめた（開く、閉じる、もう一度開く、条件を反映する）
- [x] 入力チェックが画面とサーバーの両方にあり、同じルールを使っている。サーバーのエラーは `fieldErrors` で返り、画面の欄ごとのエラーに出る
  - `validateResponseInput` を、画面とサーバーの両方が import している
- [x] GraphQL のスキーマが `server/graphql/schema.graphql` にあり、画面側のクエリの型が codegen で生成されている
  - 手書きの型や `any` で受けていないことを、各 Phase の grep で確かめた
- [x] CI で、生成した型がスキーマとクエリに対して最新であることを確かめている
  - `ci.yml` の Check のジョブにある
- [x] （削れる）`docs/data-model.md` が生成されていて、ER 図・項目の表・enum の表示名がある。CI で最新か確かめている
  - 手元で `pnpm docs:schema` を走らせ、差分が無いことを確かめた
  - GitHub 上でこのステップが走るのは、push のあと
- [x] 全コンポーネントにストーリーがあり、Docs が表示される
  - ストーリーは 77 本。`pnpm test:storybook` で全部が通る
- [x] Storybook のサイドバーが「トークン / 基本部品 / 組み合わせ」に分かれている
- [x] `play` が3つ以上あり、Vitest から実行して通る
  - Pagination・MultiSelect・Dialog・FilterBar・ResponseForm・Table の6本
- [x] Vitest のテスト（一覧のクエリの読み書き、入力チェック、日付の整形）が通る
  - 管理セッションで走らせて、28 ファイル・208 件が通った
- [x] a11y アドオンで重大な違反がない
  - `a11y.test: 'error'` にしてあるので、違反があるとテストが落ちる。テストは全部通っている
- [x] Figma にトークン・基本部品・一覧画面のフレームがあり、色と文字サイズがコードのトークンと一致している
  - Phase 3・4 と、Figma の手直しで確かめた
- [x] Storybook に Figma のフレームが並んで表示されるストーリーが1つ以上ある
  - Phase 6 で確かめた
- [ ] （削れる）Figma MCP からコンポーネントを1つ作り、そのやり方と手直しした点が README にある
  - やり方は `docs/design.md` の「Figma MCP の使い方」にある
  - 手直しした点は実装の記録なので、文書から外した（ユーザーの方針: 文書には今正しい仕様だけを書く）。記録は Phase 4 のプランにある
  - 削れる条件として、満たさない扱いにする
- [x] GitHub Actions で型チェック・lint・テストが走り、通る
  - Phase 8 の実行が success
  - Phase 9 の変更を入れた実行は、push のあとに確かめる
- [x] `CLAUDE.md`、`docs/plans/`、README の「Claude Code の使い方」の節がある
  - README の「開発するとき」に、プランの置き場所の一文がある
  - プランの書き方とセッションの分け方は `docs/plans/README.md` にある
- [x] README に、状態の持ち方（Pinia を入れない理由）、URL を状態の置き場にした理由と戻るボタンの動きが書いてある
  - 置き場所は README ではなく、次のところに読み替えた（ユーザーの方針: README は開発環境の立ち上げだけにする）
    - 状態の置き場所の表と Pinia を入れない理由: `CLAUDE.md`
    - URL に置く理由と履歴の積み方: `useInquiryListQuery.ts` のコメント
    - 戻ったときの動き: 要件定義の FR-L06〜L09・FR-D05・D06・D09
- [x] 秘密情報を含むファイルがコミットされていない
  - Phase 8 で、push の前に全履歴を確かめた。Phase 9 でも、ファイル名で確かめた
- [x] データはすべてダミーで、実在の人・会社・連絡先を使っていない
  - メールは example のドメイン、電話は `000-0000-` で始まる

計画との違い:
- 新規登録の画面は、Phase 9 までの範囲から外した。機能の追加として後に回す
- 文書の方針を Phase 9 で決め直した。文書には今正しい仕様だけを書き、Figma・Storybook・コード・設定ファイルで分かることは書かない
  - これに合わせて、「README に書く」としていた項目を、`.claude/rules/`・コードのコメント・`docs/plans/README.md` に読み替えた

## NEXT_ACTION

- push して、CI（`docs/data-model.md` の確認を含む）が通ることを確かめる。GitHub の画面で、README と `docs/data-model.md` の ER 図が表示されることも見る
- 機能の追加（新規登録の画面、BaseCombobox）。それぞれプランを書き、別のセッションで行う
  - スキーマを変えたら説明を書き、`pnpm codegen` と `pnpm docs:schema` を走らせる（`.claude/rules/graphql-schema.md`）
  - 新規登録ができたら、`Channel` の `PHONE` の説明を見直す
- デプロイ（任意）。アプリは Cloudflare、Storybook は GitHub Pages
  - Storybook を特定の人にだけ見せたいなら、Cloudflare Access で守れる Cloudflare に置くことも考える。GitHub Pages で見る人を限定できるのは、Enterprise Cloud の Organization だけ
  - デプロイしたら、README にアプリと Storybook の URL を足す。メモリのデータがインスタンスごとに消えることも書く
  - `nuxt build` を CI で回すかも、ここで一緒に決める
- 決めていないこと
  - ブランチ戦略とブランチの保護（必須のチェックに Check と Audit を選べる）
  - `tar` の override を外す時期（`pnpm-workspace.yaml` のコメント）
  - ライセンス（リポジトリを公開するとき）
- 確かめていないこと
  - pull request での CI の実行
  - Storybook の UI から addon-vitest のテストを走らせること
