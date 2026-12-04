# Phase 7: Vitest

## 概要

- Vitest 5 を入れ、`pnpm test` でロジックのテストと Storybook のストーリーのテストを1回で走らせる。Vitest のプロジェクトを2つに分ける
  - `unit`: Node の環境。`shared/utils/`・`app/utils/`・`useResponseForm`・`server/utils/inquiryStore.ts`・`app/stories/` の補助関数をテストする。`~`・`#shared` の別名は `resolve.alias` で解く
  - `storybook`: `@storybook/addon-vitest` で全ストーリー（`play` 6本を含む）を Vitest のブラウザモード（Playwright の Chromium、画面なし）で描き、`play` と a11y のチェックを走らせる
- 幅に左右される `play`（Pagination の「次へ」、FilterBar の絞り込み）が Vitest のブラウザで指定の幅で描かれるか確かめ、落ちるなら設定で直す。BaseDialog の `play` を何度か走らせ、安定して通るか確かめる
- a11y は `preview.ts` の `a11y.test` を `'error'` にして、違反があればテストを落とす（違反が出たら直してから終える）
- ついでに `app/stories/tokens/themeTokens.ts` の正規表現の冗長なエスケープを直す

## 完了条件

- [x] 新しく入れるパッケージ（下の表）の用途・版・ライセンスをこのファイルに書き、`pnpm install` で入っている。公開からの日数の制限で止まったものがあれば、`pnpm-workspace.yaml` を変える前にユーザーの判断を仰いだ
- [x] `vitest.config.ts` に `unit` と `storybook` の2つのプロジェクトがある。`package.json` に `test`（全部）・`test:unit`・`test:storybook` があり、どれも監視モードにならず終わる（CI でそのまま使える）
- [x] `pnpm test` が通る。3回続けて走らせて3回とも通る
- [x] ロジックのテストがある（日付に依存するものは今日を固定するか引数で渡している）
  - [x] `app/utils/inquiryListQuery.ts`: URL → 条件（既定値、Phase 4 の不正な値の例 `?page=-1&status=foo&per_page=30&sort=x&category=zzz&assignee=bob`、`status` の重複と並び、キーワードの空白・100文字・絵文字）、条件 → URL（既定値を出さない）、条件 → GraphQL の変数（`unassigned` と `assigneeId` の振り分け）、`isSameQuery`、`countActiveFilters`
  - [x] `shared/utils/responseValidation.ts`: 4.4 の各ルール（対応状況・優先度・担当者・対応内容 2000 文字・次の対応日の必須・完了・形・過去）、エラーの順、`isKnownStaffId`、`isAssigneeRequired`・`isNextActionDateRequired`
  - [x] `shared/utils/date.ts`: `isValidDateString`（うるう年・実在しない日）、`todayInTokyo`（UTC の 15:00 をまたぐ境目）、`formatDate`・`formatDateTime`・`formatDateOfDateTime`（Asia/Tokyo、不正な値はそのまま）
  - [x] `app/utils/responseChanges.ts` の `formatFieldChange`（ラベル・スタッフ名・見つからない ID・`null`・知らない項目）
  - [x] `useResponseForm`: エラーの順（`RESPONSE_FORM_FIELD_ORDER`）、欄を変えるとその欄のエラーが消える、完了で日付が空になる、`validate` が通ると mutation の形を返す、`setServerErrors` が `inquiryId` を欄の外に返す
  - [x] `server/utils/inquiryStore.ts`: 絞り込み（対応状況・種別・担当者・未割り当て・キーワードの全角半角）、並び替え3種、ページと件数の補正、`addResponse`（入力エラー・存在しない ID・存在しない担当者・成功で履歴が先頭に入り `updatedAt` が変わる）
  - [x] `app/stories/tokens/themeTokens.ts` の `parseThemeTokens`・`tokensOf`、`app/stories/dates.ts` の `daysFromToday`・`dateTimeFromToday`
- [x] 全ストーリー（77）が `storybook` のプロジェクトで走り、`play` 6本（Pagination・MultiSelect・Dialog・FilterBar・ResponseForm・Table）が通る
- [x] a11y の扱いを決めて記録した（`a11y.test` を `'error'` にする。違反が出たら直す。直すのが部品の見た目や仕様の変更になるなら、直す前に報告する）
- [x] Vitest のブラウザで、viewport を付けたストーリーがその幅で描かれることを確かめた（1280・768・375 の3つ以上を、描いた幅を測って記録する）。Pagination の「次へ」と FilterBar の絞り込みが通る
- [x] BaseDialog の「開いて閉じる」を5回以上走らせて、すべて通った（落ちたら待ち方を直す）
- [x] `themeTokens.ts` の正規表現の `\}` を `}` にした（テストで結果が変わらないことを確かめる）
- [x] テストのファイルが `pnpm typecheck` の対象に入っていて、`pnpm typecheck`・`pnpm lint` が通る
- [x] Playwright のブラウザの用意の手順（ローカルと CI）をこのファイルに書いた
- [x] 自己レビューと NEXT_ACTION を書き、コミットの対象とメッセージ案を出して止まる（コミットしない。全体プランはステージしない）

## 背景

- 全体プランの Phase 7 の行（「Vitest: ロジックのテストと、Storybook の `play` を Vitest から実行する設定」）と、完了条件の `play`・Vitest・a11y の項目を受ける
- 申し送り（Phase 7 宛て）
  - Phase 2: `shared/utils/` と `server/utils/inquiryStore.ts` は Vue と GraphQL に依存しない。サーバーのコードは `#shared/...` を使うので、Vitest で別名を解く
  - Phase 4: `inquiryListQuery.ts` はそのままテストできる。不正な値の例は Phase 4 の自己レビュー
  - Phase 5・Figma の手直し: `formatFieldChange`、`useResponseForm`、`isAssigneeRequired`・`isNextActionDateRequired`
  - Phase 6: addon-vitest で `play` と a11y を走らせ、手で回した一括の a11y チェックを置き換える。Pagination・FilterBar の `play` は描く幅が 1280 より狭いと落ちる。BaseDialog の「もう一度開く」は非表示のプレビューで落ちた。`parseThemeTokens` と `dates.ts` も候補
- 「削る順」の4（`play` を Vitest から走らせる仕組み）は、今回は削らずに行う

## 公式ドキュメントで確かめたこと（2026-12-04）

| 項目 | 確かめた内容 | 出どころ |
|---|---|---|
| Vitest の版 | 現行は 5.1.2（ドキュメントの版も v5）。`workspace` は廃止され `test.projects` を使う。Vitest 5 から、プロジェクトは既定でルートの設定を引き継ぐ（`extends`） | vitest.dev の Projects・Browser Mode |
| ブラウザモード | `browser: { enabled: true, provider: playwright(), headless: true, instances: [{ browser: 'chromium' }] }`。`playwright` は `@vitest/browser-playwright` から import する。`browser.viewport` の既定は 414×896（iframe の大きさ） | vitest.dev の Browser Mode・`browser.viewport` |
| `@nuxt/test-utils` | 4.4.0。`defineVitestProject`（`@nuxt/test-utils/config`）は Nuxt の環境（`environment: 'nuxt'`）が要るテストだけに使う。Nuxt が要らないテストは普通の Node のプロジェクトでよい | nuxt.com の 4.x Testing |
| addon-vitest | `storybookTest`（`@storybook/addon-vitest/vitest-plugin`）を `test.projects` の1つに入れ、`name: 'storybook'` とブラウザモードを付ける。`.storybook/main.ts` の `addons` にも足す。`vitest --project=storybook` で Storybook のぶんだけ走る | storybook.js.org の Vitest addon |
| a11y | `parameters.a11y.test` が `'error'` なら違反でテストが落ちる。`'todo'` は UI に警告を出すだけで、CLI では何も出ない。`'off'` は走らせない | storybook.js.org の Accessibility tests |
| viewport | ストーリーの `globals.viewport` はストーリーを描く iframe の大きさを変える。Vitest のブラウザでどう効くかはドキュメントに無い → 実際に描いて測る | storybook.js.org の Viewport |

- Playwright のブラウザの入れ方はドキュメントのページに無かった。`playwright install chromium`（Linux の CI では `--with-deps` で OS の依存も入れる）は Playwright の CLI の標準の使い方で、実装のときに `pnpm exec playwright install --help` で確かめる

## 決めること

| 項目 | 判断 | 理由 |
|---|---|---|
| ロジックのテストの環境 | Nuxt の環境を使わず、Node の環境で `resolve.alias` に `~`・`#shared` を足す。`@nuxt/test-utils` は入れない | テストするものはすべて Vue の API か純粋な関数で、明示の import だけを使っている（Phase 6 で自動インポートに頼らない形にした）。Nuxt の環境は起動に数秒かかり、依存も増える。`useInquiryListQuery`（`useRoute` などを使う）やページのテストを書くときに、`nuxt` のプロジェクトを足して入れる。`CLAUDE.md` の技術の欄に「Vitest（+ `@nuxt/test-utils`）」とあるが、入れない案のままプランが承認された（2026-12-04） |
| テストの置き場所 | `test/unit/` に、元のファイルのパスに合わせて置く（`test/unit/app/utils/inquiryListQuery.test.ts` など）。`test/tsconfig.json` を作り、ルートの `tsconfig.json` の `references` に足して型チェックの対象にする | `app/utils/`・`server/utils/` は Nuxt と Nitro の自動インポートの対象なので、テストのファイルを横に置くと読み込みの対象に紛れるおそれがある。`.storybook/tsconfig.json` と同じやり方で型チェックに入れる |
| `useResponseForm` の `watch` | コンポーネントの外で呼ぶので、値を変えたあと `await nextTick()` してからエラーを見る | `watch` の既定は描画の前にまとめて走るため |
| `inquiryStore` の状態 | モジュールの中にデータを持つので、`addResponse` のテストは `vi.resetModules()` で読み込み直してから行い、ほかのテストに影響させない | 一覧のテストが変更後のデータを読むと、順番で結果が変わるため |
| 日付 | `todayInTokyo` は引数の `now` を渡す。`dates.ts`・`addResponse` の既定の今日は `vi.setSystemTime` で固定する | 日によって結果が変わらないように |
| Storybook のブラウザの幅 | ~~`browser.viewport` を 1280×800 にする~~ → 設定しない（実装で変えた）。addon-vitest がストーリーごとに `page.viewport()` を呼び、`globals.viewport` の幅（無ければ 1200×900）で iframe を描くことが分かったため | 下の「実装で分かったこと」 |
| a11y | `preview.ts` の `a11y.test` を `'error'` にする | Phase 6 で全ストーリーの違反を 0 件にしてある。`'todo'` のままだと CLI と CI で何も出ず、あとで違反が入っても気づけない。`color-contrast` で Inconclusive になったものは違反に数えられない（axe の仕様）ので、それだけで落ちることはない |
| `@storybook/addon-vitest` の版 | 11.0.1（ほかの Storybook のパッケージと同じ版）。11.0.2 は 12-03 公開で、ほかを上げずに混ぜない | Storybook のパッケージは同じ版にそろえる |
| `storybookScript` | `pnpm storybook --no-open` | Storybook の UI からテストを走らせるときに使われる。CLI のテストには関係しない |
| 走らせ方 | `test` は `vitest run`、`test:unit` は `vitest run --project=unit`、`test:storybook` は `vitest run --project=storybook`。監視モードは `pnpm vitest` で使える | CI でそのまま使うため、どれも1回走って終わる形にする |

## 入れるパッケージ

すべて devDependencies。公開からの日数は 2026-12-04 時点。

| パッケージ | 版 | ライセンス | 用途 | 公開日 |
|---|---|---|---|---|
| `vitest` | 5.1.2 | MIT | テストの実行 | 2026-11-25 |
| `@vitest/browser-playwright` | 5.1.2 | MIT | ブラウザモードで Playwright を使うためのプロバイダ（`@vitest/browser` を含む） | 2026-11-25 |
| `playwright` | 1.65.2 | Apache-2.0 | ブラウザの操作と、ブラウザを入れる CLI。`@vitest/browser-playwright` の peer | 2026-12-01 |
| `@storybook/addon-vitest` | 11.0.1 | MIT | ストーリーを Vitest のテストにする（Storybook の公式） | 2026-12-02 |

- `@storybook/addon-vitest@11.0.1` は 2026-12-02 12:00（UTC）公開で、pnpm の公開からの日数の制限にかかる場合がある。そのときは Phase 6 と同じく `minimumReleaseAgeExclude` に足すかをユーザーに確かめてから足す
- 入れないもの: `@nuxt/test-utils`・`happy-dom`・`@vue/test-utils`（決めることの表）、`@vitest/coverage-v8`（カバレッジは今回の範囲外）

## 手順

1. パッケージを入れる（`pnpm add -D`、版を固定）。`pnpm exec playwright install chromium`
2. `vitest.config.ts` を作る（`unit` と `storybook` の2つのプロジェクト）。`.storybook/main.ts` の `addons` に `@storybook/addon-vitest` を足す
3. `package.json` に `test`・`test:unit`・`test:storybook` を足す
4. `test/tsconfig.json` を作り、ルートの `tsconfig.json` から参照する
5. ロジックのテストを書く（完了条件の順）。`themeTokens.ts` の正規表現を直す
6. `pnpm test:storybook` を走らせ、落ちたものを調べる
   - viewport: 1280・768・375 のストーリーで描いた幅を測る（一時的なテストか、ストーリーの描画のあとに `document.documentElement.clientWidth` を読む）
   - BaseDialog を5回以上（`--repeats` か繰り返し実行）
   - a11y を `'error'` にして違反を見る
7. `pnpm test` を3回、`pnpm typecheck`、`pnpm lint`
8. 自己レビューと NEXT_ACTION を書く

## Playwright のブラウザの用意

- ローカル: `pnpm install` のあとに1回 `pnpm exec playwright install chromium`
- CI（Phase 8 で使う）: `pnpm exec playwright install --with-deps chromium`。ブラウザは `~/.cache/ms-playwright` に入るので、`playwright` の版をキーにしてキャッシュできる

## 検証

- `pnpm test` を3回続けて走らせ、3回とも通る。かかった時間を記録する
- `pnpm test:unit`・`pnpm test:storybook` がそれぞれ単独で走って終わる
- テストを1つわざと壊して（期待値を変えて）落ちることを確かめ、戻す。a11y も、ストーリーの1つからラベルを外して落ちることを確かめ、戻す
- viewport の幅の測定結果、BaseDialog の繰り返しの結果をこのファイルに記録する
- `pnpm typecheck`、`pnpm lint`

## 実装で分かったこと

- **viewport は addon-vitest が合わせる**: `@storybook/addon-vitest` 11.0.1 は、ストーリーを描く前に `globals.viewport` の大きさで `page.viewport()`（Vitest のブラウザの iframe の大きさ）を呼ぶ。viewport を付けないストーリーは 1200×900 になる（`dist/vitest-plugin/test-utils.js` の `setViewport`）。`preview.ts` の viewport の定義（`options`）もそのまま使われる。そのため `browser.viewport` は設定しなかった。Phase 6 で落ちたのはプレビューの枠が狭かったからで、Vitest ではストーリーの指定どおりの幅になる
- **BaseDialog の `play` が落ちたのは部品の閉じ方の競合**: 直す前に `--repeats=9` で走らせると、10 回のうち 5 回「ブラウザが閉じたとき（Esc と同じ）」の手順で開き直したダイアログが見つからずに落ちた（Phase 6 の管理セッションで落ちたのと同じ手順）。部品は dialog の `close` のイベントで閉じたことを知っていたが、このイベントは閉じたあとのタスクで遅れて届き、ブラウザはそれより先に開く前の要素へフォーカスを戻す。そのため、フォーカスが戻ったのを見てすぐ開くと、次の2つが起きていた
  - 閉じるボタンで閉じたあと: 開き直したダイアログを、遅れて届いた前回の `close` が閉じる
  - ブラウザが閉じたあと（Esc・`dialog.close()`）: `close` が届くまで `open` が true のまま残るので、「開く」を押しても値が変わらず開かない
  - 初めは `play` で `close` のイベントを待つ形（`nextCloseEvent`）にして避けたが、管理セッションの受け入れで、部品を直すことになった（ユーザーの判断）
- **BaseDialog の直し方**: 管理セッションの案（`onClose` で `dialog.open` が true なら何もしない）は1つ目だけを防ぐ。この案で素直な待ち方の `play` を走らせると、20 回のうち 9 回、2つ目（「もう一度開ける」の手順）で落ちた。そこで `close` のイベントをやめ、`MutationObserver` で dialog の `open` 属性の変化を見て閉じたことを知る形にした。属性の変化はマイクロタスクで届くので、次の操作（別のタスク）より先に `update:open(false)` とフォーカスの戻しが済む。閉じて同じタスクのうちに開き直したときは、開いたままなので閉じたことにしない。Esc・閉じるボタンで `update:open(false)` を返すこと、開く前の要素へフォーカスを戻すこと、見た目は変えていない
- **BaseDialog の `play`**: 待ち方を Phase 6 の素直な形（開いたボタンへのフォーカスの戻りを待ってから開き直す）に戻し、「閉じてすぐ（close のイベントが届く前に）開き直しても、開いたままになる」の手順を足した（閉じるボタン → `nextTick` → 開くボタン、を同じタスクの中で行い、50ms 待って開いたままか見る）。走らせた結果（`--repeats=19`、20 回ずつ）
  - 直す前の部品: 20 回すべて落ちた（素直な待ち方の手順と、足した手順の両方で）
  - 管理セッションの案だけ: 9 回落ちた（「もう一度開ける」の手順）
  - 直した部品: 20 回すべて通った
  - 本物の Esc キーでも、ビルドした Storybook（`storybook-static`）で、閉じる・開いたボタンにフォーカスが戻る・もう一度開ける、を2回確かめた
  - アプリ（dev サーバー、375 の一覧の絞り込みの画面）でも、Esc・閉じるボタン・「この条件で表示」で閉じ、フォーカスの戻り・もう一度開けること・下書きの破棄が変わらないことを確かめた（NEXT_ACTION の BaseDialog の行）
  - 部品の動きとしては、閉じてから同じタスクのうちに開き直すと閉じてしまう。人の操作ではこの間に開き直せないので、部品は変えていない（報告に書く）
- **CSS は Vitest の Node の環境では空になる**: `main.css?raw` が空の文字列になったので、`unit` のプロジェクトに `css: { include: [/main\.css/] }` を足して中身を読めるようにした
- **テストの型チェック**: `test/tsconfig.json` は `.nuxt/tsconfig.app.json` を継ぐ。`include` を上書きすると Nuxt の型の宣言（`.nuxt/nuxt.d.ts`。`?raw` などの Vite の型を含む）が外れるので、`include` に足した。`node:fs` は app の設定では型が無いので使わない
- **pnpm の公開からの日数の制限には、今回のパッケージはかからなかった**: `pnpm-workspace.yaml` は変えていない
- `pnpm test` を走らせると、警告が2つ出た。どちらもテストの結果には関係しない
  - `No story files found for the specified pattern: app/**/*.mdx`: `.storybook/main.ts` の `stories` に `.mdx` のパターンがあるが、`.mdx` のファイルが無いため。ユーザーの判断で `stories` を `'../app/**/*.stories.ts'` だけにして消した。そのあと `pnpm test` を3回（3回とも 201 件が通った）、`pnpm typecheck`・`pnpm lint`・`pnpm build-storybook` を走らせ直した。MDX のドキュメントを書くときにパターンを戻す
  - `Failed to resolve dependency: react, present in client 'optimizeDeps.include'`（`react-dom/client`・`react/jsx-runtime` も）: `@storybook/addon-docs` が Docs のページを React で描くため、Vite に `react` などを先にまとめるよう頼む（`addon-docs/dist/preset.js` の `optimizeViteDeps`）。pnpm は依存の依存をプロジェクトの直下に置かないので、Vite が直下から `react` を見つけられず、まとめるのを飛ばす。Docs のページは addon-docs が自分の置き場所から React を探して描くので表示に影響は無く、Vitest では Docs を切っている（`disableAddonDocs` の既定が `true`）。消すには `react`・`react-dom` を devDependencies に足すことになるので、残す（NEXT_ACTION）

## 自己レビュー

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| パッケージ | [x] | `vitest` 5.1.2・`@vitest/browser-playwright` 5.1.2・`playwright` 1.65.2・`@storybook/addon-vitest` 11.0.1 を版を固定して入れた。`pnpm add` の結果は「Lockfile passes supply-chain policies」で、除外の追加は要らなかった。Chromium（Headless Shell 159）は `pnpm exec playwright install chromium` で入れた |
| 設定とスクリプト | [x] | `vitest.config.ts` に `unit`（Node）と `storybook`（Chromium・画面なし）。`test`・`test:unit`・`test:storybook` は `vitest run` なので1回走って終わる。`.storybook/main.ts` の `addons` に `@storybook/addon-vitest` を足し、`pnpm build-storybook` も通る |
| `pnpm test` が通る・安定 | [x] | 3回続けて 27 ファイル・201 件がすべて通った（3.6〜3.9 秒）。内訳は unit 124 件、storybook 77 件 |
| ロジックのテスト | [x] | `test/unit/` に 7 ファイル。日付は引数（`today`・`now`）で渡すか `vi.setSystemTime` で固定した |
| └ inquiryListQuery | [x] | Phase 4 の不正な URL の例が既定の条件になること、`page` の形（0・小数・`01`・7 桁）、`status` の重複・並び・`null`、担当者の形、キーワードの空白・100 文字・絵文字、既定値を URL に出さないこと、URL → 条件 → URL の往復、`unassigned` と `assigneeId` の振り分け、`isSameQuery`、`countActiveFilters` |
| └ responseValidation | [x] | 各欄の空と不正な値、担当者の必須（状況ごと）と `isKnownStaffId` の有無、対応内容の 2000/2001 文字・前後の空白・絵文字、次の対応日の必須・完了・形・実在しない日・今日と昨日、エラーの順。`isAssigneeRequired`・`isNextActionDateRequired` は状況ごとの表で確かめた |
| └ date | [x] | うるう年と実在しない日、UTC 15:00 の境目と年またぎ、`formatDateTime` の 24 時間表記とタイムゾーン付きの値、不正な値はそのまま |
| └ formatFieldChange | [x] | ラベル、スタッフ名、見つからない ID、`null`（なし・未割り当て）、知らない値、知らない項目 |
| └ useResponseForm | [x] | エラーの順（`RESPONSE_FORM_FIELD_ORDER`）と最初のエラーの欄、欄を変えるとその欄のエラーだけ消える、完了で日付が空になり使えなくなる、必須の切り替え、`validate(today)`、通ったときの mutation の形、`setServerErrors`（`inquiryId` を欄の外に返す・同じ欄は最初の1つ・前のエラーを置き換える） |
| └ inquiryStore | [x] | 絞り込み（状況・種別・担当者・未割り当て・キーワードの全角半角・空白だけ・0 件）、並び替え3種、件数とページの補正（999→5・0・負・小数）、ページの切り出し、`addResponse`（存在しない ID、入力エラーで保存しない、存在しない担当者、今日は `now` の東京の日付、成功で履歴の先頭・状態・`updatedAt`・`changes`、変えなければ `changes` が空、`now` の既定）。テストごとに `vi.resetModules()` で読み込み直す |
| └ themeTokens・dates | [x] | `parseThemeTokens`（コメント・`initial`・ワイルドカードを除く、`@theme` が無いとき、本物の `main.css`）、`tokensOf`、`daysFromToday`（月・年またぎ）、`dateTimeFromToday` |
| 全ストーリー・`play` 6本 | [x] | storybook のプロジェクトで 20 ファイル・77 件が通る。`play` のある6ファイルを `--repeats=9`（10 回）で走らせて 29 件すべて通った |
| a11y | [x] | `preview.ts` の `a11y.test` を `'error'` にした。違反は 0 件だった。ラベルの無い入力欄だけの一時的なストーリーを足すと「Form elements must have labels (label)」で落ちることを確かめ、消した |
| viewport | [x] | 一時的なストーリーで描いた幅を測った: 指定なし 1200×900、`pc1280` 1280×800、`pc1024` 1024×768、`tablet768` 768×1024、`sp375` 375×812（`min-width: 768px` は 375 だけ false）。Pagination の「次へ」と FilterBar の絞り込みは通る。一時的なストーリーは消した |
| BaseDialog | [x] | 部品の閉じ方を直した（`MutationObserver` で `open` 属性を見る）。`play` は素直な待ち方に戻し、閉じてすぐ開き直す手順を足した。直す前の部品は 20 回すべて落ち、直したあとは 20 回すべて通った（上の「実装で分かったこと」）。そのあと `pnpm test` を3回（3回とも 201 件）、`pnpm typecheck`・`pnpm lint`・`pnpm build-storybook` が通った |
| `themeTokens.ts` の正規表現 | [x] | `/@theme\s*\{([\s\S]*?)\n}/` にした。`parseThemeTokens` のテスト（本物の `main.css` を含む）が通る |
| 型チェック・lint | [x] | `test/tsconfig.json` をルートの `tsconfig.json` の `references` に足した。テストのファイルにわざと型の誤りを入れると `pnpm typecheck` で落ちることを確かめ、戻した。`pnpm typecheck`・`pnpm lint` が通る |
| Playwright の手順 | [x] | 「Playwright のブラウザの用意」の節。`--with-deps` は `pnpm exec playwright install --help` で確かめた |
| 自己レビュー・NEXT_ACTION | [x] | この節と下の節 |

ほかに確かめたこと: テストの期待値を1つ変えると `pnpm test:unit` が落ちることを確かめ、戻した。

## NEXT_ACTION

- コミット（ユーザーの確認後）。ステージするもの:
  - `package.json`、`pnpm-lock.yaml`、`vitest.config.ts`、`tsconfig.json`、`test/`（`tsconfig.json` と `unit/` の 7 ファイル）
  - `.storybook/main.ts`（addon-vitest、`stories` から `.mdx` を外した）、`.storybook/preview.ts`（`a11y.test: 'error'`）
  - `app/components/base/BaseDialog.vue`（閉じたことを `open` 属性の変化で知る）、`app/components/base/BaseDialog.stories.ts`（閉じてすぐ開き直す手順）、`app/stories/tokens/themeTokens.ts`（正規表現）
  - `docs/plans/2026-12-03-phase7-vitest.md`
  - ステージしないもの: `docs/plans/2026-12-03-overall-plan.md`（管理セッションの変更）
- Phase 8（CI）への申し送り
  - 手順: `pnpm install --frozen-lockfile` → `pnpm exec playwright install --with-deps chromium` → `pnpm test`。ブラウザは `~/.cache/ms-playwright` に入るので、`playwright` の版（1.65.2）をキーにしてキャッシュできる
  - `pnpm test` は 4 秒ほど（手元の Mac）。CI で a11y の違反があると落ちる（`'error'`）
  - CI で落ちたときの出力に `http://localhost:6006/?path=…` のリンクが出る。Storybook を公開するなら `storybookTest` の `storybookUrl` に公開先を入れる
- 気づいたこと（直していない）
  - `pnpm test` と Storybook の出力に、`react` などを `optimizeDeps.include` で解けないという警告が出る。害は無いので残した（上の「実装で分かったこと」）。Phase 9 の README に、出ても問題ない警告として理由を書くとよい
  - BaseDialog: 閉じたことを `close` のイベントで知っていたため、閉じてすぐ開く操作が効かない・開き直したものを閉じる、が起きていた。受け入れで部品を直すことになり、`open` 属性の変化で知る形に直した（上の「実装で分かったこと」）。アプリでこの部品を使うのは 375 の一覧の絞り込みの画面（InquiryFilterBar）だけ。dev サーバーの 375 の幅で、開く（見出しにフォーカス）→ Esc（閉じて「絞り込み」ボタンにフォーカス、URL は変わらない）→ もう一度開く → 閉じるボタン → もう一度開いて種別を「不具合」にして「この条件で表示」（`?category=bug`・28 件、ボタンが「絞り込み（1）」でフォーカスはボタン）→ 開いて種別を変えて Esc（URL は変わらず、もう一度開くと下書きは「不具合」に戻っている）を確かめた。コンソールのエラーは無かった
  - `@nuxt/test-utils` は入れていない（承認のとき決めた）。`CLAUDE.md` の技術の欄の「Vitest（+ `@nuxt/test-utils`）」は今の構成と食い違うので、管理セッションで直すか判断してほしい。`useInquiryListQuery`・ページのテストを書くときに入れる
- 確かめていないこと
  - Linux（CI）での実行。フォントの違いで描画が変わっても、今の `play` と a11y は幅と役割だけを見るので影響は小さい見込み
  - Storybook の UI の「テストを走らせる」ボタン（addon-vitest のパネル）。CLI からだけ走らせた

### コミットのメッセージ案

```
Phase 7: Vitest でロジックのテストとストーリーのテストを追加

- Vitest 5 を入れ、unit（Node）と storybook（ブラウザモード・Playwright の Chromium）の2つのプロジェクトに分ける。pnpm test・test:unit・test:storybook
- ロジックのテスト: 一覧のクエリの変換、入力チェック、日付の整形、対応履歴の文、useResponseForm、inquiryStore、トークンの見本とストーリーの日付
- @storybook/addon-vitest で全ストーリーと play を走らせ、a11y の違反でテストを落とす（a11y.test を error に）
- BaseDialog は、閉じたことを close のイベントでなく open 属性の変化で知る（遅れて届く close のため、閉じてすぐ開けない・開き直したものを閉じることがあった）。play に閉じてすぐ開き直す手順を足す
- themeTokens.ts の正規表現の冗長なエスケープを直す
- .storybook/main.ts の stories から、ファイルの無い .mdx のパターンを外す

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
