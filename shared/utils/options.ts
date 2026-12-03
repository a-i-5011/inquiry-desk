/**
 * 選択肢の定義（値と日本語ラベル）。
 * 値は GraphQL の enum と同じ大文字。スキーマと食い違うとサーバーの型チェック（server/graphql/enumCheck.ts）で分かる。
 */

export interface Option<T extends string> {
  value: T
  label: string
}

function includes<T extends string>(values: readonly T[], value: unknown): value is T {
  return values.some(v => v === value)
}

// 対応状況
export const INQUIRY_STATUSES = ['NEW', 'IN_PROGRESS', 'WAITING', 'RESOLVED'] as const
export type InquiryStatusValue = typeof INQUIRY_STATUSES[number]
export const INQUIRY_STATUS_LABELS: Record<InquiryStatusValue, string> = {
  NEW: '未対応',
  IN_PROGRESS: '対応中',
  WAITING: '回答待ち',
  RESOLVED: '完了',
}
export function isInquiryStatus(value: unknown): value is InquiryStatusValue {
  return includes(INQUIRY_STATUSES, value)
}

// 種別
export const INQUIRY_CATEGORIES = ['PRODUCT', 'BILLING', 'BUG', 'OTHER'] as const
export type InquiryCategoryValue = typeof INQUIRY_CATEGORIES[number]
export const INQUIRY_CATEGORY_LABELS: Record<InquiryCategoryValue, string> = {
  PRODUCT: '製品について',
  BILLING: '料金と契約',
  BUG: '不具合',
  OTHER: 'その他',
}
export function isInquiryCategory(value: unknown): value is InquiryCategoryValue {
  return includes(INQUIRY_CATEGORIES, value)
}

// 優先度（高い順に並べる）
export const PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'] as const
export type PriorityValue = typeof PRIORITIES[number]
export const PRIORITY_LABELS: Record<PriorityValue, string> = {
  HIGH: '高',
  MEDIUM: '中',
  LOW: '低',
}
export function isPriority(value: unknown): value is PriorityValue {
  return includes(PRIORITIES, value)
}

// 受付経路
export const CHANNELS = ['WEB', 'EMAIL', 'PHONE'] as const
export type ChannelValue = typeof CHANNELS[number]
export const CHANNEL_LABELS: Record<ChannelValue, string> = {
  WEB: 'Web フォーム',
  EMAIL: 'メール',
  PHONE: '電話',
}
export function isChannel(value: unknown): value is ChannelValue {
  return includes(CHANNELS, value)
}

// 並び替え
export const INQUIRY_SORTS = ['RECEIVED_AT_DESC', 'RECEIVED_AT_ASC', 'PRIORITY_DESC'] as const
export type InquirySortValue = typeof INQUIRY_SORTS[number]
export const INQUIRY_SORT_LABELS: Record<InquirySortValue, string> = {
  RECEIVED_AT_DESC: '受付日の新しい順',
  RECEIVED_AT_ASC: '受付日の古い順',
  PRIORITY_DESC: '優先度の高い順',
}
export function isInquirySort(value: unknown): value is InquirySortValue {
  return includes(INQUIRY_SORTS, value)
}

// 1ページの件数
export const PER_PAGE_OPTIONS = [20, 50] as const
export type PerPageValue = typeof PER_PAGE_OPTIONS[number]
export const DEFAULT_PER_PAGE: PerPageValue = 20
export function isPerPage(value: unknown): value is PerPageValue {
  return PER_PAGE_OPTIONS.some(v => v === value)
}

/** 値の配列とラベルから、選択肢の配列を作る（Select などに渡す形） */
export function toOptions<T extends string>(values: readonly T[], labels: Record<T, string>): Option<T>[] {
  return values.map(value => ({ value, label: labels[value] }))
}
