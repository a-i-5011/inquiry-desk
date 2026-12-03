/**
 * GraphQL のエンドポイント（POST /api/graphql）。graphql-yoga を h3 のハンドラに載せる。
 * 開発時だけ、GET で GraphiQL を出す。
 */
import { createSchema, createYoga } from 'graphql-yoga'
import schemaSource from 'raw:../graphql/schema.graphql'
import type { GraphQLContext } from '../graphql/context'
import { maskUnexpectedError } from '../graphql/errors'
import { resolvers } from '../graphql/resolvers'

// .graphql は Nitro の raw プラグインでバイト列として読み込まれるので、文字列に戻す
const typeDefs = new TextDecoder().decode(schemaSource)

const yoga = createYoga({
  schema: createSchema<GraphQLContext>({ typeDefs, resolvers }),
  graphqlEndpoint: '/api/graphql',
  graphiql: import.meta.dev,
  landingPage: false,
  // 予期しないエラーは中身を隠す。開発時でも元のメッセージやスタックを返さない（要件定義 6）
  // 文言を返してよいのは PublicGraphQLError だけ（server/graphql/errors.ts）
  maskedErrors: {
    isDev: false,
    maskError: maskUnexpectedError,
    errorMessage: '処理中にエラーが起きました',
  },
})

export default defineEventHandler(async (event) => {
  return yoga.handleRequest(toWebRequest(event), {})
})
