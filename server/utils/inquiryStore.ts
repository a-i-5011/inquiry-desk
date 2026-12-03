/**
 * メモリ上の問い合わせデータと、その読み書き。GraphQL には依存しない。
 * データはサーバーのメモリに置き、再起動で初期状態に戻る（要件定義 5）。
 */
import { todayInTokyo } from '#shared/utils/date'
import { LOGGED_IN_STAFF } from '#shared/utils/loggedInStaff'
import { DEFAULT_PER_PAGE, isPerPage, PRIORITIES, type InquiryCategoryValue, type InquirySortValue, type InquiryStatusValue } from '#shared/utils/options'
import { validateResponseInput, type ResponseFieldError } from '#shared/utils/responseValidation'
import { diffTrackedState } from './changes'
import type { InquiryRecord, ResponseRecord, StaffRecord } from './records'
import { createSeedData } from './seed'

export const KEYWORD_MAX_LENGTH = 100

const seed = createSeedData()
const staffMembers: StaffRecord[] = seed.staff
const inquiries: InquiryRecord[] = seed.inquiries
let nextResponseNumber = seed.nextResponseNumber

// ---- スタッフ ----

export function listStaff(): StaffRecord[] {
  return staffMembers
}

export function findStaff(id: string): StaffRecord | undefined {
  return staffMembers.find(staff => staff.id === id)
}

// ---- 一覧 ----

export interface InquiryListFilter {
  statuses?: readonly InquiryStatusValue[] | null
  category?: InquiryCategoryValue | null
  assigneeId?: string | null
  unassigned?: boolean | null
  keyword?: string | null
}

export interface InquiryListParams {
  filter?: InquiryListFilter | null
  sort?: InquirySortValue | null
  page?: number | null
  perPage?: number | null
}

export interface InquiryListResult {
  items: InquiryRecord[]
  total: number
  /** 範囲内に直したあとのページ */
  page: number
  /** 20 / 50 に直したあとの件数 */
  perPage: number
}

/** キーワードの比較用に、全角半角と大文字小文字の違いをならす */
function normalizeForSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase()
}

/** 前後の空白を除き、長すぎる分を切り捨てる。空なら null */
export function normalizeKeyword(keyword: string | null | undefined): string | null {
  if (!keyword) return null
  const trimmed = Array.from(keyword.trim()).slice(0, KEYWORD_MAX_LENGTH).join('')
  return trimmed === '' ? null : trimmed
}

function matchesFilter(inquiry: InquiryRecord, filter: InquiryListFilter, keyword: string | null): boolean {
  if (filter.statuses && filter.statuses.length > 0 && !filter.statuses.includes(inquiry.status)) return false
  if (filter.category && inquiry.category !== filter.category) return false
  if (filter.unassigned && inquiry.assigneeId !== null) return false
  if (filter.assigneeId && inquiry.assigneeId !== filter.assigneeId) return false
  if (keyword) {
    const haystack = [inquiry.subject, inquiry.body, inquiry.customer.name, inquiry.customer.company ?? '']
      .map(normalizeForSearch)
    if (!haystack.some(text => text.includes(keyword))) return false
  }
  return true
}

function priorityRank(inquiry: InquiryRecord): number {
  return PRIORITIES.indexOf(inquiry.priority)
}

function compareBy(sort: InquirySortValue): (a: InquiryRecord, b: InquiryRecord) => number {
  switch (sort) {
    case 'RECEIVED_AT_ASC':
      return (a, b) => a.receivedAt.localeCompare(b.receivedAt)
    case 'RECEIVED_AT_DESC':
      return (a, b) => b.receivedAt.localeCompare(a.receivedAt)
    case 'PRIORITY_DESC':
      // 同じ優先度の中は受付日の新しい順
      return (a, b) => priorityRank(a) - priorityRank(b) || b.receivedAt.localeCompare(a.receivedAt)
  }
}

export function listInquiries(params: InquiryListParams): InquiryListResult {
  const filter = params.filter ?? {}
  const keywordRaw = normalizeKeyword(filter.keyword)
  const keyword = keywordRaw === null ? null : normalizeForSearch(keywordRaw)
  const perPage = isPerPage(params.perPage) ? params.perPage : DEFAULT_PER_PAGE

  const matched = inquiries
    .filter(inquiry => matchesFilter(inquiry, filter, keyword))
    .sort(compareBy(params.sort ?? 'RECEIVED_AT_DESC'))

  const total = matched.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const requested = params.page ?? 1
  const page = Math.min(Math.max(1, Math.trunc(requested)), lastPage)

  return {
    items: matched.slice((page - 1) * perPage, page * perPage),
    total,
    page,
    perPage,
  }
}

// ---- 詳細 ----

export function findInquiry(id: string): InquiryRecord | undefined {
  return inquiries.find(inquiry => inquiry.id === id)
}

// ---- 対応の追加 ----

export interface AddResponseParams {
  status: InquiryStatusValue
  priority: InquiryRecord['priority']
  assigneeId?: string | null
  content: string
  nextActionDate?: string | null
}

export type AddResponseResult
  = | { ok: true, inquiry: InquiryRecord }
    | { ok: false, fieldErrors: { field: string, message: string }[] }

export function addResponse(inquiryId: string, params: AddResponseParams, now: Date = new Date()): AddResponseResult {
  const inquiry = findInquiry(inquiryId)
  if (!inquiry) {
    return { ok: false, fieldErrors: [{ field: 'inquiryId', message: '問い合わせが見つかりません' }] }
  }

  const draft = {
    status: params.status,
    priority: params.priority,
    assigneeId: params.assigneeId ?? null,
    content: params.content,
    nextActionDate: params.nextActionDate ?? null,
  }
  const errors: ResponseFieldError[] = validateResponseInput(draft, {
    today: todayInTokyo(now),
    isKnownStaffId: id => findStaff(id) !== undefined,
  })
  if (errors.length > 0) return { ok: false, fieldErrors: errors }

  const assigneeId = draft.assigneeId?.trim() || null
  const nextActionDate = draft.nextActionDate?.trim() || null
  const before = {
    status: inquiry.status,
    priority: inquiry.priority,
    assigneeId: inquiry.assigneeId,
    nextActionDate: inquiry.nextActionDate,
  }
  const after = { status: params.status, priority: params.priority, assigneeId, nextActionDate }

  const response: ResponseRecord = {
    id: `RES-${String(nextResponseNumber++).padStart(6, '0')}`,
    createdAt: now.toISOString(),
    staffId: LOGGED_IN_STAFF.id,
    content: draft.content.trim(),
    changes: diffTrackedState(before, after),
  }

  Object.assign(inquiry, after, { updatedAt: response.createdAt })
  inquiry.responses.unshift(response)
  return { ok: true, inquiry }
}
