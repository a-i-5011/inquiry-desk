<script setup lang="ts">
/**
 * 画面いっぱいに開くダイアログ（ネイティブの dialog を showModal で開く）。
 * 開いたら見出しにフォーカスを移し、閉じたら開く前にフォーカスのあった要素へ戻す。
 * Esc と閉じるボタンで update:open(false) を返す。
 */
import { nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import BaseButton from './BaseButton.vue'

const { title, closeLabel = '閉じる' } = defineProps<{
  title: string
  closeLabel?: string
}>()

const isOpen = defineModel<boolean>('open', { required: true })

const titleId = useId()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const heading = useTemplateRef<HTMLHeadingElement>('heading')
let opener: HTMLElement | null = null

watch(isOpen, async (value) => {
  const element = dialog.value
  if (!element) return
  if (value && !element.open) {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    element.showModal()
    await nextTick()
    heading.value?.focus()
  }
  else if (!value && element.open) {
    element.close()
  }
})

/**
 * ブラウザかこの部品が dialog を閉じたときの処理。
 * close のイベントは閉じたあとのタスクで遅れて届き、その間に開く操作をすると開けない・開き直したものを閉じる、が起きる。
 * そのため close のイベントではなく open 属性の変化（MutationObserver。同じタスクのうちに届く）で閉じたことを知る
 */
function onClosed() {
  isOpen.value = false
  opener?.focus()
  opener = null
}

let observer: MutationObserver | null = null

onMounted(() => {
  const element = dialog.value
  if (!element) return
  let wasOpen = element.open
  observer = new MutationObserver(() => {
    // 閉じて同じタスクのうちに開き直したときは、閉じたことにしない
    if (wasOpen && !element.open) onClosed()
    wasOpen = element.open
  })
  observer.observe(element, { attributes: true, attributeFilter: ['open'] })
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (dialog.value?.open) dialog.value.close()
})
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="m-0 h-dvh max-h-none w-full max-w-none bg-surface p-0 text-text backdrop:bg-text/40"
  >
    <div class="flex h-full flex-col">
      <div class="flex items-center justify-between gap-4 border-b border-border px-4 py-2">
        <h2
          :id="titleId"
          ref="heading"
          tabindex="-1"
          class="text-xl font-bold focus:outline-none"
        >
          {{ title }}
        </h2>
        <BaseButton @click="isOpen = false">
          {{ closeLabel }}
        </BaseButton>
      </div>
      <div class="flex-1 overflow-y-auto px-4 py-4">
        <slot />
      </div>
      <div
        v-if="$slots.footer"
        class="border-t border-border px-4 py-3"
      >
        <slot name="footer" />
      </div>
    </div>
  </dialog>
</template>
