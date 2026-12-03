<script setup lang="ts">
/**
 * 複数行の入力欄。label・補足（hint）・エラー・文字数を欄に結び付ける。
 * 渡した属性（placeholder など）は textarea に付く。
 * maxLength を渡すと「12 / 2000」を出す。数え方はコードポイント（絵文字を2文字と数えない）。
 * ネイティブの maxlength は付けない（UTF-16 の単位で数え、超えた分を黙って切るため）。超えたかどうかは入力チェックで伝える。
 */
import { computed, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const { label, hint, error, id: givenId, rows = 5, maxLength, isRequired = false, isDisabled = false } = defineProps<{
  label: string
  hint?: string
  /** エラーの文。渡すと aria-invalid になる */
  error?: string
  /** 欄の id。外からフォーカスやリンクで指すときに渡す。省くと自動で作る */
  id?: string
  rows?: number
  /** 文字数の上限。渡すと今の文字数を出す */
  maxLength?: number
  /** 必須の印（*）を付け、aria-required にする */
  isRequired?: boolean
  isDisabled?: boolean
}>()

const model = defineModel<string>({ default: '' })

const autoId = useId()
const id = computed(() => givenId ?? autoId)
const hintId = computed(() => `${id.value}-hint`)
const countId = computed(() => `${id.value}-count`)
const errorId = computed(() => `${id.value}-error`)
const describedBy = computed(() =>
  [hint && hintId.value, maxLength !== undefined && countId.value, error && errorId.value].filter(Boolean).join(' ') || undefined,
)

const length = computed(() => Array.from(model.value).length)
const isOver = computed(() => maxLength !== undefined && length.value > maxLength)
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
    <textarea
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :rows="rows"
      :disabled="isDisabled"
      :aria-required="isRequired || undefined"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="w-full min-w-0 resize-y rounded-md border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted disabled:cursor-not-allowed disabled:bg-surface-muted"
      :class="error ? 'border-danger' : 'border-border-strong'"
    />
    <div
      v-if="hint || maxLength !== undefined"
      class="flex justify-between gap-4 text-xs text-text-muted"
    >
      <p
        v-if="hint"
        :id="hintId"
      >
        {{ hint }}
      </p>
      <p
        v-if="maxLength !== undefined"
        :id="countId"
        class="ml-auto tabular-nums"
        :class="isOver && 'font-bold text-danger'"
      >
        <span class="sr-only">文字数 </span>{{ length }} / {{ maxLength }}
      </p>
    </div>
    <p
      v-if="error"
      :id="errorId"
      class="text-xs font-bold text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
