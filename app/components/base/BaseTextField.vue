<script setup lang="ts">
/**
 * 1行の入力欄。label・補足（hint）・エラーを欄に結び付ける。
 * 渡した属性（placeholder、@keydown など）は input に付く。
 * Figma: Components / TextField（node-id 4:71）。
 */
import { computed, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const { label, hint, error, type = 'text', isDisabled = false, isLabelHidden = false } = defineProps<{
  label: string
  hint?: string
  /** エラーの文。渡すと aria-invalid になる */
  error?: string
  type?: 'text' | 'search' | 'email' | 'tel'
  isDisabled?: boolean
  /** ラベルを読み上げ専用にする（見た目で分かるとき） */
  isLabelHidden?: boolean
}>()

const model = defineModel<string>({ default: '' })

const id = useId()
const hintId = `${id}-hint`
const errorId = `${id}-error`
const describedBy = computed(() => [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div class="flex flex-col gap-1">
    <label
      :for="id"
      class="text-sm font-bold"
      :class="isLabelHidden && 'sr-only'"
    >{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :type="type"
      :disabled="isDisabled"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="min-h-11 w-full min-w-0 rounded-md border bg-surface px-3 text-sm text-text placeholder:text-text-muted disabled:cursor-not-allowed disabled:bg-surface-muted lg:min-h-10"
      :class="error ? 'border-danger' : 'border-border-strong'"
    >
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
