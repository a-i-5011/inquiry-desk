import { describe, expect, it } from 'vitest'
import { formatDate, formatDateOfDateTime, formatDateTime, isValidDateString, todayInTokyo } from '#shared/utils/date'

describe('isValidDateString', () => {
  it.each([
    ['2026-12-04', true],
    ['2028-02-29', true],
    ['2027-02-29', false],
    ['2026-04-31', false],
    ['2026-13-01', false],
    ['2026-00-10', false],
    ['2026-1-01', false],
    ['2026/12/04', false],
    ['', false],
  ])('%s → %s', (value, expected) => {
    expect(isValidDateString(value)).toBe(expected)
  })
})

describe('todayInTokyo', () => {
  it('UTC の 15:00 で東京の日付が変わる', () => {
    expect(todayInTokyo(new Date('2026-12-03T14:59:59Z'))).toBe('2026-12-03')
    expect(todayInTokyo(new Date('2026-12-03T15:00:00Z'))).toBe('2026-12-04')
  })

  it('年をまたぐ', () => {
    expect(todayInTokyo(new Date('2026-12-31T15:00:00Z'))).toBe('2027-01-01')
  })
})

describe('formatDate', () => {
  it('YYYY/MM/DD にする', () => {
    expect(formatDate('2026-12-04')).toBe('2026/12/04')
  })

  it('不正な値はそのまま返す', () => {
    expect(formatDate('2026-02-30')).toBe('2026-02-30')
    expect(formatDate('明日')).toBe('明日')
  })
})

describe('formatDateTime', () => {
  it('東京の時刻で、24 時間表記にする', () => {
    expect(formatDateTime('2026-12-03T05:05:00Z')).toBe('2026/12/03 14:05')
    expect(formatDateTime('2026-12-03T15:00:00Z')).toBe('2026/12/04 00:00')
  })

  it('タイムゾーン付きの値も東京に直す', () => {
    expect(formatDateTime('2026-12-03T09:30:00+09:00')).toBe('2026/12/03 09:30')
  })

  it('不正な値はそのまま返す', () => {
    expect(formatDateTime('not a date')).toBe('not a date')
  })
})

describe('formatDateOfDateTime', () => {
  it('東京の日付だけを出す', () => {
    expect(formatDateOfDateTime('2026-12-03T14:59:00Z')).toBe('2026/12/03')
    expect(formatDateOfDateTime('2026-12-03T15:00:00Z')).toBe('2026/12/04')
  })

  it('不正な値はそのまま返す', () => {
    expect(formatDateOfDateTime('')).toBe('')
  })
})
