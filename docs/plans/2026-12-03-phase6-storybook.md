# Phase 6: Storybook・Figma 並置

## 概要

- Storybook 11（`@storybook/vue3-vite`）を入れ、Nuxt を介さずに基本部品と組み合わせの部品を描けるようにする。`viteFinal` で Tailwind v4 のプラグインと `~`・`#shared` の別名を足し、`main.css`（トークンと Noto Sans JP）を読み込む
- 全コンポーネント（基本部品 12・組み合わせ 6）に CSF3 のストーリー（`tags: ['autodocs']`）を書く。サイドバーは「トークン / 基本部品 / 組み合わせ」の3つに分け、トークンの見本（色・文字・余白・角丸・影）を置く
- `play` のインタラクションテストを 5 本書く（BasePagination の「次へ」、InquiryFilterBar の絞り込み、InquiryResponseForm の必須エラー、BaseMultiSelect と BaseDialog の開閉とフォーカス）
- a11y アドオンで全ストーリーを確かめ、重大な違反を直す。designs アドオンで Figma のフレームを並べる
- `docs/local/2026-12-03-figma-fixes.md` の記録を整理して `docs/design.md` に移し、Figma に無い部品の扱いを書く
- `play` を Vitest から実行する設定（`@storybook/addon-vitest`）は Phase 7。ここでは足しやすい形（`preview.ts` に設定を集める、`play` は `storybook/test` だけを使う）にしておく

## 完了条件

- [x] `pnpm storybook` で Storybook が起動し、`pnpm build-storybook` が通る（`storybook-static/` は git の対象外のまま）
- [x] `.storybook/main.ts` の `viteFinal` で Tailwind v4 のプラグインと `~`・`#shared` の別名を足し、`preview.ts` で `main.css` を読み込んでいる。ストーリーで Noto Sans JP とトークンの色・文字サイズが効いている（computed style で確かめる）
- [x] 部品が使う `shared/` と `app/utils/` の関数が、自動インポートでなく明示の import で使われていて、Storybook で動く（Nuxt の自動インポートに頼る箇所が無いことを grep で確かめる）
- [x] 基本部品 12（BaseBadge・BaseButton・BaseCheckboxGroup・BaseDatePicker・BaseDialog・BaseEmptyState・BaseLoadingState・BaseMultiSelect・BasePagination・BaseSelect・BaseTextField・BaseTextarea）と組み合わせ 6（InquiryFilterBar・InquiryTable・InquiryTimeline・InquiryResponseForm・InquiryStatusBadge・InquiryPriorityBadge）すべてに CSF3 のストーリーがあり、`tags: ['autodocs']` で Docs が出る
- [x] サイドバーが「トークン / 基本部品 / 組み合わせ」の順に分かれている
- [x] トークンの見本（色・文字・余白・角丸・影）が「トークン」にあり、値は `main.css` の CSS 変数から読んで描く（値を二重に書かない）
- [x] `play` が 5 本あり、Storybook の Interactions パネルですべて成功する
  - [x] BasePagination: 「次へ」を押すと `update:page` が次のページで返る。最後のページでは「次へ」が押せない
  - [x] InquiryFilterBar: 種別を選ぶと `update` が `{ category }` で返る。キーワードを入れて「検索」を押すと `update` が `{ keyword }` で返り、入力の途中では返らない。「条件をクリア」で `clear` が返る
  - [x] InquiryResponseForm: 空で保存 → 要約に件数が出る、最初のエラーの欄にフォーカスが移る、エラーの欄に `aria-invalid="true"` が付く、`submit` は呼ばれない
  - [x] BaseMultiSelect: 開く → 選ぶ → Esc で閉じ、開いたボタンにフォーカスが戻る
  - [x] BaseDialog: 開く → 見出しにフォーカス → 閉じる → 開く前の要素にフォーカスが戻る
- [x] 一覧の状態（0件・読み込み中・エラー）と、フォームの `serverErrors`・`formError`・`isSaving` のストーリーがある
- [x] 日付に依存するストーリー（次の対応日・受付日）は、今日からの相対で値を作るか固定の日付で作り、日を変えても入力チェックのエラーが出ない
- [x] a11y アドオンの Violations で、全ストーリーに重大（critical・serious）な違反が無い。直せなかったものは理由と一緒に下の自己レビューに書く
- [x] designs アドオンで Figma のフレームを並べたストーリーがある（BaseButton・BaseBadge・BaseTextField・InquiryStatusBadge/PriorityBadge（Badge の対応）・一覧 1280・詳細 1280 入力エラー・トークン）。URL は `docs/design.md` のもの
- [x] 並べて見つけた食い違いを `docs/design.md` に記録している（Figma は大きく変えない）
- [x] `docs/local/2026-12-03-figma-fixes.md` の内容を整理して `docs/design.md` に移した。Figma に無い部品（Select・Textarea・DatePicker・CheckboxGroup・MultiSelect・Dialog・Pagination・EmptyState・LoadingState）の扱いを `design.md` に書いた
- [x] `package.json` に `storybook`・`build-storybook` のスクリプトがある
- [x] `pnpm typecheck`・`pnpm lint` が通る。ストーリーのファイルも型チェックと lint の対象に入っている
- [x] 秘密情報（Figma のトークンなど）を使っていない・コミットの対象に入れていない
- [x] 自己レビューと NEXT_ACTION を記入し、コミットの対象ファイルとメッセージ案を出した（コミットはしない）

## 背景

- 全体プランの Phase 6。Storybook は Nuxt 連携モジュールを使わず `@storybook/vue3-vite` で動かす（`CLAUDE.md` の「決めたこと」）。部品は Phase 4・5 で props と emit だけで完結させてある
- 申し送り（全体プランの「Phase をまたぐ申し送り」で受け取る Phase が 6 の行）
  - Phase 4: `viteFinal` で別名を足す。BaseMultiSelect・BaseDialog の開閉とフォーカスを `play` で確かめる。一覧の 0件・読み込み中・エラーは Figma に無いのでストーリーで見せる
  - Phase 5: 新しい部品と足した props（フォームの部品の `id`・`isRequired`、BaseSelect の `error`、BaseEmptyState の `titleTag`）のストーリー。InquiryResponseForm の `play` と、`serverErrors`・`formError`・`isSaving` のストーリー。日付が絡むストーリーは今日に依存する
  - Phase 5 / figma-fixes: Select・Textarea・DatePicker が Figma に無い件は、並置で要るものだけ足し、残りは `design.md` に書く → 今回は Figma に足さず、`design.md` に書く（Figma の大きな変更は範囲外）
  - figma-fixes: 記録を `design.md` に移す。TextField の部品に `error` のプロパティを足したので並置で見る。`color/danger-hover` の並び替えはユーザーが Figma の画面で行う（この Phase では触らない）

## 公式ドキュメントで確かめたこと（2026-12-03）

| 項目 | 確かめた内容 | 出典 |
|---|---|---|
| Storybook の版 | npm の latest は `storybook` 11.0.1。`@storybook/vue3-vite` 11.0.1 の peer は `vite ^6.3 \|\| ^7 \|\| ^8`・`typescript ^5.9 \|\| ^6 \|\| ^7`。このプロジェクトは Vite 8.4.1・TypeScript 5.9.3・Node 24 で範囲内 | npm レジストリ |
| 要件 | Node 22.12 以上、TypeScript 5.9 以上（7 系は docgen が使えない）、Vite 6.3 以上、pnpm 9 以上 | [migration guide](https://storybook.js.org/docs/releases/migration-guide)、[install](https://storybook.js.org/docs/get-started/install) |
| ストーリーの形式 | 11 の推奨は CSF 4（旧 CSF Next、`definePreview` と factory）。CSF 3 もそのまま動く。このプロジェクトは `CLAUDE.md` のとおり CSF3 で書く（`import type { Meta, StoryObj } from '@storybook/vue3-vite'`） | migration guide |
| 設定ファイル | `main.ts` は `defineMain`（`@storybook/vue3-vite/node`）か `StorybookConfig` の型。`viteFinal(config)` で `mergeConfig` して返す | [vue3-vite](https://storybook.js.org/docs/get-started/frameworks/vue3-vite)、[Vite builder](https://storybook.js.org/docs/builders/vite) |
| サイドバーの並び | `title` の `/` で階層を作る。並び順は 11 で `parameters.options.storySort` から `main.ts` の `storySorts` に移った | [storySorts](https://storybook.js.org/docs/api/main-config/main-config-story-sorts) |
| `play` | `expect`・`fn` は `storybook/test` から。`canvas` と `userEvent` は `play` の引数で渡る。`userEvent` と `expect` は `await` する | [interaction testing](https://storybook.js.org/docs/writing-tests/interaction-testing) |
| autodocs | meta に `tags: ['autodocs']` で Docs ページが出る。`@storybook/addon-docs` を addons に入れる | [autodocs](https://storybook.js.org/docs/writing-docs/autodocs) |
| a11y | axe-core。ストーリーを開くと自動で走り、Accessibility パネルの Violations / Passes / Incomplete で見る。`parameters.a11y.test`（`todo`/`error`/`off`）は Vitest アドオンで走らせたときの扱い（Phase 7 で効く） | [accessibility testing](https://storybook.js.org/docs/writing-tests/accessibility-testing) |
| 11 の既定の変化 | `storybook dev` はブラウザを開かない（`--open` で開く）。server-side docgen が既定で有効（vue3-vite の `framework.options.docgen` は非推奨）。タブ型のアドオンは廃止 | migration guide |
| designs アドオン | 13.0.0（2026-12-01）が Storybook 11 対応、10 は外れた。タブ型が無くなったので常にパネルに出る（`renderTarget: 'tab'` は無視）。`parameters.design = { type: 'figma', url }`。react・react-dom・addon-docs は optional の peer | [releases](https://github.com/storybookjs/addon-designs/releases)、npm レジストリ |

確かめきれなかったこと（入れたあと `node_modules` の README と型・実際の動きで確かめ、結果を自己レビューに書く）

- vue3-vite が `@vitejs/plugin-vue` を自分で足すか。Nuxt は `vite.config` を持たないので、足されなければ `viteFinal` で足す（`@vitejs/plugin-vue` を devDependencies に入れる）
- designs アドオンで1つのストーリーに複数のフレームを並べる書き方（配列と `name`）と、`/design/...?node-id=` の URL をそのまま渡せるか
- Figma の埋め込みは、見る人のブラウザが Figma にログインしていてファイルを見られる必要がある（ファイルは作成者の下書き）と考えている。実際に見て確かめる
- `within` が `storybook/test` から出ているか（ダイアログの中を探すときに使う。ネイティブの `dialog` はストーリーの DOM の中に残るので、`canvas` で足りる見込み）

## 入れるパッケージ

すべて devDependencies。版は 2026-12-03 時点の latest に固定の範囲（`^`）で入れる。

| パッケージ | 版 | 用途 | ライセンス |
|---|---|---|---|
| `storybook` | 11.0.1 | Storybook 本体（CLI・`storybook/test`） | MIT |
| `@storybook/vue3-vite` | 11.0.1 | Vue 3 + Vite のフレームワーク | MIT |
| `@storybook/addon-docs` | 11.0.1 | autodocs（Docs ページ） | MIT |
| `@storybook/addon-a11y` | 11.0.1 | axe-core による a11y チェック | MIT |
| `@storybook/addon-designs` | 13.0.0 | Figma のフレームの並置 | MIT |
| `@vitejs/plugin-vue` | 6.1.0（いま Nuxt が入れている版） | vue3-vite が SFC を読むためのプラグイン。vue3-vite は自分で足さなかったので入れた（自己レビュー参照） | MIT |

- 入れないもの: `@storybook/addon-vitest`・Playwright（Phase 7）、`eslint-plugin-storybook`（入れると lint のルールが増え、時間内に収めるため見送る。NEXT_ACTION に候補として書く）、react・react-dom（optional。要ると分かったら作業を止めて報告する）
- `pnpm` の `onlyBuiltDependencies` などで新たに許可が要る場合は、`pnpm-workspace.yaml` の差分を報告する

## 手順

1. 入れる・起動を確かめる（リスクを早めに潰す）
   - 上のパッケージを入れる。`package.json` に `"storybook": "storybook dev -p 6006"`・`"build-storybook": "storybook build"`
   - `.storybook/main.ts`: `framework: '@storybook/vue3-vite'`、`stories: ['../app/**/*.mdx', '../app/**/*.stories.ts']`、addons（docs・a11y・designs）、`storySorts`（トークン → 基本部品 → 組み合わせ）、`viteFinal`（`@tailwindcss/vite`、`resolve.alias` に `~` → `app/`、`#shared` → `shared/`。`@` は使っていないので足さない）
   - `.storybook/preview.ts`: `import '../app/assets/css/main.css'`、`<html lang="ja">` 相当（`document.documentElement.lang = 'ja'`）、背景を `surface-muted` に、`parameters.a11y.test: 'todo'`（Phase 7 で `error` に上げるか決める）
   - 型: `.storybook/tsconfig.json` を作り、ルートの `tsconfig.json` の references に足して `pnpm typecheck` の対象に入れる（ストーリーは `app/**` なので Nuxt の `tsconfig.app.json` で見られる）
   - BaseButton のストーリー1本で、Tailwind・フォント・別名が効くことを確かめる
2. トークンの見本: `app/stories/tokens/*.stories.ts`（または MDX）。`getComputedStyle(document.documentElement)` で `--color-*`・`--text-*`・`--radius-*`・`--shadow-*` を読んで並べる。色は名前・値・使う場所、文字はサイズと行の高さ、余白は Tailwind の `--spacing` の倍数で使う値（1・2・3・4・6・8・12）
3. 基本部品のストーリー（`app/components/base/*.stories.ts`、`title: '基本部品/BaseButton'` など）
   - 種類と状態を Controls で触れるようにし、Figma と同じ言葉（`variant`・`isDisabled` など）にする
   - フォームの部品は `id`・`isRequired`・`error`・`hint`・`isDisabled` の組み合わせ。`v-model` は `render` で `args` に戻す
   - BasePagination・BaseMultiSelect・BaseDialog の `play`
4. 組み合わせのストーリー（`app/components/inquiry/*.stories.ts`、`title: '組み合わせ/InquiryTable'` など）
   - ダミーデータは `app/components/inquiry/__fixtures__/`（架空の名前・会社・連絡先。生成した GraphQL の型で型を付ける）
   - InquiryTable: 既定・0件（BaseEmptyState と組み合わせ）・読み込み中・エラー（ページが組み合わせている形をストーリーの `render` で再現する）・375 の幅（viewport）
   - InquiryFilterBar: 既定・条件あり・375（絞り込みの画面）と `play`
   - InquiryResponseForm: 既定・`serverErrors`・`formError`・`isSaving`・完了（次の対応日が入力できない）と `play`。日付は今日からの相対で作る
   - InquiryTimeline・StatusBadge・PriorityBadge
5. Figma の並置: `parameters.design` に `docs/design.md` の URL を入れる。並べて見て、食い違いをメモする
6. a11y: 全ストーリーで Accessibility パネルを見る。critical・serious を直す（部品を直したら Phase 4・5 の動きを壊していないか、開発サーバーの画面でも確かめる）
7. `docs/design.md` の更新: figma-fixes の記録を「4. 部品の対応」「8. まだ無いもの」などへ整理して移す。Storybook との対応（ストーリーと Figma のフレームの表）と、Figma に無い部品の扱い、並置で見つけた食い違いを書く
8. 検証して自己レビュー・NEXT_ACTION を書く。コミットの対象とメッセージ案を出して止める

## 検証

- `pnpm storybook` を起動し、ブラウザ（アプリ内のブラウザ）で次を確かめる
  - サイドバーの3つの区分と並び。各部品の Docs ページが出る
  - `play` の 5 本が Interactions パネルで成功（スクリーンショット）
  - a11y パネルの Violations（全ストーリーを回し、件数を記録）
  - Design パネルに Figma のフレームが出る（ログインしていない場合の見え方も記録）
  - `getComputedStyle` で `font-family` が Noto Sans JP、`bg-primary` が `#1d5bbf`
- `pnpm build-storybook` が終了コード 0
- `pnpm typecheck`・`pnpm lint` が終了コード 0
- `git status` で、`storybook-static/`・秘密情報が対象に入っていないこと
- 部品を直した場合は、開発サーバーで一覧と詳細を開いて動きが変わっていないこと

## リスク

| リスク | 対策 |
|---|---|
| vue3-vite で Tailwind v4・別名・SFC が効かない | 手順 1 で BaseButton の1本で先に確かめる。だめなら `@vitejs/plugin-vue` を明示して足す |
| `useId` が Storybook で SSR 前提の値と違う | Storybook はクライアントだけで描くので、ID が一意であれば足りる。`label` と欄の結び付きを a11y パネルで確かめる |
| figma.com に届かない（回線の都合） | Design パネルが空でもストーリーと設定は書ける。届く回線で見直し、確かめられなかったことは NEXT_ACTION に書く |
| Figma の埋め込みに閲覧者のログインが要る | 見せるときはブラウザで Figma にログインしておく。README（Phase 9）に書く |
| 日付で `play` が日によって落ちる | 今日からの相対で作る。`play` は日付の欄を空のまま必須エラーだけを確かめる |

## 自己レビュー

### 完了条件ごとの結果

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| 起動とビルド | [x] | `pnpm storybook`（ポート 6006）で起動。`pnpm build-storybook` は終了コード 0（約 5 秒。500 kB を超えるチャンクの警告だけ）。`storybook-static` は `git check-ignore` で対象外 |
| `viteFinal` と `main.css` | [x] | BaseButton の computed style が `background-color: rgb(29, 91, 191)`（`#1d5bbf`）、`font-family: "Noto Sans JP Variable", …`、`font-size: 14px`、`border-radius: 6px`。body の背景は `surface-muted`。`<html lang="ja">` |
| 自動インポートに頼らない | [x] | `app/components`・`useResponseForm`・`app/utils` の2ファイル・`shared/utils` を grep し、`useRoute`・`useState`・`navigateTo`・`useAsyncData`・`NuxtLink`・`$fetch` の使用は無し。`computed`・`ref`・`watch`・`useId` を使うファイルはすべて `vue` から import している。`#shared/utils/*` と `~/utils/*` の関数（`formatDateTime`・`toOptions`・`formatFieldChange` など）は Storybook で描けている |
| 全コンポーネントのストーリーと Docs | [x] | `index.json` の docs エントリーが 20（基本部品 12、組み合わせ 6、トークン、画面/一覧）。ストーリーは 77。BaseButton・InquiryResponseForm の Docs に説明と props の表が出ることを確かめた |
| サイドバーの3区分 | [x] | `main.ts` の `storySorts: [{ order: ['トークン', '基本部品', '組み合わせ'] }]`。サイドバーがこの順に出ている |
| トークンの見本 | [x] | 「トークン / デザイントークン」の色・文字・余白・角丸・影。`main.css?raw` を `app/stories/tokens/themeTokens.ts` で読み、値を書き写していない（色 21・文字 6・角丸 4・影 2）。余白は `--spacing` の倍数の段（1・2・3・4・6・8・12）を `calc(var(--spacing) * n)` で描く |
| `play` | [x] | 6 本すべて Interactions パネルで PASS（計画の 5 本に InquiryTable の「件名を押す」を足した）。管理セッションの受け入れで、`build-storybook` の出力では BaseDialog の Esc の手順が Fail になると分かったので直した（下の「受け入れで直したこと」）。直したあと、`build-storybook` の出力を `python3 -m http.server`（`.claude/launch.json` の `storybook-static`、ポート 6007）で配信して開き、6 本すべて PASS を確かめた（プレビューの枠の幅 1280） |
| └ BasePagination | [x] | 9 ページ目で「次へ」→ `update:page(10)`、10 ページ目に `aria-current`、「次へ」が disabled |
| └ InquiryFilterBar | [x] | 種別「料金と契約」→ `update({ category: 'BILLING' })`。キーワード入力中は `update` 1 回のまま、「検索」で `update({ keyword: '領収書' })`。「条件をクリア」で `clear`、欄が既定に戻る |
| └ InquiryResponseForm | [x] | 対応中・担当者と次の対応日が空で保存 → 「入力内容を確かめてください（3 件）」、担当者・次の対応日・対応内容に `aria-invalid="true"`、担当者にフォーカス、`submit` は呼ばれない。要約のリンクで対応内容へフォーカス。未対応に戻して入力すると `submit` が 1 回 |
| └ BaseMultiSelect | [x] | 開く（`aria-expanded=true`）→ 2 つ選ぶ間は値を返さない → Esc で閉じ、ボタンにフォーカス、`update:modelValue(['open', 'waiting'])` が 1 回 |
| └ BaseDialog | [x] | 開くと見出しにフォーカス、閉じるボタンで `update:open(false)` と開いたボタンへのフォーカスの戻り。Esc は `play` では `dialog.close()`（ブラウザが Esc で行うのと同じ閉じ方）で代え、フォーカスの戻りと、もう一度開けること（`open` が false に戻っている）を確かめる。本物の Esc キーは、配信したビルドのストーリーの iframe で手で押し、dialog が閉じて「絞り込みを開く」にフォーカスが戻り、もう一度開けることを確かめた |
| 状態のストーリー | [x] | InquiryTable の「状態: 0件／読み込み中／読み込みのエラー」、InquiryResponseForm の `isSaving`・`formError`・`serverErrors`（欄に結び付くものと付かないもの）・完了 |
| 日付 | [x] | `app/stories/dates.ts` の `daysFromToday`・`dateTimeFromToday` で今日（東京）からの相対で作る。`play` は日付の欄を空のまま必須エラーを確かめるので、日によって結果が変わらない |
| a11y | [x] | axe-core 4.14.1（アドオンと同じ版）を全 77 ストーリーに 1280 の幅で、組み合わせ・Pagination・Dialog・MultiSelect の 40 ストーリーに 375・768 の幅で当てた（アドオンと同じく `region` は無効）。375 の InquiryTable のカードで serious の `label-content-name-mismatch`（6 件 × 8 ストーリー）が出たので直し、0 件になった。アドオンのパネルでも Violations 0 を確かめた（Inconclusive は `color-contrast` だけ） |
| designs アドオン | [x] | Design パネルに Figma の埋め込みが出ることを、Button・TextField・一覧 1280 で確かめた（アプリ内のブラウザは Figma にログイン済み）。ほかに Badge・Badge の対応・トークン 3 つ・FilterBar・Table・ResponseForm・画面/一覧 4 幅に付けた |
| 食い違いの記録 | [x] | 決まっていないもの（エラーの文の太さ、`color/danger-hover` の並び）は `design.md` の「9. まだ無いもの・決めていないこと」に書いた。見つけたものの一覧はこのプランの「並べて見つけた食い違い」 |
| figma-fixes の移し替え | [x] | いま正しい内容は `design.md` の「4. 部品の対応」（TextField の `error`・並び・必須の印・Button の高さ）、「7. Figma MCP の使い方」（書き込むときの注意）、「9. まだ無いもの・決めていないこと」に反映した。直した作業の記録はこのプランの「Figma の手直しの記録」に置いた。Figma に無い部品の扱いは「8. Storybook との対応」の表 |
| スクリプト | [x] | `storybook`（`storybook dev -p 6006`）、`build-storybook`（`storybook build`） |
| typecheck・lint | [x] | どちらも終了コード 0。ストーリーは `app/**` なので Nuxt の `tsconfig.app.json` に入り、途中で `onClick` の誤りを型チェックが見つけた。`.storybook/*.ts` は `.storybook/tsconfig.json` を作ってルートの references に足し、`vite` の import の誤りを型チェックが見つけた |
| 秘密情報 | [x] | Figma は `type: 'figma'` の埋め込みだけで、アクセストークンを使っていない。新しく秘密情報を置くファイルは無い |
| 自己レビュー・NEXT_ACTION | [x] | この節と下の節 |

### 決めたこと・変えたこと

- **`@vitejs/plugin-vue` を入れた**: `@storybook/vue3-vite` 11.0.1 の preset を読むと、テンプレートのコンパイルと docgen のプラグインだけを足し、SFC のプラグインは足さない。Nuxt は `vite.config` を持たないので、`viteFinal` で Nuxt と同じ 6.1.0 を足した
- **`viteFinal` で `mergeConfig` を使わない**: `vite` は Nuxt を通した間接の依存で、`.storybook/main.ts` から import すると型チェックで解決できなかった。`vite` を直接の依存に足す代わりに、plugins と `resolve.alias` を手で足した（別名は配列とオブジェクトの両方の形に対応）
- **CSF3 で書いた**: Storybook 11 の推奨は CSF 4 だが、`CLAUDE.md` の「CSF3」に合わせた
- **InquiryTable の 375 のカードを直した**: カード全体を `a` で包み、件名を `aria-labelledby` にしていた形が、axe の `label-content-name-mismatch`（serious、WCAG 2.5.3）に当たった。リンクの中身を件名だけにし、`a::after` をカードいっぱいに広げる形にした。カードの件名の外を押しても詳細へ移ること、Tab のフォーカスの輪がカード全体に出ること、開発サーバーの一覧（375）でもカードを押して詳細へ移り、戻るで一覧に戻ることを確かめた。`design.md` の一覧の説明も直した
- **画面の組み合わせのストーリーを足した**: Figma の一覧のフレームと見比べるため、「組み合わせ / 画面 / 一覧」を足した（ページと同じ部品を、API と URL を除いて並べたもの）
- **Figma の URL は `app/stories/figma.ts` に集めた**: `design.md` の表と同じ内容。ストーリーには名前（`figmaDesign('button')`）で渡す
- **ストーリーのダミーデータは `app/stories/fixtures/` に置いた**: `app/components/` に `.ts` を置くと Nuxt が部品として登録しうるため。型は生成した GraphQL の型から取る

- **`design.md` には作業の記録を書かない**: チームで読む文書には、いま正しい内容と、まだ決めていないことだけを書く。日付つきの記録（並べて見つけた食い違い、Figma の手直し）はこのプランに置いた。あわせて、前の Phase から残っていた日付や回数の記録（トークンの一致件数、コントラスト比の計算日、`use_figma` の使用回数、管理セッションへの申し送り）も `design.md` から外した
- **`design.md` からプランへのリンクを外した**: プランは第三者が読むものではないため。読む人に要る内容（コントラスト比の計算のしかた、モバイルの詳細の並びの理由）は本文に書いた。Phase 名を使った経緯の書き方も外した
- **画面幅は「PC・タブレット・モバイル」の呼び名で書く**: `design.md` の「5. 画面幅」に、呼び名と画面幅・Tailwind・Figma のフレーム・Storybook の viewport の対応表を置いた。Figma のフレームの名前は幅の数字のまま。Storybook のストーリーと viewport の表示名も「モバイル（375）」「タブレット（768）」にそろえた（ストーリーの ID は export の名前なので変わらない）

### 並べて見つけた食い違い

| 部分 | コード | Figma | 扱い |
|---|---|---|---|
| フォームのエラーの文 | 太字（`text-xs font-bold`、TextField・Select・Textarea・DatePicker） | 標準（`text/xs/regular`） | 未定。`design.md` の「9」に書いた |
| 対応内容の文字数 | 「0 / 2000」を出す | 無い | Figma には足さない（`design.md` の「Figma に無い部品の扱い」） |
| `color/danger-hover` の並び | — | Variables の末尾（`radius/full` の後ろ） | ユーザーが Figma の画面で動かす。`design.md` の「9」に書いた |
| TextField の `error` プロパティ | `error` を渡すとエラーの文が出る | 部品に `error#24:0` を足した | 並置で形がそろっていることを確かめた |

### Figma の手直しの記録（Phase 5 のあと）

`docs/local/2026-12-03-figma-fixes.md` の要約。Figma MCP（`use_figma`）で直した。

- `color/danger-hover`（`#8f1c13`、WEB の構文 `var(--color-danger-hover)`）を Variables に足し、Button の danger・hover（`4:26`）の塗りに結び付けた
- 詳細 375（`12:225`）の件名ブロックに、ページ内リンク「対応の入力へ移動 ↓」を足した。768 以上では出さない
- TextField の部品（`4:71`）の error の形を、ラベル → 欄 → 補足 → エラーの並びにし、TEXT プロパティ `error` を足した
- 「必須」とだけ書いた補足をなくし、必須はラベルの「*」（`color/danger`）で示すようにした。隠した補足は `visible=false` で、消してはいない
- ユーザーが一覧・詳細の 1280 で補足とプレースホルダーを直したので、ほかの幅（1024・768・375・375 絞り込み・1280 入力エラー）を同じ文にそろえた
- 入力エラーの 1280（`12:324`）で、担当者と次の対応日のラベルに「*」を付けた
- つまずいたこと: figma.com の 443 番に接続できないことがあった（回線を変えた）。`setBoundVariableForPaint` で結び付けた文字の色が黒のまま描かれた（値を入れた塗りで結び付け直して直した）。Variables の並びは API で変えられない

### つまずいたこと

- **開発中に新しいストーリーを足すと、そのファイルだけにある Tailwind のクラスが CSS に出ない**: トークンの見本の `h-16` などが効かなかった。Storybook を起動し直すと出た。`build-storybook` では起きない。新しいファイルを足したら起動し直す
- **pnpm が `minimumReleaseAgeExclude` を自動で足した**: Storybook 11.0.1（2026-12-02 公開）などが pnpm の公開からの経過日数の制限にかかり、`pnpm-workspace.yaml` に除外が 6 件足された。Storybook の公式のパッケージで、designs アドオン 13 が Storybook 11 を要るので、このまま残した。コミットするかは判断してほしい（NEXT_ACTION）
- **非表示のアプリ内ブラウザでは、ページの中で回す一括の a11y チェックがほとんど進まなかった**: Playwright のブラウザで回した
- **Pagination と FilterBar の `play` は幅に依存する**: 番号のボタンと種別の欄は 768px 以上で出るので、ストーリーに `globals: { viewport: { value: 'pc1280' } }` を付けた。viewport はプレビューの枠より広くならないので、枠が狭いと Fail になる（管理セッションの受け入れで分かった）。ストーリーにコメントで書いた。Phase 7 で Vitest のブラウザの幅を決める

### 受け入れで直したこと

- **BaseDialog の `play` の Esc**: `userEvent.keyboard('{Escape}')` は本物でないキーイベントで、ネイティブの `dialog` が閉じない環境がある（`storybook dev` では PASS、`build-storybook` の出力では Fail）。部品は Esc でブラウザが閉じたときの `close` のイベントを受けるだけなので、`play` ではブラウザと同じく `dialog.close()` で閉じ、そのあとの動き（開いたボタンへのフォーカスの戻り、`update:open(false)` が返って開く側の値が false に戻っていること）を確かめる形にした。`update:open(false)` は、直前の手順でも `false` が返っているので呼び出しの記録では見分けられない。もう一度開けることで確かめた。`cancel` のイベントを送る案は、本物でない `cancel` では dialog が閉じず、部品も `cancel` を受けていないので取らなかった
- **ほかの `play` のキー操作**: BaseMultiSelect の Esc は部品の `@keydown.esc` で処理するので、本物でないキーでも同じ動きになる。ほかは `userEvent.type`・`click`・`selectOptions` だけで、ネイティブの動きに頼る箇所は無い
- **表示名**: BasePagination の「375 の幅」を「モバイル（375）」にした（ほかの表示名と同じ呼び名）

### 変えたファイル

- 新規: `.storybook/main.ts`・`preview.ts`・`tsconfig.json`、`app/components/base/*.stories.ts`（12）、`app/components/inquiry/*.stories.ts`（6）、`app/stories/`（`figma.ts`・`dates.ts`・`fixtures/inquiries.ts`・`tokens/themeTokens.ts`・`tokens/Tokens.stories.ts`・`screens/InquiryListScreen.stories.ts`）、このプラン
- 変更: `package.json`・`pnpm-lock.yaml`・`pnpm-workspace.yaml`（自動で足された除外）、`tsconfig.json`（references）、`.claude/launch.json`（`storybook` と、ビルドを配信する `storybook-static` の起動設定）、`app/components/inquiry/InquiryTable.vue`（375 のカード）、`docs/design.md`

## NEXT_ACTION

### コミット

コミットはしていない。対象とメッセージ案は次のとおり。`docs/plans/2026-12-03-overall-plan.md` は管理セッションの変更なのでステージしない。

```bash
git add .storybook app/stories app/components/base/*.stories.ts app/components/inquiry/*.stories.ts app/components/inquiry/InquiryTable.vue docs/design.md docs/plans/2026-12-03-phase6-storybook.md package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json .claude/launch.json
```

```
Phase 6: Storybook 11 と Figma の並置を追加

- @storybook/vue3-vite で Storybook 11 を動かす（viteFinal で plugin-vue・Tailwind・別名を足す）
- 全コンポーネントの CSF3 ストーリーと autodocs、トークンの見本、サイドバーの3区分
- play 6 本（Pagination・MultiSelect・Dialog・FilterBar・ResponseForm・Table）
- designs アドオンで Figma のフレームを並べる
- a11y: 375 の一覧のカードをリンクの名前と見えている文字が一致する形に直した
- docs/design.md に Storybook との対応と Figma に無い部品の扱いを書き、作業の記録を外していま正しい内容だけにした

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

### 判断してほしいこと

- `pnpm-workspace.yaml` の `minimumReleaseAgeExclude`（Storybook 11.0.1 関係の 6 件）をコミットするか。外すと、公開から日が浅いあいだ `pnpm install` が止まる
- フォームのエラーの文の太さ（コードは太字、Figma は標準）をどちらにそろえるか
- `docs/local/2026-12-03-figma-fixes.md` は要約をこのプランに、いま正しい内容を `design.md` に移したので、消してよいか（git に入っていないので、消すかどうかは手元だけの話）

### 次の Phase への申し送り

- Phase 7: `npx storybook add @storybook/addon-vitest` で `play` を Vitest から走らせる。設定は `preview.ts` に集めてある（`a11y.test: 'todo'`。違反で落とすなら `'error'`）。viewport を付けたストーリー（Pagination の「次へ」、FilterBar・Table の PC 幅）が Vitest のブラウザでも同じ幅で描かれるか確かめる。`app/stories/tokens/themeTokens.ts` の `parseThemeTokens` と `app/stories/dates.ts` もテストの候補
- Phase 7: 今回の a11y の一括チェックは手で回した（Playwright と axe-core）。addon-vitest を入れると a11y も Vitest で走るので、それに置き換える
- Phase 8: CI で `pnpm build-storybook` も回すか決める（約 5 秒）
- Phase 9: README に、Storybook の起動、Design パネルを見るには Figma へのログインが要ること、開発中に新しいストーリーを足したら起動し直すことを書く

### 残った課題・確かめられなかったこと

- Design パネルは Button・TextField・一覧 1280 の3つで見た。ほかのフレームは URL を `design.md` の表と突き合わせただけで、画面では開いていない
- Figma にログインしていないブラウザで Design パネルがどう見えるかは確かめていない
- `eslint-plugin-storybook`（MIT、11.0.1）は入れていない。ストーリーの書き方の誤り（`play` の `await` 漏れなど）を lint で見つけたくなったら足す
