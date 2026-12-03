<script setup lang="ts">
/**
 * 問い合わせの一覧。
 * 1024px 以上: 表（6列）。768〜1023px: 表（4列、受付日と種別は件名の下）。767px 以下: カードの並び。
 * 詳細へのリンクは <a href> で描き、修飾キーなしのクリックだけ open を返す（ページ側でクライアントの遷移にする）。
 * NuxtLink を使わないのは、Nuxt の外（Storybook）でも動かすため。
 */
import InquiryPriorityBadge from './InquiryPriorityBadge.vue'
import InquiryStatusBadge from './InquiryStatusBadge.vue'
import type { InquiryListQuery } from '~/graphql/generated/graphql'
import { INQUIRY_CATEGORY_LABELS } from '#shared/utils/options'
import { formatDateTime } from '#shared/utils/date'

export type InquiryListItem = InquiryListQuery['inquiries']['items'][number]

const { items, hrefOf, caption = '問い合わせ一覧' } = defineProps<{
  items: readonly InquiryListItem[]
  /** 詳細の URL を返す関数 */
  hrefOf: (id: string) => string
  caption?: string
}>()

const emit = defineEmits<{
  open: [id: string]
}>()

function onClick(event: MouseEvent, id: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  emit('open', id)
}

const assigneeName = (item: InquiryListItem) => item.assignee?.name ?? '未割り当て'
</script>

<template>
  <div>
    <table class="hidden w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-lg border border-border bg-surface text-sm md:table">
      <caption class="sr-only">
        {{ caption }}
      </caption>
      <thead class="bg-surface-muted text-xs text-text-muted">
        <tr>
          <th
            scope="col"
            class="hidden w-40 px-4 py-3 text-left font-bold lg:table-cell"
          >
            受付日
          </th>
          <th
            scope="col"
            class="px-4 py-3 text-left font-bold"
          >
            件名<span class="lg:hidden"> / 受付日・種別</span>
          </th>
          <th
            scope="col"
            class="hidden w-32 px-4 py-3 text-left font-bold lg:table-cell"
          >
            種別
          </th>
          <th
            scope="col"
            class="w-20 px-4 py-3 text-left font-bold"
          >
            優先度
          </th>
          <th
            scope="col"
            class="w-28 px-4 py-3 text-left font-bold"
          >
            対応状況
          </th>
          <th
            scope="col"
            class="w-32 px-4 py-3 text-left font-bold"
          >
            担当者
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item in items"
          :key="item.id"
          class="hover:bg-surface-muted"
        >
          <td class="hidden border-t border-border px-4 py-3 whitespace-nowrap lg:table-cell">
            {{ formatDateTime(item.receivedAt) }}
          </td>
          <td class="border-t border-border px-4 py-3">
            <a
              :href="hrefOf(item.id)"
              :title="item.subject"
              class="block truncate text-primary underline hover:text-primary-hover"
              @click="onClick($event, item.id)"
            >{{ item.subject }}</a>
            <p class="mt-1 text-xs text-text-muted lg:hidden">
              {{ formatDateTime(item.receivedAt) }}・{{ INQUIRY_CATEGORY_LABELS[item.category] }}
            </p>
          </td>
          <td class="hidden border-t border-border px-4 py-3 lg:table-cell">
            {{ INQUIRY_CATEGORY_LABELS[item.category] }}
          </td>
          <td class="border-t border-border px-4 py-3">
            <InquiryPriorityBadge :priority="item.priority" />
          </td>
          <td class="border-t border-border px-4 py-3">
            <InquiryStatusBadge :status="item.status" />
          </td>
          <td class="truncate border-t border-border px-4 py-3">
            {{ assigneeName(item) }}
          </td>
        </tr>
      </tbody>
    </table>

    <ul
      class="flex flex-col gap-3 md:hidden"
      :aria-label="caption"
    >
      <!--
        カード全体を押せるようにするが、リンクの中身は件名だけにする（リンクの名前と見えている文字を一致させるため。
        WCAG 2.5.3、axe の label-content-name-mismatch）。押せる範囲は a の ::after をカードいっぱいに広げて作る
      -->
      <li
        v-for="item in items"
        :key="item.id"
        class="relative flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 hover:bg-surface-muted"
      >
        <a
          :href="hrefOf(item.id)"
          :aria-describedby="`card-${item.id}-meta`"
          class="line-clamp-2 font-bold text-primary underline after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
          @click="onClick($event, item.id)"
        >{{ item.subject }}</a>
        <span
          :id="`card-${item.id}-meta`"
          class="flex flex-col gap-2"
        >
          <span class="flex flex-wrap gap-2">
            <InquiryStatusBadge :status="item.status" />
            <InquiryPriorityBadge
              :priority="item.priority"
              has-label-prefix
            />
          </span>
          <span class="text-xs text-text-muted">
            {{ formatDateTime(item.receivedAt) }}・{{ INQUIRY_CATEGORY_LABELS[item.category] }}・{{ assigneeName(item) }}
          </span>
        </span>
      </li>
    </ul>
  </div>
</template>
