<script setup lang="ts">
/**
 * 読み込み中の表示。行の形のプレースホルダーと、読み上げ用の文。
 */
const { label = '読み込んでいます', rows = 5 } = defineProps<{
  /** 読み上げる文 */
  label?: string
  /** プレースホルダーの行の数 */
  rows?: number
}>()
</script>

<template>
  <div
    role="status"
    class="rounded-lg border border-border bg-surface p-4"
  >
    <span class="sr-only">{{ label }}</span>
    <div
      aria-hidden="true"
      class="flex flex-col gap-3"
    >
      <div
        v-for="row in rows"
        :key="row"
        class="h-6 rounded-sm bg-surface-muted motion-safe:animate-pulse"
      />
    </div>
  </div>
</template>
