# ブランチとデプロイ

公開先の URL は README の「公開先」にある。ここには、ブランチの流れ、デプロイのされ方、コードの外にある設定と、その手順を書く。

## ブランチの流れ

```
通常:   staging から切る feature/<実装内容> ──PR──▶ staging ──PR（マージコミット）──▶ main
緊急時: main から切る    hotfix/<対応内容>  ──PR──▶ main と staging の両方
```

- 作業ブランチは `staging` から `feature/<実装内容>`（英小文字とハイフン。例: `feature/inquiry-new`）で切り、`staging` へ PR を出す。スカッシュでマージしてよい
- `staging` から `main` へは PR で、マージコミットでマージする。スカッシュやリベースにすると、`main` に `staging` に無いコミットができ、次の PR から差分や衝突が出続ける
- 緊急対応のときだけ、`main` から `hotfix/<対応内容>` を切り、`main` と `staging` の両方へ PR でマージする。`staging` に戻さないと、次の `staging` → `main` で修正が消える
- 文書だけの変更も、同じ流れで出す。`staging`・`main` へは直接 push できない

`main` への PR の元が `staging` か `hotfix/*` かは、ルールセットでは確かめられないので、CI の「Branch flow」（`.github/workflows/ci.yml`）で確かめる。

## デプロイのされ方

`staging` か `main` に push されると、`.github/workflows/deploy.yml` が CI（`ci.yml`）を呼び出し、通ったらデプロイする。PR のときはデプロイしない。

| ブランチ | 出すもの | 出し方 |
|---|---|---|
| `staging` | アプリ（ステージング） | Worker のバージョンをアップロードし、別名 `staging` を付ける（`wrangler versions upload --preview-alias staging`）。本番の流れは変わらない |
| `main` | アプリ（本番） | `wrangler deploy` |
| `main` | Storybook | ビルドして GitHub Pages に出す |

- ビルドの設定は `nuxt.config.ts`（Nitro の `cloudflare_module` プリセット）と `wrangler.jsonc`。`pnpm build` で、デプロイに使う `.output/server/wrangler.json` ができる
- 出した URL は、GitHub の環境（Environments）の画面とデプロイの実行の画面から開ける
- ステージングのバージョンも、本番と同じ Worker のバージョンの1つ。バージョンごとの URL（`<バージョンの先頭>-inquiry-desk.<サブドメイン>.workers.dev`）も、ステージングと同じく Access で守られている

## コードの外にある設定

次の設定は、Cloudflare と GitHub の画面にしか無い。変えたら、この表も直す。

### Cloudflare

| 何 | 中身 |
|---|---|
| Worker `inquiry-desk` | workers.dev とプレビューの URL（Preview URLs）を有効にしている |
| Access | Worker の Access で「Previews only」。プレビューの URL（ステージングの別名とバージョンごとの URL）だけを守り、本番の URL は公開。ログインは、この Cloudflare アカウントでのログインに限っている（Zero Trust の Access のアプリケーションのポリシー） |
| API トークン | アカウントの API トークン `github-actions-inquiry-desk`。テンプレート「Edit Cloudflare Workers」から作った。期限は 2027-12-06 |

### GitHub

| 何 | 中身 |
|---|---|
| Environments | `staging`（`staging` ブランチだけ）、`production`（`main` ブランチだけ）。どちらにもシークレット `CLOUDFLARE_API_TOKEN`・`CLOUDFLARE_ACCOUNT_ID` を置く。`github-pages`（`main` だけ）は Pages のデプロイで使う |
| ルールセット `staging` | PR 必須（承認 0 人）、必須のチェック `Check`・`Audit`、force push と削除の禁止。バイパスなし |
| ルールセット `main` | PR 必須（承認 0 人）、必須のチェック `Check`・`Audit`・`Branch flow`、マージコミットだけ、force push と削除の禁止。バイパスなし |
| Pages | Source は GitHub Actions |

- 必須のチェックは、ジョブの `name` で指定している。`ci.yml` のジョブ名を変えたら、ルールセットも直す
- GitHub Free では、Environments・ルールセット・Pages は公開リポジトリでしか使えない。非公開にすると、デプロイが止まる

## 手順

### API トークンを入れ替える

期限（2027-12-06）が来る前か、漏れたおそれがあるときに行う。

1. Cloudflare のアカウントの API トークンで、新しいトークンを作る（テンプレート「Edit Cloudflare Workers」、IP アドレスの制限なし）
2. GitHub の Environments `staging`・`production` の両方で、`CLOUDFLARE_API_TOKEN` を新しい値に書き換える。値は会話やファイルに書かない
3. `main` の Deploy を走らせ直して、通ることを確かめる
4. 古いトークンを Cloudflare で削除する

漏れたおそれがあるときは、1 より先に古いトークンを削除（無効化）する。

### データを初めの状態に戻す

GitHub の Actions の画面で、そのブランチ（`staging` か `main`）の最新の Deploy を走らせ直す。新しいバージョンになり、インスタンスが作り直されて、初めの約100件に戻る。

### ステージングを見られる人を変える

Zero Trust の Access のアプリケーション（Worker `inquiry-desk` のプレビュー）のポリシーを直す。許していないブラウザ（プライベートウィンドウ）で開き、Access のログイン画面になることを確かめる。
