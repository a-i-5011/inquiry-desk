<script setup lang="ts">
/**
 * 日付の入力欄。中身はネイティブの input type="date"。
 * 値は `YYYY-MM-DD` か空文字。カレンダー・キーボード操作・読み上げ・スマートフォンの選択画面はブラウザに任せる。
 * min・max はカレンダーで選べない日を示すだけで、手で打った値は止めない。範囲の判定は入力チェックで行う。
 */
import { computed, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const { label, hint, error, id: givenId, min, max, isRequired = false, isDisabled = false } = defineProps<{
  label: string
  hint?: string
  /** エラーの文。渡すと aria-invalid になる */
  error?: string
  /** 欄の id。外からフォーカスやリンクで指すときに渡す。省くと自動で作る */
  id?: string
  /** 選べる最初の日（`YYYY-MM-DD`） */
  min?: string
  /** 選べる最後の日（`YYYY-MM-DD`） */
  max?: string
  /** 必須の印（*）を付け、aria-required にする */
  isRequired?: boolean
  isDisabled?: boolean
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
    >{{ label }}<span
      v-if="isRequired"
      class="text-danger"
      aria-hidden="true"
    > *</span></label>
    <input
      :id="id"
      v-model="model"
      v-bind="$attrs"
      type="date"
      :min="min"
      :max="max"
      :disabled="isDisabled"
      :aria-required="isRequired || undefined"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="min-h-11 w-full min-w-0 rounded-md border bg-surface px-3 text-sm text-text disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-muted lg:min-h-10"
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
