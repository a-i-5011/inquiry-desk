# スキーマを変えるとき

- `server/graphql/schema.graphql` に型・項目・引数・enum の値を足したら、説明（`"""`）も書く
- スキーマを変えたら、同じ変更で `pnpm codegen` と `pnpm docs:schema` の両方を走らせ、生成物をコミットする
- enum を足したら、`shared/utils/options.ts` に表示名を足し、`scripts/data-model/generate.ts` の `ENUM_LABELS` にも足す

理由: `docs/data-model.md` は説明と表示名から生成し、説明や表示名が欠けると生成が失敗する。説明を変えると codegen の生成物（型のコメント）も変わるので、片方だけ走らせると CI の「生成物が最新か」の確認で落ちる。
