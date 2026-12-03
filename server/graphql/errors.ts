/**
 * 利用者に文言を返してよいエラー。これ以外のエラーは中身を隠す（要件定義 6）。
 *
 * `graphql` の GraphQLError を直接 import しないのは、開発時に Nitro が `graphql` 17 の開発版（`__dev__`）を、
 * graphql-yoga が通常版を読み込み、`instanceof GraphQLError` が一致せずに隠されてしまうため。
 * 自前のクラスにして、yoga の maskError の前で判定する（server/api/graphql.ts）。
 */
import { maskError, type MaskError } from 'graphql-yoga'

export type PublicErrorCode = 'BAD_USER_INPUT'

export class PublicGraphQLError extends Error {
  readonly extensions: { code: PublicErrorCode }

  constructor(message: string, code: PublicErrorCode) {
    super(message)
    this.name = 'PublicGraphQLError'
    this.extensions = { code }
  }
}

/** リゾルバで投げたエラーは、実行時に GraphQLError で包まれ、元のエラーは originalError に入る */
function isPublicError(error: unknown): error is Error {
  if (error instanceof PublicGraphQLError) return true
  return error instanceof Error && 'originalError' in error && error.originalError instanceof PublicGraphQLError
}

/** PublicGraphQLError はそのまま返し、それ以外は yoga の既定の処理で隠す */
export const maskUnexpectedError: MaskError = (error, ...rest) =>
  isPublicError(error) ? error : maskError(error, ...rest)
