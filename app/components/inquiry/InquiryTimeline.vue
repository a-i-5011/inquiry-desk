<script setup lang="ts">
/**
 * 対応履歴。受け取った順（新しい順）に ol で並べる。
 * 変更した項目は「対応状況: 未対応 → 対応中」の形にする（担当者はスタッフ名、日付は表示の形）。
 * Figma: Screens / 詳細 1280（node-id 10:185）の「対応履歴」。
 */
import type { InquiryDetailQuery } from '~/graphql/generated/graphql'
import { formatFieldChange } from '~/utils/responseChanges'
import type { StaffNameOf } from '~/utils/responseChanges'
import { formatDateTime } from '#shared/utils/date'

export type TimelineResponse = NonNullable<InquiryDetailQuery['inquiry']>['responses'][number]

const { responses, staffNameOf } = defineProps<{
  responses: readonly TimelineResponse[]
  /** スタッフ ID から名前を引く関数（担当者の変更の表示に使う） */
  staffNameOf: StaffNameOf
}>()
</script>

<template>
  <ol
    v-if="responses.length > 0"
    class="flex flex-col"
  >
    <li
      v-for="response in responses"
      :key="response.id"
      class="flex flex-col gap-1 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0"
    >
      <p class="text-xs text-text-muted">
        <time :datetime="response.createdAt">{{ formatDateTime(response.createdAt) }}</time>
        <span aria-hidden="true"> ・ </span><span class="sr-only">、対応者 </span>{{ response.staff.name }}
      </p>
      <ul
        v-if="response.changes.length > 0"
        class="flex flex-col text-sm font-bold"
        aria-label="変更した項目"
      >
        <li
          v-for="change in response.changes"
          :key="change.field"
        >
          {{ formatFieldChange(change, staffNameOf) }}
        </li>
      </ul>
      <!-- 改行を保つ（pre-wrap）。前後の空白だけのテキストは Vue のテンプレートの変換で消える -->
      <p class="text-sm break-words whitespace-pre-wrap">
        {{ response.content }}
      </p>
    </li>
  </ol>
  <p
    v-else
    class="text-sm text-text-muted"
  >
    まだ対応の記録はありません
  </p>
</template>
