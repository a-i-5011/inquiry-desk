<script setup lang="ts">
/**
 * 1行の入力欄。label・補足（hint）・エラーを欄に結び付ける。
 * 渡した属性（placeholder、@keydown など）は input に付く。
 * Figma: Components / TextField（node-id 4:71）。
 */
import { computed, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const { label, hint, error, id: givenId, type = 'text', isRequired = false, isDisabled = false, isLabelHidden = false } = defineProps<{
  label: string
  hint?: string
  /** エラーの文。渡すと aria-invalid になる */
  error?: string
  /** 欄の id。外からフォーカスやリンクで指すときに渡す。省くと自動で作る */
  id?: string
  type?: 'text' | 'search' | 'email' | 'tel'
  /** 必須の印（*）を付け、aria-required にする */
  isRequired?: boolean
  isDisabled?: boolean
  /** ラベルを読み上げ専用にする（見た目で分かるとき） */
  isLabelHidden?: boolean
}>()

const model = defineModel<string>({ default: '' })

const autoId = useId()
const id = computed(() => givenId ?? autoId)
const hintId = computed(() => `${id.value}-hint`)
const errorId = computed(() => `${id.value}-error`)
const describedBy = computed(() => [hint && hintId.value, error && errorId.value].filter(Boolean).join(' ') || undefined)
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
    <input
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :type="type"
      :disabled="isDisabled"
      :aria-required="isRequired || undefined"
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
