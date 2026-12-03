/**
 * ストーリーで使う日付。ストーリーが日によって古くならない（入力チェックで「今日以降」に引っかからない）よう、
 * 今日（東京）からの相対で作る。
 */
import { todayInTokyo } from '#shared/utils/date'

/** 今日から days 日後（負なら前）の `YYYY-MM-DD` */
export function daysFromToday(days: number): string {
  const date = new Date(`${todayInTokyo()}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** 今日から days 日後の hour 時 minute 分（東京）の ISO 8601 */
export function dateTimeFromToday(days: number, hour: number, minute = 0): string {
  const hh = String(hour).padStart(2, '0')
  const mm = String(minute).padStart(2, '0')
  return new Date(`${daysFromToday(days)}T${hh}:${mm}:00+09:00`).toISOString()
}
