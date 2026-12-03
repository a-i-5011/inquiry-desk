import { InquiryListDocument } from '~/graphql/generated/graphql'
import type { InquiryListCondition } from '~/utils/inquiryListQuery'
import {
  DEFAULT_INQUIRY_LIST_CONDITION,
  isSameQuery,
  parseInquiryListQuery,
  toInquiryListUrlQuery,
  toInquiryListVariables,
} from '~/utils/inquiryListQuery'

/** 絞り込み・並び替え・件数（ページ以外）の条件 */
export type InquiryListFilterPatch = Partial<Omit<InquiryListCondition, 'page'>>

/**
 * 一覧の条件を URL のクエリに持ち、一覧を取得する。
 * - URL が唯一の置き場所。条件は route.query から毎回求める
 * - 不正な値や、サーバーが直したページは replace で URL を直す（履歴を増やさない）
 * - 条件を変えたときは push で履歴に積み、1ページ目に戻す（FR-L07）
 */
export function useInquiryListQuery() {
  const route = useRoute()

  const condition = computed(() => parseInquiryListQuery(route.query))
  const variables = computed(() => toInquiryListVariables(condition.value))

  function replaceWith(next: InquiryListCondition) {
    return navigateTo({ query: toInquiryListUrlQuery(next) }, { replace: true })
  }

  // 不正な値・既定値の書き込みを直す
  watch(
    () => route.query,
    (query) => {
      const normalized = toInquiryListUrlQuery(parseInquiryListQuery(query))
      if (!isSameQuery(query, normalized)) replaceWith(condition.value)
    },
    { immediate: true },
  )

  const { data, status, error, refresh } = useAsyncData(
    'inquiry-list',
    () => gqlFetch(InquiryListDocument, variables.value),
    { watch: [variables] },
  )

  // サーバーが範囲外のページを直したら、URL も合わせる（FR-L09）
  watch(
    () => data.value?.inquiries.page,
    (serverPage) => {
      if (serverPage !== undefined && serverPage !== condition.value.page) {
        replaceWith({ ...condition.value, page: serverPage })
      }
    },
    { immediate: true },
  )

  function update(patch: InquiryListFilterPatch) {
    return navigateTo({ query: toInquiryListUrlQuery({ ...condition.value, ...patch, page: 1 }) })
  }

  function setPage(page: number) {
    return navigateTo({ query: toInquiryListUrlQuery({ ...condition.value, page }) })
  }

  function clear() {
    return navigateTo({ query: toInquiryListUrlQuery({ ...DEFAULT_INQUIRY_LIST_CONDITION, perPage: condition.value.perPage, sort: condition.value.sort }) })
  }

  return { condition, data, status, error, refresh, update, setPage, clear }
}
