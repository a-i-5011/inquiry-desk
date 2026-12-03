/**
 * 日付の扱い。
 * 日時は ISO 8601（UTC）で持ち、表示と「今日」は Asia/Tokyo で決める。
 * サーバー（SSR）とブラウザでタイムゾーンが違っても、同じ結果になるようにするため。
 */

export const APP_TIME_ZONE = 'Asia/Tokyo'

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const dateFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: APP_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const dateTimeFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: APP_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function partsOf(formatter: Intl.DateTimeFormat, date: Date): Record<string, string> {
  const result: Record<string, string> = {}
  for (const part of formatter.formatToParts(date)) {
    result[part.type] = part.value
  }
  return result
}

/** `YYYY-MM-DD` の形で、実在する日付か */
export function isValidDateString(value: string): boolean {
  const match = DATE_PATTERN.exec(value)
  if (!match) return false
  const y = Number(match[1])
  const m = Number(match[2])
  const d = Number(match[3])
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

/** その時点の Asia/Tokyo での日付（`YYYY-MM-DD`） */
export function todayInTokyo(now: Date = new Date()): string {
  const p = partsOf(dateFormatter, now)
  return `${p.year}-${p.month}-${p.day}`
}

/** `YYYY-MM-DD` を表示用（`2026/12/03`）に。不正な値はそのまま返す */
export function formatDate(value: string): string {
  if (!isValidDateString(value)) return value
  return value.replaceAll('-', '/')
}

/** ISO 8601 の日時を Asia/Tokyo の表示用（`2026/12/03 14:05`）に。不正な値はそのまま返す */
export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const p = partsOf(dateTimeFormatter, date)
  return `${p.year}/${p.month}/${p.day} ${p.hour}:${p.minute}`
}

/** ISO 8601 の日時を Asia/Tokyo の日付だけの表示（`2026/12/03`）に */
export function formatDateOfDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return formatDate(todayInTokyo(date))
}
