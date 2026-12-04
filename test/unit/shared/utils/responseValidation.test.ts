import { describe, expect, it } from 'vitest'
import {
  CONTENT_MAX_LENGTH,
  countCharacters,
  isAssigneeRequired,
  isNextActionDateRequired,
  validateResponseInput,
} from '#shared/utils/responseValidation'
import type { ResponseInputDraft } from '#shared/utils/responseValidation'

const TODAY = '2026-12-04'

/** すべての欄が通る入力（対応中） */
const valid = (overrides: Partial<ResponseInputDraft> = {}): ResponseInputDraft => ({
  status: 'IN_PROGRESS',
  priority: 'MEDIUM',
  assigneeId: 'staff-01',
  content: '折り返し電話した',
  nextActionDate: TODAY,
  ...overrides,
})

const fieldsOf = (input: ResponseInputDraft, isKnownStaffId?: (id: string) => boolean) =>
  validateResponseInput(input, { today: TODAY, isKnownStaffId }).map(error => error.field)

describe('isAssigneeRequired', () => {
  it.each([
    ['NEW', false],
    ['IN_PROGRESS', true],
    ['WAITING', true],
    ['RESOLVED', true],
    [null, false],
    ['', false],
    ['UNKNOWN', false],
  ])('%s → %s', (status, expected) => {
    expect(isAssigneeRequired(status)).toBe(expected)
  })
})

describe('isNextActionDateRequired', () => {
  it.each([
    ['NEW', false],
    ['IN_PROGRESS', true],
    ['WAITING', true],
    ['RESOLVED', false],
    [null, false],
  ])('%s → %s', (status, expected) => {
    expect(isNextActionDateRequired(status)).toBe(expected)
  })
})

describe('countCharacters', () => {
  it('絵文字を 1 文字と数える', () => {
    expect(countCharacters('😀あa')).toBe(3)
  })
})

describe('validateResponseInput', () => {
  it('正しい入力ではエラーが無い', () => {
    expect(validateResponseInput(valid(), { today: TODAY })).toEqual([])
  })

  describe('対応状況', () => {
    it('空なら選ぶよう求める', () => {
      expect(validateResponseInput(valid({ status: null, assigneeId: null, nextActionDate: null }), { today: TODAY }))
        .toEqual([{ field: 'status', message: '対応状況を選んでください' }])
    })

    it('知らない値は値の誤りにする', () => {
      expect(validateResponseInput(valid({ status: 'DONE' }), { today: TODAY })[0])
        .toEqual({ field: 'status', message: '対応状況の値が正しくありません' })
    })
  })

  describe('優先度', () => {
    it('空と知らない値を見分ける', () => {
      expect(validateResponseInput(valid({ priority: ' ' }), { today: TODAY }))
        .toEqual([{ field: 'priority', message: '優先度を選んでください' }])
      expect(validateResponseInput(valid({ priority: 'URGENT' }), { today: TODAY }))
        .toEqual([{ field: 'priority', message: '優先度の値が正しくありません' }])
    })
  })

  describe('担当者', () => {
    it('未対応なら空でよい', () => {
      expect(fieldsOf(valid({ status: 'NEW', assigneeId: null, nextActionDate: null }))).toEqual([])
    })

    it.each(['IN_PROGRESS', 'WAITING', 'RESOLVED'])('%s では必須', (status) => {
      const errors = validateResponseInput(valid({ status, assigneeId: '', nextActionDate: status === 'RESOLVED' ? null : TODAY }), { today: TODAY })
      expect(errors).toEqual([{ field: 'assigneeId', message: '未対応以外にするときは、担当者を選んでください' }])
    })

    it('isKnownStaffId を渡すと、存在しない ID をエラーにする（サーバー）', () => {
      const isKnown = (id: string) => id === 'staff-01'
      expect(fieldsOf(valid(), isKnown)).toEqual([])
      expect(validateResponseInput(valid({ assigneeId: 'staff-99' }), { today: TODAY, isKnownStaffId: isKnown }))
        .toEqual([{ field: 'assigneeId', message: '担当者が見つかりません' }])
    })

    it('isKnownStaffId を渡さなければ ID の存在は見ない（画面）', () => {
      expect(fieldsOf(valid({ assigneeId: 'staff-99' }))).toEqual([])
    })
  })

  describe('対応内容', () => {
    it('前後の空白を除いて空ならエラー', () => {
      expect(validateResponseInput(valid({ content: ' \n\t ' }), { today: TODAY }))
        .toEqual([{ field: 'content', message: '対応内容を入力してください' }])
    })

    it('2000 文字までは通り、2001 文字でエラー。文字数をメッセージに出す', () => {
      expect(fieldsOf(valid({ content: 'あ'.repeat(CONTENT_MAX_LENGTH) }))).toEqual([])
      expect(validateResponseInput(valid({ content: 'あ'.repeat(CONTENT_MAX_LENGTH + 1) }), { today: TODAY }))
        .toEqual([{ field: 'content', message: '対応内容は2000文字以内で入力してください（いま2001文字）' }])
    })

    it('前後の空白は文字数に数えない', () => {
      expect(fieldsOf(valid({ content: `  ${'あ'.repeat(CONTENT_MAX_LENGTH)}  ` }))).toEqual([])
    })

    it('絵文字は 1 文字と数える', () => {
      expect(fieldsOf(valid({ content: '😀'.repeat(CONTENT_MAX_LENGTH) }))).toEqual([])
    })
  })

  describe('次の対応日', () => {
    it.each(['IN_PROGRESS', 'WAITING'])('%s では必須', (status) => {
      expect(validateResponseInput(valid({ status, nextActionDate: null }), { today: TODAY }))
        .toEqual([{ field: 'nextActionDate', message: '対応中・回答待ちのときは、次の対応日を入力してください' }])
    })

    it('未対応では空でよく、入れてもよい', () => {
      expect(fieldsOf(valid({ status: 'NEW', nextActionDate: null }))).toEqual([])
      expect(fieldsOf(valid({ status: 'NEW', nextActionDate: '2026-12-10' }))).toEqual([])
    })

    it('完了では空でなければエラー', () => {
      expect(fieldsOf(valid({ status: 'RESOLVED', nextActionDate: null }))).toEqual([])
      expect(validateResponseInput(valid({ status: 'RESOLVED', nextActionDate: TODAY }), { today: TODAY }))
        .toEqual([{ field: 'nextActionDate', message: '完了のときは、次の対応日を空にしてください' }])
    })

    it('形の違う日付・実在しない日付はエラー', () => {
      for (const nextActionDate of ['2026/12/10', '2026-02-30']) {
        expect(validateResponseInput(valid({ nextActionDate }), { today: TODAY }))
          .toEqual([{ field: 'nextActionDate', message: '次の対応日は YYYY-MM-DD の形の日付で入力してください' }])
      }
    })

    it('今日は通り、昨日はエラー', () => {
      expect(fieldsOf(valid({ nextActionDate: TODAY }))).toEqual([])
      expect(validateResponseInput(valid({ nextActionDate: '2026-12-03' }), { today: TODAY }))
        .toEqual([{ field: 'nextActionDate', message: '次の対応日は今日以降の日付にしてください' }])
    })
  })

  it('エラーは欄の順（状況 → 優先度 → 担当者 → 対応内容 → 次の対応日）に並ぶ', () => {
    expect(fieldsOf({
      status: 'IN_PROGRESS',
      priority: null,
      assigneeId: null,
      content: '',
      nextActionDate: null,
    })).toEqual(['priority', 'assigneeId', 'content', 'nextActionDate'])
    expect(fieldsOf({
      status: 'X',
      priority: 'Y',
      assigneeId: null,
      content: '',
      nextActionDate: '2000-01-01',
    })).toEqual(['status', 'priority', 'content', 'nextActionDate'])
  })
})
