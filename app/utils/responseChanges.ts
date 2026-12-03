/**
 * 対応履歴の「変更した項目」を表示用の文に変える。
 * サーバーは生の値（enum の値、スタッフ ID、`YYYY-MM-DD`）を返すので、ラベルとスタッフ名に置き換える。
 * Vue に依存しない純粋な関数（Phase 7 でそのままテストする）。
 */
import { formatDate } from '#shared/utils/date'
import { INQUIRY_STATUS_LABELS, PRIORITY_LABELS, isInquiryStatus, isPriority } from '#shared/utils/options'

export interface FieldChangeLike {
  field: string
  before: string | null
  after: string | null
}

/** スタッフ ID から名前を引く関数。見つからなければ undefined */
export type StaffNameOf = (id: string) => string | undefined

const FIELD_LABELS: Record<string, string> = {
  status: '対応状況',
  priority: '優先度',
  assigneeId: '担当者',
  nextActionDate: '次の対応日',
}

function formatValue(field: string, value: string | null, staffNameOf: StaffNameOf): string {
  switch (field) {
    case 'status':
      if (value === null) return 'なし'
      return isInquiryStatus(value) ? INQUIRY_STATUS_LABELS[value] : value
    case 'priority':
      if (value === null) return 'なし'
      return isPriority(value) ? PRIORITY_LABELS[value] : value
    case 'assigneeId':
      if (value === null) return '未割り当て'
      return staffNameOf(value) ?? value
    case 'nextActionDate':
      return value === null ? 'なし' : formatDate(value)
    default:
      return value ?? 'なし'
  }
}

/** 「対応状況: 未対応 → 対応中」の形の文にする。知らない項目は項目名と生の値のまま */
export function formatFieldChange(change: FieldChangeLike, staffNameOf: StaffNameOf): string {
  const label = FIELD_LABELS[change.field] ?? change.field
  const before = formatValue(change.field, change.before, staffNameOf)
  const after = formatValue(change.field, change.after, staffNameOf)
  return `${label}: ${before} → ${after}`
}
