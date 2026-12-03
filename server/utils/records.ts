/**
 * メモリ上に置くデータの形。GraphQL の型とは別に持ち、リゾルバで GraphQL の型に結び付ける
 * （codegen.ts の mappers）。担当者や対応者は ID で持つ。
 */
import type { ChannelValue, InquiryCategoryValue, InquiryStatusValue, PriorityValue } from '#shared/utils/options'

export interface StaffRecord {
  id: string
  name: string
}

export interface CustomerRecord {
  name: string
  company: string | null
  email: string | null
  phone: string | null
}

/** 対応で変えた項目。before / after は生の値（enum の値・スタッフ ID・YYYY-MM-DD） */
export type ChangedField = 'status' | 'priority' | 'assigneeId' | 'nextActionDate'

export interface FieldChangeRecord {
  field: ChangedField
  before: string | null
  after: string | null
}

export interface ResponseRecord {
  id: string
  /** ISO 8601（UTC） */
  createdAt: string
  staffId: string
  content: string
  changes: FieldChangeRecord[]
}

export interface InquiryRecord {
  id: string
  /** ISO 8601（UTC） */
  receivedAt: string
  /** 最終更新。ISO 8601（UTC）。受付のときは receivedAt と同じで、対応を足すとその時刻になる */
  updatedAt: string
  channel: ChannelValue
  subject: string
  body: string
  category: InquiryCategoryValue
  priority: PriorityValue
  status: InquiryStatusValue
  assigneeId: string | null
  /** YYYY-MM-DD */
  nextActionDate: string | null
  customer: CustomerRecord
  /** 新しい順 */
  responses: ResponseRecord[]
}
