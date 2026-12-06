# inquiry-desk

スタッフが問い合わせを受けて対応する、業務用の問い合わせ管理画面のサンプル。
Nuxt4 のアプリに、Storybook によるデザインシステムの運用、Figma との突き合わせ、自動テスト、CI、デプロイを一通り載せる。

## 概要

### 画面

| 画面 | パス | 中身 |
|---|---|---|
| 問い合わせ一覧 | `/inquiries` | テーブル（受付日・件名・種別・優先度・対応状況・担当者）。ページネーション、絞り込み（対応状況・種別・担当者・キーワード）、並び替え。条件はすべて URL のクエリと連動する |
| 詳細・対応入力 | `/inquiries/[id]` | 問い合わせ内容、対応履歴（時系列）、対応の入力フォーム（対応状況・優先度・担当者・対応内容・次の対応日）。保存して一覧へ戻ったとき、一覧の条件が残っている |
| 新規登録（任意） | `/inquiries/new` | 電話で受けた問い合わせを手で登録する。フォーム部品を使い回す |

### API（GraphQL のモック）

- エンドポイントは `POST /api/graphql` の1つ。`server/api/graphql.ts` に graphql-yoga を載せる
- スキーマは `server/graphql/schema.graphql` を正とする。中身は `docs/requirements.md` の「6. API」
- 主な操作: `inquiries`（一覧）、`inquiry(id)`（詳細）、`staffMembers`、`addResponse`（対応の追加）
- データはダミーで約100件。氏名・会社名・連絡先はすべて架空のもの

### 技術

- Nuxt4（`app/` ディレクトリ構成）、TypeScript、Composition API
- Tailwind CSS v4（トークンは CSS の `@theme` に置く）
- GraphQL: graphql-yoga（サーバー）、GraphQL Code Generator の client preset（型の生成）。クライアントのライブラリは入れない
- Storybook 11（`@storybook/vue3-vite`）: CSF3、Controls、自動 Docs、`play` 関数、a11y アドオン、designs アドオン（Figma）
- Vitest。ロジックのテストは Node の環境で動かし（`~`・`#shared` の別名だけを足す）、Storybook のストーリーと `play`・a11y のチェックは `@storybook/addon-vitest` で Vitest のブラウザモード（Playwright の Chromium）から実行する。Nuxt の環境が要るテスト（`useRoute` を使う composable やページ）を書くときに `@nuxt/test-utils` を足す
- GitHub Actions: push と pull request のたびに型チェック・lint・テスト・ビルド（`ci.yml`）。`staging`・`main` への push では、CI が通ったらデプロイする（`deploy.yml`）
- デプロイ先: アプリは Cloudflare Workers（Nitro の `cloudflare_module` プリセット、設定は `wrangler.jsonc`）。`main` が本番、`staging` は Workers のバージョンを別名 `staging` で出し、Cloudflare Access で見る人を限る。Storybook は `main` から GitHub Pages
- 入れないもの: Pinia、Apollo や urql などの GraphQL クライアント、E2E（Playwright）、データベースなどの永続化（データはサーバーのメモリに置くモックのまま）

## 決めたこと

- **Storybook は Nuxt 連携モジュールを使わず `@storybook/vue3-vite` で動かす**: 2026-12 時点で `@storybook-vue/nuxt` は Storybook 10 までしか対応せず、designs アドオンの最新版は Storybook 11 を要求するため。その代わり、コンポーネントは Nuxt の自動インポート（`useRoute`、`useAsyncData`、`NuxtLink` など）に頼らず、props と emit だけで完結させる
- **Pinia は入れない**: サーバーのデータを二重に持たないため、また一覧の条件を URL と食い違わせないため
- **API は GraphQL、クライアントのキャッシュは持たない**: スキーマを先に決め、型を生成して画面とサーバーの食い違いを型チェックで見つけるため。Apollo や urql の正規化キャッシュはサーバーのデータを二重に持つことになるので入れず、`$fetch` で送る薄い関数（`gqlFetch`）と `useAsyncData` で取る
- **ブランチは「作業ブランチ → `staging` → `main`」の一方向にし、どちらへのマージも PR で行う**: 本番に出す前に、ステージングで同じものを確かめるため。`main` への PR の元が `staging` かは、ルールセットに無いので CI の「Branch flow」で確かめる。作業ブランチは `staging` から `feature/<実装内容>` で切る。緊急対応のときだけ、`main` から `hotfix/<対応内容>` を切り、`main` と `staging` の両方へ PR でマージする
- **デプロイは GitHub Actions から行い、Cloudflare の Git 連携は使わない**: CI が通ったものだけを出すため。API トークンは GitHub の Environments（`staging`・`production`）に置き、使えるブランチを限る。`pull_request_target` は使わない。コードの外にある設定と手順は `docs/deploy.md`
- **プランは `docs/plans/` に置き、コミットする**: 作業の経緯を見せる材料にするため。個人設定の「`docs/local/plans/` に置く」はこのプロジェクトでは適用しない
- **`docs/local/` は git に入れない置き場にする**: 下書き・作業メモ・調べたことの控えなど、そのままでは見せないものを置く。残す価値があるものは、整理してから `docs/` の適切な場所（`docs/plans/`、`docs/design.md` など）へ移してコミットする。理由: 整理前のものを履歴に混ぜず、コミットした文書だけを正として読めるようにするため

## 状態の持ち方

| 種類 | 置き場所 |
|---|---|
| 一覧のページ・絞り込み・並び替え | URL のクエリ |
| サーバーのデータ | `useAsyncData` + `gqlFetch`（GraphQL） |
| フォームの入力中の値 | ページかコンポーネントの中（composable） |
| 全体で使う少しの値（ログイン中のスタッフなど） | `useState` |

## コンポーネントの約束

### 3層と置き場所

| 層 | 置き場所 | 例 |
|---|---|---|
| トークン | `app/assets/css/main.css` の `@theme` | 色・余白・文字サイズ・角丸 |
| 基本部品 | `app/components/base/` | Button、TextField、Textarea、Select、DatePicker、Badge、Pagination、EmptyState、LoadingState |
| 組み合わせ | `app/components/inquiry/` | FilterBar、InquiryTable、InquiryTimeline、ResponseForm |

- 基本部品は業務の言葉（問い合わせ・対応状況など）を知らない。業務の言葉を持つものは組み合わせの層に置く
- ページ（`app/pages/`）は API の呼び出しと URL の読み書きを受け持ち、表示は組み合わせの部品に任せる

### GraphQL

- クエリと mutation は `app/graphql/` に置き、`pnpm codegen` で型を生成する。生成物（`app/graphql/generated/`）は手で編集せず、コミットする
- 結果や変数の型は生成した型を使う。手で型を書いたり、`any` や `as` で受けたりしない
- スキーマかクエリを変えたら、同じ変更で `pnpm codegen` を走らせる
- 入力チェックのエラーは GraphQL のエラーにせず、mutation の結果（`fieldErrors`）で返す。予期しないエラーは中身を隠す

### 命名

- コンポーネントはパスカルケース。基本部品は `Base` で始める（`BaseButton.vue`）
- composable は `use` で始め、1ファイル1つ（`useInquiryQuery.ts`）
- 真偽値の props は `is` / `has` で始める。イベントは `update:xxx` か動詞（`submit`、`change`）

### スタイル

- トークンにある値だけを使う。`text-[13px]`、`bg-[#123456]` のような任意の値を書かない
- 足りない値は、まずトークンに足してから使う

### アクセシビリティ

- 役割に合った要素を使う（押すものは `button`、移動は `a`）。`div` にクリックを付けない
- 入力欄には必ず `label` を結び付ける。エラーは `aria-invalid` と `aria-describedby` で欄に結び付ける
- キーボードだけで操作できること。フォーカスの見た目を消さない
- 保存後や絞り込み後など、画面の内容が変わったらフォーカスの移動か読み上げ（`aria-live`）を考える
- 色だけで状態を伝えない（Badge は文字も出す）

### ストーリーとテスト

- コンポーネントを足したら、同じ変更でストーリー（`*.stories.ts`、CSF3）を書く。Docs を出すため `tags: ['autodocs']` を付ける
- 操作のあるコンポーネントには `play` 関数でインタラクションテストを書く
- ロジック（composable、入力チェック、日付の整形）には Vitest のテストを書く
- a11y アドオンで違反が出たら、直してから終える

## 守ること

- データはすべてダミー。実在の人・会社・連絡先は使わない
- 特定の企業の名前・ロゴ・配色は使わない。一般的な問い合わせ管理として作る
- `.env`、`.claude/settings.local.json`、Figma のアクセストークンはコミットしない
- バージョンごとのやり方（Storybook のテストの仕組み、Figma MCP など）は、入れたバージョンの公式ドキュメントで確かめる
- README の「ロードマップ」にある項目を実装したら、同じ PR でロードマップから消す。新しく予定に入れたものは足す
- 作業はプランから始める。`docs/plans/YYYY-MM-DD-<題名>.md` に、概要・完了条件（チェックリスト）・手順・検証を書き、終わったら自己レビューと NEXT_ACTION を追記する
