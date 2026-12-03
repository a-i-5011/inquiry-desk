import type { CodegenConfig } from '@graphql-codegen/cli'

/**
 * GraphQL Code Generator の設定。スキーマ（server/graphql/schema.graphql）を正として、
 * - 画面側: app/graphql/*.graphql のクエリと mutation から、結果と変数の型が付いた文書
 * - サーバー側: リゾルバの型
 * を生成する。生成物はコミットし、手で編集しない。
 */
const config: CodegenConfig = {
  schema: 'server/graphql/schema.graphql',
  documents: ['app/graphql/*.graphql'],
  ignoreNoDocuments: false,
  generates: {
    'app/graphql/generated/': {
      preset: 'client',
      presetConfig: {
        // 組み合わせの部品は props で生成した型の一部を受け取るので、マスクはしない
        fragmentMasking: false,
      },
      config: {
        // 文字列のまま送れる TypedDocumentString を作る。画面のバンドルに graphql 本体を入れないため
        documentMode: 'string',
        // enum は文字列の union 型にする（shared/utils/options.ts の定義と同じ形）
        enumType: 'string-literal',
        useTypeImports: true,
      },
    },
    'server/graphql/generated/resolvers-types.ts': {
      plugins: ['typescript', 'typescript-resolvers'],
      config: {
        enumsAsTypes: true,
        useTypeImports: true,
        useIndexSignature: false,
        // メモリ上のレコードを GraphQL の型に結び付ける（担当者などは ID で持つため）
        mappers: {
          Inquiry: '../../utils/records#InquiryRecord',
          Response: '../../utils/records#ResponseRecord',
          Staff: '../../utils/records#StaffRecord',
        },
        contextType: '../context#GraphQLContext',
      },
    },
  },
}

export default config
