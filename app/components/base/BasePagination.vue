<script setup lang="ts">
/**
 * ページ移動。番号を押すと update:page を返す（URL の書き換えは使う側が行う）。
 * 1024px 以上: 前へ・番号（端と前後2つ、間は …）・次へ。768〜1023px: 前後1つだけ。767px 以下: 前へ・「3 / 7 ページ」・次へ。
 */
import { computed } from 'vue'

const { page, totalPages, label = 'ページ移動' } = defineProps<{
  page: number
  totalPages: number
  /** nav の名前（読み上げ用） */
  label?: string
}>()

const emit = defineEmits<{
  'update:page': [page: number]
}>()

type Item = { type: 'page', page: number } | { type: 'gap', key: string }

function pagesAround(range: number): Item[] {
  const items: Item[] = []
  const from = Math.max(2, page - range)
  const to = Math.min(totalPages - 1, page + range)
  items.push({ type: 'page', page: 1 })
  if (from > 2) items.push({ type: 'gap', key: 'gap-start' })
  for (let p = from; p <= to; p++) items.push({ type: 'page', page: p })
  if (to < totalPages - 1) items.push({ type: 'gap', key: 'gap-end' })
  if (totalPages > 1) items.push({ type: 'page', page: totalPages })
  return items
}

const wideItems = computed(() => pagesAround(2))
const narrowItems = computed(() => pagesAround(1))
const isFirst = computed(() => page <= 1)
const isLast = computed(() => page >= totalPages)

function go(target: number) {
  if (target < 1 || target > totalPages || target === page) return
  emit('update:page', target)
}

const buttonClass = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm font-bold lg:min-h-10 lg:min-w-10'
const pageClass = (p: number) => [
  buttonClass,
  p === page ? 'border-primary bg-primary text-text-inverse' : 'border-border-strong bg-surface text-text hover:bg-surface-muted',
]
const edgeClass = (isDisabled: boolean) => [
  buttonClass,
  isDisabled ? 'cursor-not-allowed border-border bg-surface-muted text-text-muted' : 'border-border-strong bg-surface text-text hover:bg-surface-muted',
]
</script>

<template>
  <nav
    v-if="totalPages > 0"
    class="w-full md:w-auto"
    :aria-label="label"
  >
    <ul class="flex items-center gap-2">
      <li class="flex-1 md:flex-none">
        <button
          type="button"
          class="w-full"
          :class="edgeClass(isFirst)"
          :disabled="isFirst"
          @click="go(page - 1)"
        >
          前へ
        </button>
      </li>
      <li class="md:hidden">
        <span class="px-2 text-sm font-bold whitespace-nowrap">{{ page }} / {{ totalPages }} ページ</span>
      </li>
      <li
        v-for="item in wideItems"
        :key="item.type === 'page' ? item.page : item.key"
        class="hidden lg:block"
      >
        <button
          v-if="item.type === 'page'"
          type="button"
          :class="pageClass(item.page)"
          :aria-current="item.page === page ? 'page' : undefined"
          :aria-label="`${item.page} ページ目`"
          @click="go(item.page)"
        >
          {{ item.page }}
        </button>
        <span
          v-else
          aria-hidden="true"
          class="text-text-muted"
        >…</span>
      </li>
      <li
        v-for="item in narrowItems"
        :key="`narrow-${item.type === 'page' ? item.page : item.key}`"
        class="hidden md:block lg:hidden"
      >
        <button
          v-if="item.type === 'page'"
          type="button"
          :class="pageClass(item.page)"
          :aria-current="item.page === page ? 'page' : undefined"
          :aria-label="`${item.page} ページ目`"
          @click="go(item.page)"
        >
          {{ item.page }}
        </button>
        <span
          v-else
          aria-hidden="true"
          class="text-text-muted"
        >…</span>
      </li>
      <li class="flex-1 md:flex-none">
        <button
          type="button"
          class="w-full"
          :class="edgeClass(isLast)"
          :disabled="isLast"
          @click="go(page + 1)"
        >
          次へ
        </button>
      </li>
    </ul>
  </nav>
</template>
