import { nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import { RESPONSE_FORM_FIELD_ORDER, useResponseForm } from '~/composables/useResponseForm'
import type { ResponseFormInitial } from '~/composables/useResponseForm'

const TODAY = '2026-12-04'

const initial = (overrides: Partial<ResponseFormInitial> = {}): ResponseFormInitial => ({
  status: 'NEW',
  priority: 'MEDIUM',
  assigneeId: '',
  nextActionDate: '',
  ...overrides,
})

describe('useResponseForm', () => {
  it('対応内容は空で始まり、初めの値を欄に入れる', () => {
    const form = useResponseForm(initial({ status: 'WAITING', assigneeId: 'staff-02', nextActionDate: '2026-12-10' }))
    expect({ ...form.values }).toEqual({
      status: 'WAITING',
      priority: 'MEDIUM',
      assigneeId: 'staff-02',
      nextActionDate: '2026-12-10',
      content: '',
    })
    expect(form.errors.value).toEqual([])
    expect(form.firstErrorField.value).toBeUndefined()
  })

  it('エラーは画面の欄の順（次の対応日が対応内容より先）に並ぶ', () => {
    const form = useResponseForm(initial({ status: 'IN_PROGRESS' }))
    expect(form.validate(TODAY)).toBeNull()
    expect(form.errors.value.map(error => error.field)).toEqual(['assigneeId', 'nextActionDate', 'content'])
    expect(form.firstErrorField.value).toBe('assigneeId')
    expect(RESPONSE_FORM_FIELD_ORDER).toEqual(['status', 'priority', 'assigneeId', 'nextActionDate', 'content'])
  })

  it('欄の値を変えると、その欄のエラーだけが消える', async () => {
    const form = useResponseForm(initial({ status: 'IN_PROGRESS' }))
    form.validate(TODAY)

    form.values.content = '折り返し電話した'
    await nextTick()
    expect(form.errors.value.map(error => error.field)).toEqual(['assigneeId', 'nextActionDate'])

    form.values.assigneeId = 'staff-01'
    await nextTick()
    expect(form.errors.value.map(error => error.field)).toEqual(['nextActionDate'])
    expect(form.firstErrorField.value).toBe('nextActionDate')
  })

  it('完了を選ぶと次の対応日を空にし、日付の欄を使えなくする', async () => {
    const form = useResponseForm(initial({ status: 'WAITING', nextActionDate: '2026-12-10' }))
    expect(form.isNextActionDateDisabled.value).toBe(false)

    form.values.status = 'RESOLVED'
    await nextTick()
    expect(form.values.nextActionDate).toBe('')
    expect(form.isNextActionDateDisabled.value).toBe(true)
  })

  it('対応状況によって担当者と次の対応日の必須が変わる', async () => {
    const form = useResponseForm(initial())
    expect([form.isAssigneeRequired.value, form.isNextActionDateRequired.value]).toEqual([false, false])

    form.values.status = 'IN_PROGRESS'
    await nextTick()
    expect([form.isAssigneeRequired.value, form.isNextActionDateRequired.value]).toEqual([true, true])

    form.values.status = 'RESOLVED'
    await nextTick()
    expect([form.isAssigneeRequired.value, form.isNextActionDateRequired.value]).toEqual([true, false])
  })

  it('validate に渡した今日で、過去の日付を判定する', () => {
    const form = useResponseForm(initial({ status: 'IN_PROGRESS', assigneeId: 'staff-01', nextActionDate: '2026-12-04' }))
    form.values.content = 'メモ'
    expect(form.validate('2026-12-04')).not.toBeNull()
    expect(form.validate('2026-12-05')).toBeNull()
    expect(form.errors.value).toEqual([{ field: 'nextActionDate', message: '次の対応日は今日以降の日付にしてください' }])
  })

  it('通れば mutation の入力の形を返す（空文字は null、対応内容は前後の空白を除く）', () => {
    const form = useResponseForm(initial({ priority: 'HIGH' }))
    form.values.content = '  受付の確認をした  '
    expect(form.validate(TODAY)).toEqual({
      status: 'NEW',
      priority: 'HIGH',
      assigneeId: null,
      content: '受付の確認をした',
      nextActionDate: null,
    })
    expect(form.errors.value).toEqual([])
  })

  it('setServerErrors は欄のエラーを入れ、欄に結び付かないものの文を返す', () => {
    const form = useResponseForm(initial())
    const others = form.setServerErrors([
      { field: 'content', message: '対応内容を入力してください' },
      { field: 'inquiryId', message: '問い合わせが見つかりません' },
      { field: 'assigneeId', message: '担当者が見つかりません' },
      { field: 'assigneeId', message: '2 つ目は出さない' },
    ])
    expect(others).toEqual(['問い合わせが見つかりません'])
    expect(form.errors.value).toEqual([
      { field: 'assigneeId', message: '担当者が見つかりません' },
      { field: 'content', message: '対応内容を入力してください' },
    ])
  })

  it('setServerErrors は前のエラーを置き換える', () => {
    const form = useResponseForm(initial({ status: 'IN_PROGRESS' }))
    form.validate(TODAY)
    form.setServerErrors([{ field: 'priority', message: '優先度の値が正しくありません' }])
    expect(form.errors.value.map(error => error.field)).toEqual(['priority'])
  })
})
