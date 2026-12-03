<script setup lang="ts" generic="T extends string">
/**
 * 1つを選ぶ欄（ネイティブの select）。
 * 選んだ値は update:modelValue で返す。選択肢にない値は返さない。
 */
import { useId } from 'vue'

export interface SelectOption<V extends string> {
  value: V
  label: string
}

const { label, options, hint, isLabelHidden = false } = defineProps<{
  label: string
  options: readonly SelectOption<T>[]
  hint?: string
  isLabelHidden?: boolean
}>()

const model = defineModel<T>({ required: true })

const id = useId()
const hintId = `${id}-hint`

function onChange(event: Event) {
  const target = event.target
  if (!(target instanceof HTMLSelectElement)) return
  const selected = options.find(option => option.value === target.value)
  if (selected) model.value = selected.value
}
</script>

<template>
  <div class="flex flex-col gap-1">
    <label
      :for="id"
      class="text-sm font-bold"
      :class="isLabelHidden && 'sr-only'"
    >{{ label }}</label>
    <select
      :id="id"
      :value="model"
      :aria-describedby="hint ? hintId : undefined"
      class="min-h-11 w-full min-w-0 rounded-md border border-border-strong bg-surface px-3 text-sm text-text lg:min-h-10"
      @change="onChange"
    >
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
    <p
      v-if="hint"
      :id="hintId"
      class="text-xs text-text-muted"
    >
      {{ hint }}
    </p>
  </div>
</template>
