<script setup lang="ts" generic="T extends string">
/**
 * 複数を選ぶチェックボックスの組（fieldset と legend）。
 * 選んだ値は options の順に並べて返す。
 */
import type { SelectOption } from './BaseSelect.vue'

const { legend, options, isLegendHidden = false } = defineProps<{
  legend: string
  options: readonly SelectOption<T>[]
  isLegendHidden?: boolean
}>()

const model = defineModel<T[]>({ required: true })

function toggle(value: T, isChecked: boolean) {
  const next = new Set(model.value)
  if (isChecked) next.add(value)
  else next.delete(value)
  model.value = options.map(option => option.value).filter(v => next.has(v))
}

function onChange(value: T, event: Event) {
  if (event.target instanceof HTMLInputElement) toggle(value, event.target.checked)
}
</script>

<template>
  <fieldset class="flex flex-col gap-1">
    <legend
      class="mb-1 text-sm font-bold"
      :class="isLegendHidden && 'sr-only'"
    >
      {{ legend }}
    </legend>
    <label
      v-for="option in options"
      :key="option.value"
      class="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-sm hover:bg-surface-muted lg:min-h-10"
    >
      <input
        type="checkbox"
        class="size-4 accent-primary"
        :value="option.value"
        :checked="model.includes(option.value)"
        @change="onChange(option.value, $event)"
      >
      {{ option.label }}
    </label>
  </fieldset>
</template>
