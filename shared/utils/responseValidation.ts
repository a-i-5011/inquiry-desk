/**
 * 対応の入力チェック（要件定義 4.4）。画面とサーバーで同じ関数を使う。
 * 画面のチェックは使いやすさのため、サーバーのチェックは正しさのため。
 */
import { isValidDateString } from './date'
import { isInquiryStatus, isPriority } from './options'

/** 入力欄の名前。返すエラーはこの順番に並ぶ（画面が「最初のエラーの欄」を選べるように） */
export const RESPONSE_INPUT_FIELDS = ['status', 'priority', 'assigneeId', 'content', 'nextActionDate'] as const
export type ResponseInputField = typeof RESPONSE_INPUT_FIELDS[number]

/** 画面のフォームとサーバーの入力の両方を受け取れる形。空は null か空文字 */
export interface ResponseInputDraft {
  status: string | null
  priority: string | null
  assigneeId: string | null
  content: string
  nextActionDate: string | null
}

export interface ResponseFieldError {
  field: ResponseInputField
  message: string
}

export interface ValidateResponseOptions {
  /** 今日の日付（`YYYY-MM-DD`、Asia/Tokyo）。過去の日付の判定に使う */
  today: string
  /** 担当者の ID が存在するか。サーバーでだけ渡す */
  isKnownStaffId?: (id: string) => boolean
}

export const CONTENT_MAX_LENGTH = 2000

/** 文字数（コードポイント単位。絵文字などを2文字と数えない） */
export function countCharacters(value: string): number {
  return Array.from(value).length
}

/** 担当者が必須になる対応状況か（未対応以外）。画面の必須の印と入力チェックで同じ条件を使う */
export function isAssigneeRequired(status: string | null): boolean {
  return isInquiryStatus(status) && status !== 'NEW'
}

/** 次の対応日が必須になる対応状況か（対応中・回答待ち）。画面の必須の印と入力チェックで同じ条件を使う */
export function isNextActionDateRequired(status: string | null): boolean {
  return status === 'IN_PROGRESS' || status === 'WAITING'
}

function isBlank(value: string | null): boolean {
  return value === null || value.trim() === ''
}

export function validateResponseInput(
  input: ResponseInputDraft,
  options: ValidateResponseOptions,
): ResponseFieldError[] {
  const errors: ResponseFieldError[] = []
  const add = (field: ResponseInputField, message: string) => errors.push({ field, message })

  // 対応状況
  const status = isInquiryStatus(input.status) ? input.status : null
  if (isBlank(input.status)) add('status', '対応状況を選んでください')
  else if (!status) add('status', '対応状況の値が正しくありません')

  // 優先度
  if (isBlank(input.priority)) add('priority', '優先度を選んでください')
  else if (!isPriority(input.priority)) add('priority', '優先度の値が正しくありません')

  // 担当者: 未対応以外では必須
  const assigneeId = isBlank(input.assigneeId) ? null : input.assigneeId
  if (assigneeId === null) {
    if (isAssigneeRequired(status)) add('assigneeId', '未対応以外にするときは、担当者を選んでください')
  }
  else if (options.isKnownStaffId && !options.isKnownStaffId(assigneeId)) {
    add('assigneeId', '担当者が見つかりません')
  }

  // 対応内容: 前後の空白を除いて 1〜2000 文字
  const contentLength = countCharacters(input.content.trim())
  if (contentLength === 0) add('content', '対応内容を入力してください')
  else if (contentLength > CONTENT_MAX_LENGTH) add('content', `対応内容は${CONTENT_MAX_LENGTH}文字以内で入力してください（いま${contentLength}文字）`)

  // 次の対応日: 対応中・回答待ちでは必須、今日以降。完了では入力できない
  const nextActionDate = isBlank(input.nextActionDate) ? null : input.nextActionDate
  if (nextActionDate === null) {
    if (isNextActionDateRequired(status)) add('nextActionDate', '対応中・回答待ちのときは、次の対応日を入力してください')
  }
  else if (status === 'RESOLVED') {
    add('nextActionDate', '完了のときは、次の対応日を空にしてください')
  }
  else if (!isValidDateString(nextActionDate)) {
    add('nextActionDate', '次の対応日は YYYY-MM-DD の形の日付で入力してください')
  }
  else if (nextActionDate < options.today) {
    add('nextActionDate', '次の対応日は今日以降の日付にしてください')
  }

  return errors
}
