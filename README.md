# inquiry-desk

スタッフが問い合わせを受けて対応する、業務用の問い合わせ管理画面のサンプル。
Nuxt のアプリに、GraphQL のモック API、Storybook、Vitest、GitHub Actions の CI を載せている。使っているものと版は `package.json` にある。

データはすべてダミー。人・会社・連絡先は架空のもの。

## 公開先

| 何 | URL | 出すブランチ |
|---|---|---|
| アプリ（本番） | https://inquiry-desk.a-iwanaga-1105.workers.dev | `main` |
| アプリ（ステージング。見られる人を限っている） | https://staging-inquiry-desk.a-iwanaga-1105.workers.dev | `staging` |
| Storybook | https://a-i-5011.github.io/inquiry-desk/ | `main` |

公開先のアプリのデータも、サーバーのメモリに置いている。Cloudflare Workers はリクエストを受けた場所ごとに別々のインスタンスで動き、インスタンスはいつでも作り直される。そのため、保存した対応はいつか消えて初めの約100件に戻り、保存した直後でも別のインスタンスに当たると見えないことがある。本番とステージングのデータも別々。

## 必要なもの

- Node.js 24
- pnpm（版は `package.json` の `packageManager` で固定している。Corepack か pnpm の公式の手順で入れる）

環境変数や `.env` は要らない。

## 動かし方

```bash
pnpm install
```

```bash
pnpm dev
```

http://localhost:3000 を開くと、問い合わせの一覧（`/inquiries`）に移る。開発中は http://localhost:3000/api/graphql で GraphiQL を開き、クエリを試せる。

データはサーバーのメモリに置いている。毎回同じ約100件から始まり、サーバーを起動し直すと、保存した対応は消えて初めの状態に戻る。

公開先と同じ Cloudflare Workers の実行環境で動かすときは、ビルドしてから `wrangler dev` を使う。http://localhost:8787 で開く。

```bash
pnpm build
```

```bash
pnpm exec wrangler dev
```

## コマンド

コマンドは `package.json` の `scripts` にある。生成物（`app/graphql/generated/`、`server/graphql/generated/`、`docs/data-model.md`）は手で編集せず、`pnpm codegen` と `pnpm docs:schema` で作り直してコミットする。

## テストの前に

ストーリーのテストは Playwright の Chromium で走る。初めて `pnpm test` か `pnpm test:storybook` を走らせる前に入れる（入っていれば何もしない）。

```bash
pnpm exec playwright install chromium
```

## push の前に

GitHub Actions が push と pull request のたびに確かめることを、手元でも同じ順に走らせる。順番は `.github/workflows/ci.yml` の Check のジョブにある。生成し直したあと `git status` で生成物に差分が出ていたら、それもコミットする。

## ブランチとデプロイ

ブランチは「作業ブランチ → `staging` → `main`」の一方向にし、どちらへのマージも pull request で行う。`main` への pull request は `staging` からだけ受け付ける（緊急対応は下の `hotfix/*`）。

作業ブランチは `staging` から `feature/<実装内容>`（英小文字とハイフン。例: `feature/inquiry-new`）で切る。

緊急対応のときだけ、`main` から `hotfix/<対応内容>` を切り、`main` と `staging` の両方へ pull request でマージする。`main` への pull request は、`staging` のほかに `hotfix/*` からも受け付ける。

`staging` か `main` に push されると、`.github/workflows/deploy.yml` が CI を走らせ、通ったらデプロイする。

- `staging`: アプリを Workers のバージョンとしてアップロードし、別名 `staging` の URL で出す。本番には影響しない
- `main`: アプリを本番に出し、Storybook を GitHub Pages に出す

保存した対応をすぐ初めの状態に戻したいときは、GitHub の Actions の画面で、そのブランチの Deploy を走らせ直す。

## ディレクトリ構成

```
inquiry-desk/
├── app/                          # 画面（Nuxt）
│   ├── assets/css/main.css       # デザイントークン（Tailwind の @theme）
│   ├── components/
│   │   ├── base/                 # 基本部品（業務の言葉を知らない）
│   │   └── inquiry/              # 組み合わせの部品（業務の言葉を持つ）
│   ├── composables/              # composable（1ファイル1つ）
│   ├── graphql/                  # 画面のクエリと mutation
│   │   └── generated/            # 生成した型（pnpm codegen）
│   ├── pages/                    # ページ（API の呼び出しと URL の読み書き）
│   ├── stories/                  # デザイントークンの見本のストーリー
│   └── utils/                    # 画面のロジック（一覧のクエリの変換など）
├── server/                       # API（Nuxt のサーバー）
│   ├── api/graphql.ts            # GraphQL のエンドポイント
│   ├── graphql/
│   │   ├── schema.graphql        # スキーマ（API の正）
│   │   └── generated/            # 生成した型（pnpm codegen）
│   └── utils/                    # ダミーのデータとその保存
├── shared/utils/                 # 画面とサーバーで共有する入力チェックと選択肢
├── scripts/                      # docs/data-model.md の生成
├── test/unit/                    # ロジックのテスト
├── docs/                         # 文書
├── .storybook/                   # Storybook の設定
├── .github/workflows/
│   ├── ci.yml                    # CI
│   └── deploy.yml                # デプロイ（staging・main）
├── wrangler.jsonc                # Cloudflare Workers の設定
└── CLAUDE.md                     # プロジェクトの決まりごと
```

ストーリー（`*.stories.ts`）は、部品と同じフォルダに置いている。

## 開発するとき

- 決まりごとは [CLAUDE.md](CLAUDE.md) にある
- 実装するときのルールは `.claude/rules/` に、実装のときに判断したことは各ファイルのコメントにある
- このリポジトリは Claude Code と一緒に作っていて、作業ごとのプランを `docs/plans/` に置いている。通常のプロジェクトでは、実装プランを `docs/local/plans/` に置いて git には含めない。このプロジェクトでは、Claude Code の使い方の例として残している

## 文書

| 文書 | 中身 |
|---|---|
| [docs/requirements.md](docs/requirements.md) | 要件定義 |
| [docs/design.md](docs/design.md) | デザインを実装するときのルールと、Figma とコードの対応 |
| [docs/data-model.md](docs/data-model.md) | データ構造（スキーマから生成） |
| [CLAUDE.md](CLAUDE.md) | プロジェクトの決まりごと |
