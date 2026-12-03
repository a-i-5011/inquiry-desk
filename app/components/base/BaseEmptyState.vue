<script setup lang="ts">
/**
 * 表示するものが無いときの表示。操作（条件の解除など）はスロットで渡す。
 */
const { title, description, titleTag = 'p' } = defineProps<{
  title: string
  description?: string
  /** 見出しの要素。ページの主な内容になるとき（見つからないなど）は h1 にする */
  titleTag?: 'p' | 'h1' | 'h2'
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-12 text-center">
    <component
      :is="titleTag"
      class="text-lg font-bold"
    >
      {{ title }}
    </component>
    <p
      v-if="description"
      class="text-sm text-text-muted"
    >
      {{ description }}
    </p>
    <div
      v-if="$slots.default"
      class="mt-2"
    >
      <slot />
    </div>
  </div>
</template>
