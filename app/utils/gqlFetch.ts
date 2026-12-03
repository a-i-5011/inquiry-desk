import type { TypedDocumentString } from '~/graphql/generated/graphql'

interface GraphQLResponse<TResult> {
  data?: TResult | null
  errors?: readonly { message: string }[]
}

/** GraphQL のエラー。メッセージは画面にそのまま出さず、ログや開発時の確認に使う */
export class GqlError extends Error {
  constructor(public readonly messages: readonly string[]) {
    super(messages.join('\n') || 'GraphQL のエラー')
    this.name = 'GqlError'
  }
}

/**
 * 生成した文書（TypedDocumentString）を `/api/graphql` に送り、`data` を返す薄い関数。
 * 結果と変数の型は、文書に付いた型から決まる。キャッシュは持たない（取得は useAsyncData に任せる）。
 * 変数の無い操作では、変数を渡さずに呼べる。
 */
export async function gqlFetch<TResult, TVariables>(
  document: TypedDocumentString<TResult, TVariables>,
  ...[variables]: TVariables extends Record<string, never> ? [] : [TVariables]
): Promise<TResult> {
  const response = await $fetch<GraphQLResponse<TResult>>('/api/graphql', {
    method: 'POST',
    body: { query: document.toString(), variables },
  })
  if (response.errors && response.errors.length > 0) {
    throw new GqlError(response.errors.map(error => error.message))
  }
  if (response.data === undefined || response.data === null) {
    throw new GqlError(['応答に data がありません'])
  }
  return response.data
}
