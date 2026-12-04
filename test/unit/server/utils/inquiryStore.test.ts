import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PRIORITIES } from '#shared/utils/options'

/**
 * inquiryStore はモジュールの中にデータを持ち、addResponse で書き換える。
 * テストごとに読み込み直して、ほかのテストに書き換えが残らないようにする。
 */
async function loadStore() {
  vi.resetModules()
  return import('../../../../server/utils/inquiryStore')
}

let store: Awaited<ReturnType<typeof loadStore>>

beforeEach(async () => {
  store = await loadStore()
})

describe('listInquiries: 絞り込み', () => {
  it('条件が無ければ全件（100 件）を対象にする', () => {
    expect(store.listInquiries({}).total).toBe(100)
  })

  it('対応状況（複数）で絞る', () => {
    const result = store.listInquiries({ filter: { statuses: ['NEW', 'WAITING'] }, perPage: 50 })
    expect(result.total).toBeGreaterThan(0)
    expect(result.total).toBeLessThan(100)
    expect(result.items.every(item => item.status === 'NEW' || item.status === 'WAITING')).toBe(true)
  })

  it('空の対応状況は絞らない', () => {
    expect(store.listInquiries({ filter: { statuses: [] } }).total).toBe(100)
  })

  it('種別で絞る', () => {
    const result = store.listInquiries({ filter: { category: 'BUG' }, perPage: 50 })
    expect(result.total).toBeGreaterThan(0)
    expect(result.items.every(item => item.category === 'BUG')).toBe(true)
  })

  it('担当者と未割り当てで絞る', () => {
    const assigned = store.listInquiries({ filter: { assigneeId: 'staff-01' }, perPage: 50 })
    const unassigned = store.listInquiries({ filter: { unassigned: true }, perPage: 50 })
    expect(assigned.total).toBeGreaterThan(0)
    expect(assigned.items.every(item => item.assigneeId === 'staff-01')).toBe(true)
    expect(unassigned.total).toBeGreaterThan(0)
    expect(unassigned.items.every(item => item.assigneeId === null)).toBe(true)
  })

  it('キーワードは件名・本文・顧客名・会社名から探し、全角半角と大文字小文字をならす', () => {
    const subject = store.findInquiry('INQ-000001')?.subject ?? ''
    const word = Array.from(subject).slice(0, 4).join('')
    const result = store.listInquiries({ filter: { keyword: word }, perPage: 50 })
    expect(result.items.map(item => item.id)).toContain('INQ-000001')

    // 全角の英字で探しても、半角の英字を含むものが見つかる
    const ascii = store.listInquiries({ filter: { keyword: 'csv' }, perPage: 50 })
    const fullWidth = store.listInquiries({ filter: { keyword: 'ＣＳＶ' }, perPage: 50 })
    expect(fullWidth.total).toBe(ascii.total)
  })

  it('前後の空白だけのキーワードは絞らない', () => {
    expect(store.listInquiries({ filter: { keyword: '   ' } }).total).toBe(100)
  })

  it('当てはまるものが無ければ 0 件で、ページは 1 になる', () => {
    const result = store.listInquiries({ filter: { keyword: '存在しないキーワード' }, page: 3 })
    expect(result).toMatchObject({ items: [], total: 0, page: 1 })
  })
})

describe('listInquiries: 並び替え', () => {
  const all = () => store.listInquiries({ perPage: 50 }).items.concat(store.listInquiries({ perPage: 50, page: 2 }).items)

  it('既定は受付日の新しい順', () => {
    const items = all()
    const times = items.map(item => item.receivedAt)
    expect(times).toEqual([...times].sort().reverse())
  })

  it('受付日の古い順', () => {
    const result = store.listInquiries({ sort: 'RECEIVED_AT_ASC', perPage: 50 })
    const times = result.items.map(item => item.receivedAt)
    expect(times).toEqual([...times].sort())
  })

  it('優先度の高い順で、同じ優先度の中は受付日の新しい順', () => {
    const items = [1, 2].flatMap(page => store.listInquiries({ sort: 'PRIORITY_DESC', perPage: 50, page }).items)
    for (let i = 1; i < items.length; i++) {
      const prev = items[i - 1]!
      const curr = items[i]!
      const rankDiff = PRIORITIES.indexOf(curr.priority) - PRIORITIES.indexOf(prev.priority)
      expect(rankDiff).toBeGreaterThanOrEqual(0)
      if (rankDiff === 0) expect(curr.receivedAt <= prev.receivedAt).toBe(true)
    }
  })
})

describe('listInquiries: ページと件数の補正', () => {
  it('件数は 20・50 以外なら 20 にする', () => {
    expect(store.listInquiries({ perPage: 30 }).perPage).toBe(20)
    expect(store.listInquiries({ perPage: 50 }).items).toHaveLength(50)
  })

  it('範囲外のページは最後のページに、1 未満は 1 にする。小数は切り捨てる', () => {
    expect(store.listInquiries({ page: 999 })).toMatchObject({ page: 5 })
    expect(store.listInquiries({ page: 0 }).page).toBe(1)
    expect(store.listInquiries({ page: -3 }).page).toBe(1)
    expect(store.listInquiries({ page: 2.7 }).page).toBe(2)
  })

  it('ページごとに重ならずに切り出す', () => {
    const first = store.listInquiries({ page: 1 }).items.map(item => item.id)
    const second = store.listInquiries({ page: 2 }).items.map(item => item.id)
    expect(first).toHaveLength(20)
    expect(second).toHaveLength(20)
    expect(first.filter(id => second.includes(id))).toEqual([])
  })
})

describe('normalizeKeyword（サーバー）', () => {
  it('空・空白だけなら null、長すぎれば 100 文字で切る', () => {
    expect(store.normalizeKeyword(undefined)).toBeNull()
    expect(store.normalizeKeyword('  ')).toBeNull()
    expect(store.normalizeKeyword(` ${'あ'.repeat(120)} `)).toHaveLength(100)
  })
})

describe('addResponse', () => {
  const NOW = new Date('2026-12-04T01:00:00Z')
  const input = {
    status: 'IN_PROGRESS' as const,
    priority: 'HIGH' as const,
    assigneeId: 'staff-02',
    content: '  折り返し電話した  ',
    nextActionDate: '2026-12-10',
  }

  afterEach(() => {
    vi.useRealTimers()
  })

  it('存在しない ID は inquiryId のエラーにする', () => {
    expect(store.addResponse('INQ-999999', input, NOW)).toEqual({
      ok: false,
      fieldErrors: [{ field: 'inquiryId', message: '問い合わせが見つかりません' }],
    })
  })

  it('入力チェックに通らなければ保存しない', () => {
    const before = structuredClone(store.findInquiry('INQ-000001'))
    const result = store.addResponse('INQ-000001', { ...input, content: '', nextActionDate: '2026-12-03' }, NOW)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.fieldErrors.map(error => error.field)).toEqual(['content', 'nextActionDate'])
    expect(store.findInquiry('INQ-000001')).toEqual(before)
  })

  it('存在しない担当者はエラーにする', () => {
    const result = store.addResponse('INQ-000001', { ...input, assigneeId: 'staff-99' }, NOW)
    expect(result).toEqual({ ok: false, fieldErrors: [{ field: 'assigneeId', message: '担当者が見つかりません' }] })
  })

  it('今日は引数の now（東京）で決める', () => {
    // 東京では 12-04 になっている時刻。12-04 の次の対応日が通る
    const result = store.addResponse('INQ-000001', { ...input, nextActionDate: '2026-12-04' }, new Date('2026-12-03T15:00:00Z'))
    expect(result.ok).toBe(true)
  })

  it('保存すると履歴の先頭に入り、状態と updatedAt が変わる', () => {
    const target = store.findInquiry('INQ-000001')!
    const before = { status: target.status, priority: target.priority, assigneeId: target.assigneeId, nextActionDate: target.nextActionDate }
    const responseCount = target.responses.length

    const result = store.addResponse('INQ-000001', input, NOW)
    expect(result.ok).toBe(true)

    const after = store.findInquiry('INQ-000001')!
    expect(after).toMatchObject({
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assigneeId: 'staff-02',
      nextActionDate: '2026-12-10',
      updatedAt: NOW.toISOString(),
    })
    expect(after.responses).toHaveLength(responseCount + 1)
    const added = after.responses[0]!
    expect(added).toMatchObject({ createdAt: NOW.toISOString(), staffId: 'staff-01', content: '折り返し電話した' })
    expect(added.id).toMatch(/^RES-\d{6}$/)
    // 変わった項目だけを、前後の生の値で記録する
    const expected = (['status', 'priority', 'assigneeId', 'nextActionDate'] as const)
      .filter(field => before[field] !== after[field])
      .map(field => ({ field, before: before[field], after: after[field] }))
    expect(added.changes).toEqual(expected)
  })

  it('状態を変えなければ changes は空になる', () => {
    const target = store.listInquiries({ filter: { statuses: ['NEW'] } }).items.find(item => item.nextActionDate === null)
    if (!target) throw new Error('次の対応日の無い未対応の問い合わせがダミーデータに無い')
    const result = store.addResponse(target.id, {
      status: target.status,
      priority: target.priority,
      assigneeId: target.assigneeId,
      content: 'メモだけ',
      nextActionDate: null,
    }, NOW)
    if (!result.ok) throw new Error(JSON.stringify(result.fieldErrors))
    expect(result.inquiry.responses[0]!.changes).toEqual([])
  })

  it('now を渡さなければ今の時刻を使う', () => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    const result = store.addResponse('INQ-000003', input)
    expect(result.ok).toBe(true)
    expect(store.findInquiry('INQ-000003')!.updatedAt).toBe(NOW.toISOString())
  })

  it('読み込み直すと書き換えは残らない（テストの前提）', async () => {
    store.addResponse('INQ-000001', input, NOW)
    const fresh = await loadStore()
    expect(fresh.findInquiry('INQ-000001')!.updatedAt).not.toBe(NOW.toISOString())
  })
})
