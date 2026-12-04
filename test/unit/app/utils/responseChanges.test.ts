import { describe, expect, it } from 'vitest'
import { formatFieldChange } from '~/utils/responseChanges'

const STAFF: Record<string, string> = { 'staff-01': '山田 花子', 'staff-02': '佐々木 健' }
const staffNameOf = (id: string) => STAFF[id]

describe('formatFieldChange', () => {
  it('対応状況と優先度はラベルにする', () => {
    expect(formatFieldChange({ field: 'status', before: 'NEW', after: 'IN_PROGRESS' }, staffNameOf))
      .toBe('対応状況: 未対応 → 対応中')
    expect(formatFieldChange({ field: 'priority', before: 'LOW', after: 'HIGH' }, staffNameOf))
      .toBe('優先度: 低 → 高')
  })

  it('担当者はスタッフ名にし、null は「未割り当て」にする', () => {
    expect(formatFieldChange({ field: 'assigneeId', before: null, after: 'staff-02' }, staffNameOf))
      .toBe('担当者: 未割り当て → 佐々木 健')
  })

  it('見つからないスタッフ ID はそのまま出す', () => {
    expect(formatFieldChange({ field: 'assigneeId', before: 'staff-01', after: 'staff-99' }, staffNameOf))
      .toBe('担当者: 山田 花子 → staff-99')
  })

  it('次の対応日は表示の形にし、null は「なし」にする', () => {
    expect(formatFieldChange({ field: 'nextActionDate', before: null, after: '2026-12-10' }, staffNameOf))
      .toBe('次の対応日: なし → 2026/12/10')
    expect(formatFieldChange({ field: 'nextActionDate', before: '2026-12-10', after: null }, staffNameOf))
      .toBe('次の対応日: 2026/12/10 → なし')
  })

  it('対応状況と優先度の null は「なし」、知らない値はそのまま出す', () => {
    expect(formatFieldChange({ field: 'status', before: null, after: 'ARCHIVED' }, staffNameOf))
      .toBe('対応状況: なし → ARCHIVED')
    expect(formatFieldChange({ field: 'priority', before: 'URGENT', after: null }, staffNameOf))
      .toBe('優先度: URGENT → なし')
  })

  it('知らない項目は項目名と生の値のまま出す', () => {
    expect(formatFieldChange({ field: 'category', before: 'BUG', after: null }, staffNameOf))
      .toBe('category: BUG → なし')
  })
})
