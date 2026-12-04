import { describe, expect, it } from 'vitest'
import {
  DEFAULT_INQUIRY_LIST_CONDITION,
  KEYWORD_MAX_LENGTH,
  UNASSIGNED,
  countActiveFilters,
  isSameQuery,
  normalizeKeyword,
  parseInquiryListQuery,
  toInquiryListUrlQuery,
  toInquiryListVariables,
} from '~/utils/inquiryListQuery'
import type { InquiryListCondition } from '~/utils/inquiryListQuery'

const condition = (overrides: Partial<InquiryListCondition> = {}): InquiryListCondition => ({
  ...DEFAULT_INQUIRY_LIST_CONDITION,
  statuses: [],
  ...overrides,
})

describe('parseInquiryListQuery（URL → 条件）', () => {
  it('クエリが空なら既定の条件になる', () => {
    expect(parseInquiryListQuery({})).toEqual(DEFAULT_INQUIRY_LIST_CONDITION)
  })

  it('正しい値を読み、小文字の値を enum の大文字にする', () => {
    expect(parseInquiryListQuery({
      page: '3',
      per_page: '50',
      status: ['new', 'in_progress'],
      category: 'bug',
      assignee: 'staff-02',
      q: 'ログイン',
      sort: 'priority_desc',
    })).toEqual({
      page: 3,
      perPage: 50,
      statuses: ['NEW', 'IN_PROGRESS'],
      category: 'BUG',
      assignee: 'staff-02',
      keyword: 'ログイン',
      sort: 'PRIORITY_DESC',
    })
  })

  it('不正な値は既定値に直す（Phase 4 で確かめた URL の例）', () => {
    expect(parseInquiryListQuery({
      page: '-1',
      status: 'foo',
      per_page: '30',
      sort: 'x',
      category: 'zzz',
      assignee: 'bob',
    })).toEqual(DEFAULT_INQUIRY_LIST_CONDITION)
  })

  it.each([
    ['0'], ['1.5'], ['abc'], ['01'], ['1000000'], [''],
  ])('page=%s は 1 に直す', (page) => {
    expect(parseInquiryListQuery({ page }).page).toBe(1)
  })

  it('page は 999999 まで読む（範囲外はサーバーが直す）', () => {
    expect(parseInquiryListQuery({ page: '999999' }).page).toBe(999999)
  })

  it('同じ名前が複数あれば最初の値を使う', () => {
    expect(parseInquiryListQuery({ page: ['2', '5'], category: ['billing', 'bug'] })).toMatchObject({ page: 2, category: 'BILLING' })
  })

  it('対応状況は知らない値を捨て、重複を除き、定義の順に並べる', () => {
    expect(parseInquiryListQuery({ status: ['resolved', 'foo', 'new', 'resolved', null] }).statuses)
      .toEqual(['NEW', 'RESOLVED'])
  })

  it('担当者は未割り当てとスタッフ ID の形だけを受け付ける', () => {
    expect(parseInquiryListQuery({ assignee: UNASSIGNED }).assignee).toBe(UNASSIGNED)
    expect(parseInquiryListQuery({ assignee: 'staff-99' }).assignee).toBe('staff-99')
    expect(parseInquiryListQuery({ assignee: 'staff-' }).assignee).toBeNull()
    expect(parseInquiryListQuery({ assignee: 'STAFF-01' }).assignee).toBeNull()
  })

  it('キーワードは前後の空白を除き、100 文字で切る', () => {
    expect(parseInquiryListQuery({ q: '  請求書  ' }).keyword).toBe('請求書')
    expect(parseInquiryListQuery({ q: 'あ'.repeat(150) }).keyword).toHaveLength(KEYWORD_MAX_LENGTH)
  })
})

describe('normalizeKeyword', () => {
  it('絵文字を途中で切らず、1 文字として数える', () => {
    const result = normalizeKeyword('😀'.repeat(KEYWORD_MAX_LENGTH + 1))
    expect(Array.from(result)).toHaveLength(KEYWORD_MAX_LENGTH)
    expect(result).toBe('😀'.repeat(KEYWORD_MAX_LENGTH))
  })
})

describe('toInquiryListUrlQuery（条件 → URL）', () => {
  it('既定値の項目は出さない', () => {
    expect(toInquiryListUrlQuery(condition())).toEqual({})
  })

  it('既定値でない項目を小文字の値で出す', () => {
    expect(toInquiryListUrlQuery(condition({
      page: 2,
      perPage: 50,
      statuses: ['IN_PROGRESS', 'WAITING'],
      category: 'BILLING',
      assignee: UNASSIGNED,
      keyword: ' 請求 ',
      sort: 'RECEIVED_AT_ASC',
    }))).toEqual({
      page: '2',
      per_page: '50',
      status: ['in_progress', 'waiting'],
      category: 'billing',
      assignee: 'unassigned',
      q: '請求',
      sort: 'received_at_asc',
    })
  })

  it('空白だけのキーワードは出さない', () => {
    expect(toInquiryListUrlQuery(condition({ keyword: '   ' }))).toEqual({})
  })

  it('URL → 条件 → URL で元に戻る', () => {
    const query = { page: '4', status: ['new', 'waiting'], assignee: 'staff-03', q: 'ログイン' }
    expect(toInquiryListUrlQuery(parseInquiryListQuery(query))).toEqual(query)
  })
})

describe('toInquiryListVariables（条件 → GraphQL の変数）', () => {
  it('既定の条件では絞り込みがすべて null になる', () => {
    expect(toInquiryListVariables(condition())).toEqual({
      filter: { statuses: null, category: null, assigneeId: null, unassigned: null, keyword: null },
      sort: 'RECEIVED_AT_DESC',
      page: 1,
      perPage: 20,
    })
  })

  it('未割り当ては unassigned: true にし、assigneeId は送らない', () => {
    expect(toInquiryListVariables(condition({ assignee: UNASSIGNED })).filter)
      .toMatchObject({ assigneeId: null, unassigned: true })
  })

  it('スタッフ ID は assigneeId にし、unassigned は送らない', () => {
    expect(toInquiryListVariables(condition({ assignee: 'staff-01' })).filter)
      .toMatchObject({ assigneeId: 'staff-01', unassigned: null })
  })

  it('対応状況とキーワードを渡す。配列は条件と別のものにする', () => {
    const statuses: InquiryListCondition['statuses'] = ['NEW']
    const variables = toInquiryListVariables(condition({ statuses, keyword: ' ログイン ' }))
    expect(variables.filter).toMatchObject({ statuses: ['NEW'], keyword: 'ログイン' })
    expect(variables.filter?.statuses).not.toBe(statuses)
  })
})

describe('isSameQuery', () => {
  it('キーの順は問わない', () => {
    expect(isSameQuery({ page: '2', q: 'a' }, { q: 'a', page: '2' })).toBe(true)
  })

  it('1 つの値と 1 要素の配列は同じ', () => {
    expect(isSameQuery({ status: 'new' }, { status: ['new'] })).toBe(true)
  })

  it('配列は順まで比べる', () => {
    expect(isSameQuery({ status: ['new', 'waiting'] }, { status: ['waiting', 'new'] })).toBe(false)
  })

  it('片方にしか無いキー、値の違いを見分ける', () => {
    expect(isSameQuery({ page: '2' }, {})).toBe(false)
    expect(isSameQuery({ page: '2' }, { page: '3' })).toBe(false)
    expect(isSameQuery({ page: undefined }, {})).toBe(true)
  })
})

describe('countActiveFilters', () => {
  it('対応状況・種別・担当者の数を数える（キーワードは数えない）', () => {
    expect(countActiveFilters(condition())).toBe(0)
    expect(countActiveFilters(condition({ statuses: ['NEW', 'WAITING'], keyword: 'x' }))).toBe(1)
    expect(countActiveFilters(condition({ statuses: ['NEW'], category: 'BUG', assignee: UNASSIGNED }))).toBe(3)
  })
})
