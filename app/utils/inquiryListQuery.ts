/**
 * 一覧の条件と、URL のクエリ・GraphQL の変数の変換。
 * Vue にも vue-router にも依存しない純粋な関数だけを置く（テストしやすくするため）。
 *
 * - URL の値は小文字（`status=in_progress`）、GraphQL の enum は大文字（`IN_PROGRESS`）
 * - 既定値は URL に出さない（FR-L08）
 * - 不正な値は既定値に直す（FR-L09）。エラーにはしない
 */
import type { InquiryListQueryVariables } from '~/graphql/generated/graphql'
import {
  DEFAULT_PER_PAGE,
  INQUIRY_STATUSES,
  isInquiryCategory,
  isInquirySort,
  isInquiryStatus,
  isPerPage,
} from '#shared/utils/options'
import type {
  InquiryCategoryValue,
  InquirySortValue,
  InquiryStatusValue,
  PerPageValue,
} from '#shared/utils/options'

/** 担当者の条件で「未割り当て」を表す値 */
export const UNASSIGNED = 'unassigned'
/** キーワードの最大の長さ（サーバーと同じ） */
export const KEYWORD_MAX_LENGTH = 100

const STAFF_ID_PATTERN = /^staff-\d+$/
const PAGE_PATTERN = /^[1-9]\d{0,5}$/

export interface InquiryListCondition {
  page: number
  perPage: PerPageValue
  statuses: InquiryStatusValue[]
  category: InquiryCategoryValue | null
  /** スタッフ ID か UNASSIGNED。null は絞り込まない */
  assignee: string | null
  keyword: string
  sort: InquirySortValue
}

export const DEFAULT_INQUIRY_LIST_CONDITION: Readonly<InquiryListCondition> = Object.freeze({
  page: 1,
  perPage: DEFAULT_PER_PAGE,
  statuses: [],
  category: null,
  assignee: null,
  keyword: '',
  sort: 'RECEIVED_AT_DESC',
})

/** vue-router の LocationQuery と同じ形 */
export type RawQuery = Record<string, string | null | (string | null)[] | undefined>
export type InquiryListUrlQuery = Partial<Record<'page' | 'per_page' | 'status' | 'category' | 'assignee' | 'q' | 'sort', string | string[]>>

function valuesOf(query: RawQuery, key: string): string[] {
  const value = query[key]
  if (value === undefined || value === null) return []
  const list = Array.isArray(value) ? value : [value]
  return list.filter((v): v is string => typeof v === 'string')
}

function firstOf(query: RawQuery, key: string): string | undefined {
  return valuesOf(query, key)[0]
}

/** キーワードを整える。前後の空白を除き、最大の長さで切る（絵文字などを途中で切らないよう文字単位で数える） */
export function normalizeKeyword(value: string): string {
  return Array.from(value.trim()).slice(0, KEYWORD_MAX_LENGTH).join('')
}

/** URL のクエリ → 条件。知らない値・形の違う値は既定値に直す */
export function parseInquiryListQuery(query: RawQuery): InquiryListCondition {
  const defaults = DEFAULT_INQUIRY_LIST_CONDITION

  const pageText = firstOf(query, 'page')
  const page = pageText !== undefined && PAGE_PATTERN.test(pageText) ? Number(pageText) : defaults.page

  const perPageNumber = Number(firstOf(query, 'per_page'))
  const perPage = isPerPage(perPageNumber) ? perPageNumber : defaults.perPage

  const requested = new Set(valuesOf(query, 'status').map(v => v.toUpperCase()))
  const statuses = INQUIRY_STATUSES.filter(status => requested.has(status) && isInquiryStatus(status))

  const categoryText = firstOf(query, 'category')?.toUpperCase()
  const category = isInquiryCategory(categoryText) ? categoryText : defaults.category

  const assigneeText = firstOf(query, 'assignee')
  const assignee = assigneeText !== undefined && (assigneeText === UNASSIGNED || STAFF_ID_PATTERN.test(assigneeText))
    ? assigneeText
    : defaults.assignee

  const keyword = normalizeKeyword(firstOf(query, 'q') ?? '')

  const sortText = firstOf(query, 'sort')?.toUpperCase()
  const sort = isInquirySort(sortText) ? sortText : defaults.sort

  return { page, perPage, statuses, category, assignee, keyword, sort }
}

/** 条件 → URL のクエリ。既定値の項目は出さない */
export function toInquiryListUrlQuery(condition: InquiryListCondition): InquiryListUrlQuery {
  const defaults = DEFAULT_INQUIRY_LIST_CONDITION
  const query: InquiryListUrlQuery = {}
  if (condition.page !== defaults.page) query.page = String(condition.page)
  if (condition.perPage !== defaults.perPage) query.per_page = String(condition.perPage)
  if (condition.statuses.length > 0) query.status = condition.statuses.map(s => s.toLowerCase())
  if (condition.category !== null) query.category = condition.category.toLowerCase()
  if (condition.assignee !== null) query.assignee = condition.assignee
  const keyword = normalizeKeyword(condition.keyword)
  if (keyword !== '') query.q = keyword
  if (condition.sort !== defaults.sort) query.sort = condition.sort.toLowerCase()
  return query
}

/** 条件 → GraphQL の変数。担当者は assigneeId と unassigned に振り分ける（同時には送れないため） */
export function toInquiryListVariables(condition: InquiryListCondition): InquiryListQueryVariables {
  const keyword = normalizeKeyword(condition.keyword)
  return {
    filter: {
      statuses: condition.statuses.length > 0 ? [...condition.statuses] : null,
      category: condition.category,
      assigneeId: condition.assignee !== null && condition.assignee !== UNASSIGNED ? condition.assignee : null,
      unassigned: condition.assignee === UNASSIGNED ? true : null,
      keyword: keyword === '' ? null : keyword,
    },
    sort: condition.sort,
    page: condition.page,
    perPage: condition.perPage,
  }
}

/** 2つのクエリが同じ内容か（キーの順は問わない。配列は順まで比べる） */
export function isSameQuery(a: RawQuery, b: RawQuery): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const key of keys) {
    const x = valuesOf(a, key)
    const y = valuesOf(b, key)
    if (x.length !== y.length || x.some((v, i) => v !== y[i])) return false
  }
  return true
}

/** 絞り込みの条件の数（「絞り込み（件数）」ボタンに出す。キーワードは別の欄なので数えない） */
export function countActiveFilters(condition: Pick<InquiryListCondition, 'statuses' | 'category' | 'assignee'>): number {
  return (condition.statuses.length > 0 ? 1 : 0)
    + (condition.category !== null ? 1 : 0)
    + (condition.assignee !== null ? 1 : 0)
}
