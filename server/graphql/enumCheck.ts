/**
 * スキーマの enum と shared/utils/options.ts の値が一致しているかを、型だけで確かめる。
 * どちらかに値を足して片方を直し忘れると、`pnpm typecheck` でここがエラーになる。
 * 実行時には何もしない。
 */
import type { ChannelValue, InquiryCategoryValue, InquirySortValue, InquiryStatusValue, PriorityValue } from '#shared/utils/options'
import type { Channel, InquiryCategory, InquirySort, InquiryStatus, Priority } from './generated/resolvers-types'

type IsEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
type Assert<T extends true> = T

export type EnumCheck = [
  Assert<IsEqual<InquiryStatus, InquiryStatusValue>>,
  Assert<IsEqual<InquiryCategory, InquiryCategoryValue>>,
  Assert<IsEqual<Priority, PriorityValue>>,
  Assert<IsEqual<Channel, ChannelValue>>,
  Assert<IsEqual<InquirySort, InquirySortValue>>,
]
