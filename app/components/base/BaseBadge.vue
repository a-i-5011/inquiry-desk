<script setup lang="ts">
/**
 * 状態を短い文字で示すラベル。
 * 色だけで状態を伝えないため、文字（スロット）は必ず入れる。
 * Figma: Components / Badge（node-id 4:49）を get_design_context で読んで作った。
 */
export type BadgeVariant = 'info' | 'primary' | 'warning' | 'success' | 'danger' | 'neutral'

const { variant = 'neutral' } = defineProps<{
  variant?: BadgeVariant
}>()

const variantClasses: Record<BadgeVariant, string> = {
  info: 'bg-info-subtle text-info',
  primary: 'bg-primary-subtle text-primary',
  warning: 'bg-warning-subtle text-warning',
  success: 'bg-success-subtle text-success',
  danger: 'bg-danger-subtle text-danger',
  neutral: 'border border-border bg-surface-muted text-text-muted',
}
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap"
    :class="variantClasses[variant]"
  >
    <slot />
  </span>
</template>
