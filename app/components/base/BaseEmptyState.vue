<script setup lang="ts">
/**
 * 表示するものが無いときの表示。操作（条件の解除など）はスロットで渡す。
 */
const { title, description } = defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-12 text-center">
    <p class="text-lg font-bold">
      {{ title }}
    </p>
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
