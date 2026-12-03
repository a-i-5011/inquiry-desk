# Phase 1: 雛形

## 概要

[全体プラン](2026-12-03-overall-plan.md) の Phase 1。中身のない、起動するアプリを作る。

- Nuxt 4.7 系（`app/` 構成）、TypeScript 5.9 系、Tailwind CSS v4（`@tailwindcss/vite`）、`@nuxt/eslint`（stylistic 有効）、vue-tsc を pnpm で入れる
- デザイントークンを `app/assets/css/main.css` の `@theme` に置く。Tailwind の既定の色・文字サイズ・角丸・影は消し、意味で名付けた値だけにする
- 画面の外枠（ヘッダー・スキップリンク・`main`）、ログイン中のスタッフ（`useCurrentStaff`）、仮の `/inquiries`、`/` からのリダイレクトを作る
- GraphQL・Storybook・Vitest は入れない（Phase 2・6・7）

## 完了条件

- [x] `pnpm dev` で起動し、`/` を開くと `/inquiries` に移る
- [x] `/inquiries` にヘッダー（アプリ名・ログイン中のスタッフの名前）と見出し（`h1`「問い合わせ一覧」）が出る
- [x] スキップリンクが最初の Tab で現れ、押すと `main` に移る
- [x] `pnpm typecheck` が通る
- [x] `pnpm lint` が通る（stylistic を含む）
- [x] `package.json` に `dev`・`build`・`typecheck`・`lint`・`lint:fix` がある
- [x] 入れたバージョンが Nuxt 4.7 系・TypeScript 5.9 系・Tailwind v4 系である
- [x] トークンが `@theme` にあり、Tailwind の既定の色・文字サイズ・角丸・影が `initial` で消えている（`bg-blue-500` などが効かない）
- [x] 文字色と背景色の組み合わせが WCAG AA（通常の文字 4.5:1、大きい文字と UI の部品 3:1）を満たす。計算した比を記録する
- [x] コンポーネントとページで任意の値（`text-[13px]`、`bg-[#123456]` など）を使っていない
- [x] `useCurrentStaff` が `useState` で架空のスタッフ1名を返す
- [x] `.claude/launch.json` に dev サーバーの起動設定がある
- [x] 秘密情報を含むファイルを作っていない・ステージしていない

## 背景

- 全体プランの「バージョンと構成の判断」に従う。TypeScript を 5.9 系に留めるのは、vue-tsc が TypeScript の JS API に依存し、7 系（ネイティブ版、npm の latest は 7.0.2）と合わないため
- Storybook は `@storybook/vue3-vite` で動かす（Phase 6）。今回作るレイアウトや部品も、Nuxt の自動インポートに頼る範囲をページとレイアウトに留める
- 前回の試行で分かっていること
  - pnpm 12 は依存のビルドスクリプトを既定で止める。`pnpm approve-builds esbuild` で許可し、`pnpm-workspace.yaml` の `allowBuilds` に記録する
  - `nuxt.config.ts` の `app.head.titleTemplate` に関数は書けないので、`app.vue` の `useHead` に置く
  - `@nuxt/eslint` は `nuxt.config.ts` のキーの順番も見る（`pnpm lint:fix` で直る）
- 前回の `node_modules` と `.nuxt` が残っている。どちらも git の対象外。消すかどうかはユーザーに確認する（消さない場合は `pnpm install` で上書きする）

## 手順

1. 依存を入れる（バージョンを明示する）
   - `nuxt@~4.7.1`、`vue`、`vue-router`
   - 開発用: `typescript@~5.9.3`、`vue-tsc@^3`、`tailwindcss@^4.3`、`@tailwindcss/vite@^4.3`、`@nuxt/eslint@^1.17`、`eslint`
   - `pnpm approve-builds` でビルドを許可するものを選ぶ
2. 設定ファイル
   - `nuxt.config.ts`: `compatibilityDate`、`modules: ['@nuxt/eslint']`、`css: ['~/assets/css/main.css']`、`vite.plugins: [tailwindcss()]`、`eslint.config.stylistic: true`、`app.head`（`lang="ja"`）、`routeRules` で `/` → `/inquiries` のリダイレクト
   - `tsconfig.json`: Nuxt 4 の参照形式（`.nuxt/tsconfig.*.json`）
   - `eslint.config.mjs`: `withNuxt()`
   - `package.json` のスクリプト: `dev`・`build`・`generate`・`preview`・`postinstall`（`nuxt prepare`）・`typecheck`（`nuxt typecheck`）・`lint`（`eslint .`）・`lint:fix`
3. トークン（`app/assets/css/main.css`）
   - `@import "tailwindcss";` のあと `@theme` で `--color-*: initial`、`--text-*: initial`、`--radius-*: initial`、`--shadow-*: initial` を書き、意味で名付けた値を置く
   - 色: `surface`、`surface-muted`、`surface-raised`、`border`、`border-strong`、`text`、`text-muted`、`text-inverse`、`primary`、`primary-hover`、`primary-subtle`、`danger`、`danger-subtle`、`success`、`success-subtle`、`warning`、`warning-subtle`、`info`、`info-subtle`、`focus`
   - 文字サイズ: `xs`〜`2xl`（行の高さも併せて定義）
   - 角丸: `sm`・`md`・`lg`・`full`。影: `sm`・`md`
   - 余白は Tailwind の `--spacing` の倍数をそのまま使う（任意の値を書かずに済むため）
   - コントラスト比は、色の値から計算するスクリプトを scratchpad で回して確かめる
4. 画面の外枠
   - `app/app.vue`: `useHead` で `titleTemplate`（`%s | 問い合わせ管理`）、`<NuxtLayout><NuxtPage /></NuxtLayout>`
   - `app/layouts/default.vue`: スキップリンク（`#main-content` へ。フォーカス時に表示）、`header`（アプリ名を `/inquiries` へのリンクに、右側にログイン中のスタッフ）、`main id="main-content" tabindex="-1"`
   - `app/composables/useCurrentStaff.ts`: `useState('currentStaff', () => ({ id: 'staff-01', name: '<架空の名前>' }))`。型は `{ id: string, name: string }`（Phase 2 で生成した `Staff` 型に寄せる）
   - `app/pages/inquiries/index.vue`: `useHead({ title: '問い合わせ一覧' })`、`h1` と、Phase 4 で中身を作る旨の仮の文
5. `.claude/launch.json` に `pnpm dev`（ポート 3000）を置く
6. `pnpm lint:fix` → `pnpm lint` → `pnpm typecheck`
7. ブラウザで確かめる（検証の節）
8. 自己レビュー・つまずいたこと・NEXT_ACTION をこのファイルに書く。コミットはユーザーの確認後、Phase 1 のファイルだけをステージする

## 検証

- `pnpm dev` → ブラウザで `/` を開き、URL が `/inquiries` になり、ヘッダーと `h1` が出る
- Tab を1回押してスキップリンクが見え、Enter で `main` にフォーカスが移る
- `bg-blue-500` のような既定のクラスを一時的に書いても色が付かないこと（確かめたら戻す）、またはビルドした CSS に既定の色の変数が無いことを確かめる
- コントラスト比を計算し、表にしてこのファイルに残す
- `pnpm typecheck`、`pnpm lint` の結果
- `grep -rE '\w-\[' app/` で任意の値が無いこと
- `git status` で、ステージするものに秘密情報が無いこと

## 自己レビュー

| 完了条件 | 結果 | 根拠 |
|---|---|---|
| `pnpm dev` で起動し、`/` が `/inquiries` に移る | [x] | ブラウザで `http://localhost:3000/` を開き、`location.pathname` が `/inquiries` になった（`nuxt.config.ts` の `routeRules`） |
| ヘッダーと `h1` が出る | [x] | アクセシビリティツリーに `banner`（リンク「問い合わせ管理」、「ログイン中のスタッフ: 山田 花子」）と `heading「問い合わせ一覧」` があり、タイトルは「問い合わせ一覧 \| 問い合わせ管理」 |
| スキップリンク | [x] | Tab 1回で「本文へ移動」が左上に現れ、Enter で `document.activeElement.id` が `main-content` になった |
| `pnpm typecheck` | [x] | エラーなしで終了 |
| `pnpm lint` | [x] | エラーなしで終了（`eslint.config.stylistic: true`） |
| スクリプト | [x] | `dev`・`build`・`generate`・`preview`・`postinstall`・`typecheck`・`lint`・`lint:fix`。`pnpm build` も通った |
| バージョン | [x] | nuxt 4.7.1、typescript 5.9.3、tailwindcss / @tailwindcss/vite 4.3.5、@nuxt/eslint 1.17.0、eslint 10.16.0、vue-tsc 3.3.14、vue 3.5.46、vue-router 5.6.0 |
| 既定値が消えている | [x] | `main.css` を Tailwind の `compile()` に通し、`bg-blue-500`・`text-4xl`・`rounded-xl`・`shadow-lg` が生成されず、`bg-primary`・`text-sm`・`rounded-md`・`shadow-sm` は生成されることを確かめた |
| コントラスト比 | [x] | 下の表。すべて基準を満たす |
| 任意の値を使っていない | [x] | `grep -rnE '[a-z]-\[' app/` が0件 |
| `useCurrentStaff` | [x] | `useState<CurrentStaff>('currentStaff', ...)` で架空の「山田 花子」（`staff-01`）を返す |
| `.claude/launch.json` | [x] | `dev`（`pnpm dev`、ポート 3000）。この設定でプレビューを起動して確かめた |
| 秘密情報 | [x] | 新しく作ったのは設定・ソース・ロックファイル・プランだけ。`.env` などは作っていない |

### コントラスト比（WCAG 2.x の相対輝度で計算）

| 前景 | 背景 | 比 | 基準 |
|---|---|---|---|
| text | surface | 15.93 | 4.5 |
| text | surface-muted | 14.59 | 4.5 |
| text-muted | surface | 7.54 | 4.5 |
| text-muted | surface-muted | 6.90 | 4.5 |
| primary | surface | 6.36 | 4.5 |
| primary-hover | surface | 8.41 | 4.5 |
| text-inverse | primary | 6.36 | 4.5 |
| text-inverse | primary-hover | 8.41 | 4.5 |
| primary | primary-subtle | 5.49 | 4.5 |
| danger | surface | 6.57 | 4.5 |
| danger | danger-subtle | 5.75 | 4.5 |
| text-inverse | danger | 6.57 | 4.5 |
| success | surface | 5.90 | 4.5 |
| success | success-subtle | 5.20 | 4.5 |
| warning | surface | 6.33 | 4.5 |
| warning | warning-subtle | 5.64 | 4.5 |
| info | surface | 6.59 | 4.5 |
| info | info-subtle | 5.74 | 4.5 |
| border-strong | surface | 4.66 | 3（UI の部品） |
| border-strong | surface-muted | 4.26 | 3（UI の部品） |
| focus | surface | 6.36 | 3（UI の部品） |
| focus | surface-muted | 5.82 | 3（UI の部品） |

`border` は区切り線などの飾りに使う前提で、3:1 を求めていない。入力欄の枠のように操作の手がかりになる線には `border-strong` を使う。

### プランから変えた点

- `--color-transparent` と `--color-current` を足した。`--color-*: initial` で `bg-transparent`・`text-current` も消えるため、部品で使う見込みのあるこの2つだけ戻した
- `--font-sans` を日本語のフォント優先で定義した（プランに無かったが、既定の欧文フォントでは和文の表示が環境で揺れるため）
- 本文の既定の背景は `surface-muted`、ヘッダーは `surface` にした

## つまずいたこと

- `rm -rf node_modules .nuxt` は権限で止められたので、ユーザーが手で消した
- pnpm 12 が esbuild のビルドスクリプトを止めた。前回の知見どおり `pnpm approve-builds esbuild` で許可し、`pnpm-workspace.yaml` の `allowBuilds` に記録された
- `nuxt.config.ts` は最初から `@nuxt/eslint` の期待する順番で書いたので、`lint:fix` での並べ替えは起きなかった
- `--color-*: initial` を書くと Tailwind の変数は使われたものだけが CSS に出るため、ブラウザで `--color-blue-500` が空でも「消えた」証拠にならない。Tailwind の `compile()` にクラスを渡して、生成されないことで確かめた

## NEXT_ACTION

- コミット: ユーザーの確認後、Phase 1 のファイル（`.claude/launch.json`、`app/`、`docs/plans/2026-12-03-phase1-scaffold.md`、`eslint.config.mjs`、`nuxt.config.ts`、`package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`tsconfig.json`）だけをステージする
- Phase 2 への申し送り
  - `useCurrentStaff` の `CurrentStaff` 型は仮。codegen の `Staff` 型ができたら置き換え、ID（`staff-01`）と名前をダミーのスタッフ一覧の1人と揃える
  - `shared/` を使うときは Nuxt 4 の `shared/` 自動インポートの範囲（`shared/utils`、`shared/types`）を確かめる。`tsconfig.json` は `.nuxt/tsconfig.shared.json` を参照済み
  - 新しい依存でビルドスクリプトが要るもの（例: `@parcel/watcher`）が出たら `pnpm approve-builds` で許可する
- Phase 3（Figma）への申し送り: Variables は `main.css` の `@theme` の名前（`color/surface`、`color/text-muted` など）と値をそのまま写す
- Phase 6 への申し送り: レイアウトの `NuxtLink` と `useCurrentStaff` は Nuxt に依存する。Storybook に出すのは基本部品と組み合わせだけにし、レイアウトは出さない前提
- 確かめていないこと: 1024px 幅での表示（中身がまだ無いため Phase 4 で確かめる）、Safari・Edge での表示
