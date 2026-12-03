<script setup lang="ts">
/**
 * ボタン。押すものには必ずこれ（button 要素）を使う。
 * 高さは 1023px 以下で 44px（指で押す前提）、1024px 以上で 40px。
 * Figma: Components / Button（node-id 4:35）。
 */
export type ButtonVariant = 'primary' | 'secondary' | 'danger'

const {
  variant = 'secondary',
  type = 'button',
  isDisabled = false,
  isLoading = false,
  isBlock = false,
  loadingLabel = '処理中…',
} = defineProps<{
  variant?: ButtonVariant
  type?: 'button' | 'submit' | 'reset'
  isDisabled?: boolean
  isLoading?: boolean
  /** 横幅いっぱいに広げる */
  isBlock?: boolean
  /** 読み込み中に出す文字 */
  loadingLabel?: string
}>()

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-text-inverse hover:bg-primary-hover',
  secondary: 'border border-border-strong bg-surface text-text hover:bg-surface-muted',
  danger: 'bg-danger text-text-inverse hover:bg-danger-hover',
}
</script>

<template>
  <button
    :type="type"
    :disabled="isDisabled || isLoading"
    :aria-busy="isLoading || undefined"
    class="inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-bold whitespace-nowrap lg:min-h-10"
    :class="[
      isDisabled
        ? 'cursor-not-allowed border border-border bg-surface-muted text-text-muted'
        : variantClasses[variant],
      isLoading && 'cursor-wait',
      isBlock && 'w-full',
    ]"
  >
    <template v-if="isLoading">
      <span
        aria-hidden="true"
        class="size-3.5 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
      />
      {{ loadingLabel }}
    </template>
    <slot v-else />
  </button>
</template>
