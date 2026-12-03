<script setup lang="ts">
/** 対応状況の Badge。色と文字の両方で示す（docs/design.md の「Badge の対応」） */
import BaseBadge from '~/components/base/BaseBadge.vue'
import type { BadgeVariant } from '~/components/base/BaseBadge.vue'
import { INQUIRY_STATUS_LABELS } from '#shared/utils/options'
import type { InquiryStatusValue } from '#shared/utils/options'

const { status } = defineProps<{
  status: InquiryStatusValue
}>()

const VARIANTS: Record<InquiryStatusValue, BadgeVariant> = {
  NEW: 'info',
  IN_PROGRESS: 'primary',
  WAITING: 'warning',
  RESOLVED: 'success',
}
</script>

<template>
  <BaseBadge :variant="VARIANTS[status]">
    {{ INQUIRY_STATUS_LABELS[status] }}
  </BaseBadge>
</template>
