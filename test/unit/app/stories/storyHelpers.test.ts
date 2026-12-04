import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dateTimeFromToday, daysFromToday } from '~/stories/dates'
import { parseThemeTokens, tokensOf } from '~/stories/tokens/themeTokens'
import mainCss from '~/assets/css/main.css?raw'

describe('parseThemeTokens', () => {
  it('@theme の中の変数を順に取り出し、コメント・initial・ワイルドカードを除く', () => {
    const css = `
@import "tailwindcss";
:root { --outside: 1px; }
@theme {
  --color-*: initial;
  /* 主色 */
  --color-primary: #1d4ed8;
  --color-text:#111827 ;
  --font-sans: "Noto Sans JP Variable", sans-serif;
  /* --color-commented: red; */
  --spacing: 0.25rem;
}
.other { --after: 2px; }
`
    expect(parseThemeTokens(css)).toEqual([
      { name: '--color-primary', value: '#1d4ed8' },
      { name: '--color-text', value: '#111827' },
      { name: '--font-sans', value: '"Noto Sans JP Variable", sans-serif' },
      { name: '--spacing', value: '0.25rem' },
    ])
  })

  it('@theme が無ければ空', () => {
    expect(parseThemeTokens(':root { --x: 1px; }')).toEqual([])
  })

  it('main.css から色のトークンを読める', () => {
    const tokens = parseThemeTokens(mainCss)
    expect(tokensOf(tokens, '--color-').map(token => token.name)).toContain('--color-danger-hover')
    expect(tokens.every(token => token.value !== '' && !token.value.includes(';'))).toBe(true)
  })
})

describe('tokensOf', () => {
  it('接頭辞で絞る', () => {
    const tokens = [
      { name: '--color-primary', value: '#000' },
      { name: '--radius-md', value: '6px' },
    ]
    expect(tokensOf(tokens, '--radius-')).toEqual([{ name: '--radius-md', value: '6px' }])
  })
})

describe('dates（ストーリーの日付）', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('今日（東京）からの相対で日付を作る。月と年をまたぐ', () => {
    vi.setSystemTime(new Date('2026-12-31T15:30:00Z')) // 東京では 2027-01-01 00:30
    expect(daysFromToday(0)).toBe('2027-01-01')
    expect(daysFromToday(-1)).toBe('2026-12-31')
    expect(daysFromToday(31)).toBe('2027-02-01')
  })

  it('日時は東京の時刻で作り、UTC の ISO 8601 で返す', () => {
    vi.setSystemTime(new Date('2026-12-04T01:00:00Z')) // 東京では 2026-12-04 10:00
    expect(dateTimeFromToday(0, 9, 5)).toBe('2026-12-04T00:05:00.000Z')
    expect(dateTimeFromToday(-1, 23)).toBe('2026-12-03T14:00:00.000Z')
  })
})
