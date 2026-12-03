<script setup lang="ts" generic="T extends string">
/**
 * 複数を選ぶ欄。ボタンで選択肢（チェックボックス）を開き、閉じたときに選んだ値を返す。
 * 1つ選ぶたびに値を返さないのは、使う側が URL を書き換えるとき履歴を積みすぎないようにするため。
 * Esc と欄の外を押したときも閉じ、Esc のときはボタンへフォーカスを戻す。
 */
import { computed, onBeforeUnmount, ref, shallowRef, useId, useTemplateRef } from 'vue'
import BaseCheckboxGroup from './BaseCheckboxGroup.vue'
import type { SelectOption } from './BaseSelect.vue'

const { label, options, hint, placeholder = 'すべて' } = defineProps<{
  label: string
  options: readonly SelectOption<T>[]
  hint?: string
  /** 何も選んでいないときの表示 */
  placeholder?: string
}>()

const model = defineModel<T[]>({ required: true })

const id = useId()
const labelId = `${id}-label`
const valueId = `${id}-value`
const hintId = `${id}-hint`
const panelId = `${id}-panel`

const isOpen = ref(false)
const draft = shallowRef<T[]>([])
const root = useTemplateRef<HTMLElement>('root')
const button = useTemplateRef<HTMLButtonElement>('button')

const summary = computed(() => {
  const labels = options.filter(option => model.value.includes(option.value)).map(option => option.label)
  return labels.length > 0 ? labels.join('、') : placeholder
})

function onPointerDownOutside(event: PointerEvent) {
  if (event.target instanceof Node && root.value?.contains(event.target)) return
  close()
}

function open() {
  draft.value = [...model.value]
  isOpen.value = true
  document.addEventListener('pointerdown', onPointerDownOutside)
}

function close({ returnFocus = false } = {}) {
  if (!isOpen.value) return
  isOpen.value = false
  document.removeEventListener('pointerdown', onPointerDownOutside)
  const isChanged = draft.value.length !== model.value.length || draft.value.some((v, i) => v !== model.value[i])
  if (isChanged) model.value = draft.value
  if (returnFocus) button.value?.focus()
}

function toggle() {
  if (isOpen.value) close()
  else open()
}

// パネルの中のフォーカスできない所（チェックボックスの文字など）を押すと、フォーカスが外側の
// フォーカスできる要素（main など）へ移り、focusout で閉じてしまう。押したときにフォーカスを動かさない。
// チェックボックスそのものは除く（押したらフォーカスを移し、キーボードで続けて操作できるようにする）
function onPanelMouseDown(event: MouseEvent) {
  if (event.target instanceof HTMLInputElement) return
  event.preventDefault()
}

// Tab でフォーカスが外へ出たら閉じる。ラベルを押したときのように行き先が無いときは閉じない（外を押したときは pointerdown で閉じる）
function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget
  if (!(next instanceof Node) || root.value?.contains(next)) return
  close()
}

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDownOutside)
})
</script>

<template>
  <!-- 中のボタンとチェックボックスの Esc とフォーカスの出入りをまとめて受ける（div を押す部品にしているのではない） -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div
    ref="root"
    class="relative flex flex-col gap-1"
    @focusout="onFocusOut"
    @keydown.esc.prevent="close({ returnFocus: true })"
  >
    <span
      :id="labelId"
      class="text-sm font-bold"
    >{{ label }}</span>
    <button
      ref="button"
      type="button"
      :aria-labelledby="`${labelId} ${valueId}`"
      :aria-describedby="hint ? hintId : undefined"
      :aria-expanded="isOpen"
      :aria-controls="panelId"
      class="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-3 text-left text-sm text-text lg:min-h-10"
      @click="toggle"
    >
      <span
        :id="valueId"
        class="truncate"
      >{{ summary }}</span>
      <span aria-hidden="true">▾</span>
    </button>
    <p
      v-if="hint"
      :id="hintId"
      class="text-xs text-text-muted"
    >
      {{ hint }}
    </p>
    <!-- 文字を押したときにフォーカスを動かさないためだけの mousedown（操作はチェックボックスが受ける） -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div
      v-show="isOpen"
      :id="panelId"
      class="absolute top-full left-0 z-10 mt-1 w-full min-w-48 rounded-md border border-border bg-surface p-2 shadow-md"
      @mousedown="onPanelMouseDown"
    >
      <BaseCheckboxGroup
        v-model="draft"
        :legend="label"
        :options="options"
        is-legend-hidden
      />
    </div>
  </div>
</template>
