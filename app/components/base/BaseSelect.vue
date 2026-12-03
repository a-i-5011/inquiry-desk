<script setup lang="ts" generic="T extends string">
/**
 * 1つを選ぶ欄（ネイティブの select）。
 * 選んだ値は update:modelValue で返す。選択肢にない値は返さない。
 * label・補足（hint）・エラーを欄に結び付ける（BaseTextField と同じ形）。
 */
import { computed, useId } from 'vue'

export interface SelectOption<V extends string> {
  value: V
  label: string
}

const { label, options, hint, error, id: givenId, isRequired = false, isDisabled = false, isLabelHidden = false } = defineProps<{
  label: string
  options: readonly SelectOption<T>[]
  hint?: string
  /** エラーの文。渡すと aria-invalid になる */
  error?: string
  /** 欄の id。外からフォーカスやリンクで指すときに渡す。省くと自動で作る */
  id?: string
  /** 必須の印（*）を付け、aria-required にする */
  isRequired?: boolean
  isDisabled?: boolean
  isLabelHidden?: boolean
}>()

const model = defineModel<T>({ required: true })

const autoId = useId()
const id = computed(() => givenId ?? autoId)
const hintId = computed(() => `${id.value}-hint`)
const errorId = computed(() => `${id.value}-error`)
const describedBy = computed(() => [hint && hintId.value, error && errorId.value].filter(Boolean).join(' ') || undefined)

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
    >{{ label }}<span
      v-if="isRequired"
      class="text-danger"
      aria-hidden="true"
    > *</span></label>
    <select
      :id="id"
      :value="model"
      :disabled="isDisabled"
      :aria-required="isRequired || undefined"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="min-h-11 w-full min-w-0 rounded-md border bg-surface px-3 text-sm text-text disabled:cursor-not-allowed disabled:bg-surface-muted lg:min-h-10"
      :class="error ? 'border-danger' : 'border-border-strong'"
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
    <p
      v-if="error"
      :id="errorId"
      class="text-xs font-bold text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
