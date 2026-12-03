<script setup lang="ts">
/** 優先度の Badge。高だけ danger、中・低は neutral で文字で区別する（docs/design.md の「Badge の対応」） */
import BaseBadge from '~/components/base/BaseBadge.vue'
import { PRIORITY_LABELS } from '#shared/utils/options'
import type { PriorityValue } from '#shared/utils/options'

const { priority, hasLabelPrefix = false } = defineProps<{
  priority: PriorityValue
  /** 「優先度 高」のように項目名を付ける（表の見出しが無いカードで使う） */
  hasLabelPrefix?: boolean
}>()
</script>

<template>
  <BaseBadge :variant="priority === 'HIGH' ? 'danger' : 'neutral'">
    {{ hasLabelPrefix ? `優先度 ${PRIORITY_LABELS[priority]}` : PRIORITY_LABELS[priority] }}
  </BaseBadge>
</template>
