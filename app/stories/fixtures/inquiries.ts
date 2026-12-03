/**
 * ストーリー用のダミーデータ。氏名・会社名・連絡先はすべて架空のもの。
 * 型は codegen で生成した GraphQL の型から取る（サーバーの形とずれたら型チェックで分かる）。
 */
import { dateTimeFromToday, daysFromToday } from '../dates'
import type { SelectOption } from '~/components/base/BaseSelect.vue'
import type { InquiryListItem } from '~/components/inquiry/InquiryTable.vue'
import type { TimelineResponse } from '~/components/inquiry/InquiryTimeline.vue'
import type { StaffNameOf } from '~/utils/responseChanges'

export const STAFF = [
  { id: 'staff-01', name: '山田 花子' },
  { id: 'staff-02', name: '佐々木 健' },
  { id: 'staff-03', name: '高橋 美咲' },
  { id: 'staff-04', name: '伊藤 大輔' },
] as const

export const staffOptions: SelectOption<string>[] = STAFF.map(staff => ({ value: staff.id, label: staff.name }))

export const staffNameOf: StaffNameOf = id => STAFF.find(staff => staff.id === id)?.name

const [yamada, sasaki, takahashi] = STAFF

export const inquiryListItems: InquiryListItem[] = [
  { id: 'INQ-000105', receivedAt: dateTimeFromToday(0, 10, 12), subject: '請求書の宛名を変更したい', category: 'BILLING', priority: 'MEDIUM', status: 'NEW', assignee: null },
  { id: 'INQ-000104', receivedAt: dateTimeFromToday(0, 9, 40), subject: 'ログイン後に画面が真っ白になる', category: 'BUG', priority: 'HIGH', status: 'IN_PROGRESS', assignee: yamada },
  { id: 'INQ-000103', receivedAt: dateTimeFromToday(-1, 16, 5), subject: '年間契約の途中で人数を増やせるか', category: 'PRODUCT', priority: 'LOW', status: 'WAITING', assignee: sasaki },
  { id: 'INQ-000102', receivedAt: dateTimeFromToday(-1, 11, 30), subject: 'CSV の書き出しで文字化けする。Excel で開くと日本語が読めない状態になり、取引先への提出に間に合わない', category: 'BUG', priority: 'HIGH', status: 'WAITING', assignee: takahashi },
  { id: 'INQ-000101', receivedAt: dateTimeFromToday(-2, 14, 20), subject: '領収書を再発行してほしい', category: 'BILLING', priority: 'MEDIUM', status: 'RESOLVED', assignee: sasaki },
  { id: 'INQ-000100', receivedAt: dateTimeFromToday(-3, 9, 0), subject: 'その他の問い合わせ', category: 'OTHER', priority: 'LOW', status: 'RESOLVED', assignee: null },
]

/** 対応履歴（新しい順） */
export const timelineResponses: TimelineResponse[] = [
  {
    id: 'RES-3',
    createdAt: dateTimeFromToday(0, 11, 15),
    staff: yamada,
    content: 'お客様に再現手順を伺い、開発担当に共有しました。回答をお待ちいただくようお伝えしています。',
    changes: [
      { field: 'status', before: 'IN_PROGRESS', after: 'WAITING' },
      { field: 'nextActionDate', before: null, after: daysFromToday(2) },
    ],
  },
  {
    id: 'RES-2',
    createdAt: dateTimeFromToday(0, 10, 2),
    staff: sasaki,
    content: '担当を山田さんに引き継ぎます。',
    changes: [
      { field: 'assigneeId', before: 'staff-02', after: 'staff-01' },
      { field: 'priority', before: 'MEDIUM', after: 'HIGH' },
    ],
  },
  {
    id: 'RES-1',
    createdAt: dateTimeFromToday(0, 9, 45),
    staff: sasaki,
    content: '受け付けました。状況を確かめます。',
    changes: [
      { field: 'status', before: 'NEW', after: 'IN_PROGRESS' },
      { field: 'assigneeId', before: null, after: 'staff-02' },
    ],
  },
]
