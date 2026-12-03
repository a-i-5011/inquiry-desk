<script setup lang="ts">
/**
 * 一覧の絞り込み。今の条件を props で受け、変えた条件を update で返す（URL の書き換えはページが行う）。
 * - 768px 以上: 対応状況・種別・担当者・キーワードを並べる。1024px 以上は1行で、入りきらないボタンは次の行に折り返す。768〜1023px は 2列×2行
 * - 767px 以下: キーワードと「絞り込み（件数）」ボタン。ボタンで絞り込みの画面を開き、「この条件で表示」を押すまで返さない
 * - 種別・担当者は選んだらすぐ、対応状況は選択肢を閉じたとき、キーワードは「検索」か Enter で返す
 */
import { computed, ref, watch } from 'vue'
import BaseButton from '~/components/base/BaseButton.vue'
import BaseCheckboxGroup from '~/components/base/BaseCheckboxGroup.vue'
import BaseDialog from '~/components/base/BaseDialog.vue'
import BaseMultiSelect from '~/components/base/BaseMultiSelect.vue'
import BaseSelect from '~/components/base/BaseSelect.vue'
import type { SelectOption } from '~/components/base/BaseSelect.vue'
import BaseTextField from '~/components/base/BaseTextField.vue'
import { UNASSIGNED, countActiveFilters } from '~/utils/inquiryListQuery'
import type { InquiryListCondition } from '~/utils/inquiryListQuery'
import {
  INQUIRY_CATEGORIES,
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
  isInquiryCategory,
  toOptions,
} from '#shared/utils/options'
import type { InquiryStatusValue } from '#shared/utils/options'

export type InquiryFilterValue = Pick<InquiryListCondition, 'statuses' | 'category' | 'assignee' | 'keyword'>

const { condition, staffOptions } = defineProps<{
  condition: InquiryFilterValue
  /** 担当者の選択肢（スタッフ ID と名前） */
  staffOptions: readonly SelectOption<string>[]
}>()

const emit = defineEmits<{
  update: [patch: Partial<InquiryFilterValue>]
  clear: []
}>()

const ALL = ''
const statusOptions = toOptions(INQUIRY_STATUSES, INQUIRY_STATUS_LABELS)
const categoryOptions: SelectOption<string>[] = [
  { value: ALL, label: 'すべて' },
  ...toOptions(INQUIRY_CATEGORIES, INQUIRY_CATEGORY_LABELS),
]
const assigneeOptions = computed<SelectOption<string>[]>(() => [
  { value: ALL, label: 'すべて' },
  { value: UNASSIGNED, label: '未割り当て' },
  ...staffOptions,
])

function toCategory(value: string) {
  return isInquiryCategory(value) ? value : null
}

// 768px 以上の欄（props の値をそのまま映し、変わったら返す）
const statuses = computed({
  get: () => condition.statuses,
  set: (value: InquiryStatusValue[]) => emit('update', { statuses: value }),
})
const category = computed({
  get: () => condition.category ?? ALL,
  set: (value: string) => emit('update', { category: toCategory(value) }),
})
const assignee = computed({
  get: () => condition.assignee ?? ALL,
  set: (value: string) => emit('update', { assignee: value === ALL ? null : value }),
})

// キーワードは入力中の値を持ち、検索で返す
const keyword = ref(condition.keyword)
watch(() => condition.keyword, (value) => {
  keyword.value = value
})
function onSearch() {
  emit('update', { keyword: keyword.value })
}

// 767px 以下の絞り込みの画面（下書きを持ち、「この条件で表示」で返す）
const isDialogOpen = ref(false)
const draftStatuses = ref<InquiryStatusValue[]>([])
const draftCategory = ref(ALL)
const draftAssignee = ref(ALL)
const filterButtonLabel = computed(() => {
  const count = countActiveFilters(condition)
  return count > 0 ? `絞り込み（${count}）` : '絞り込み'
})

function openDialog() {
  draftStatuses.value = [...condition.statuses]
  draftCategory.value = condition.category ?? ALL
  draftAssignee.value = condition.assignee ?? ALL
  isDialogOpen.value = true
}
function applyDialog() {
  emit('update', {
    statuses: draftStatuses.value,
    category: toCategory(draftCategory.value),
    assignee: draftAssignee.value === ALL ? null : draftAssignee.value,
  })
  isDialogOpen.value = false
}
function clearDialog() {
  isDialogOpen.value = false
  emit('clear')
}
</script>

<template>
  <div>
    <form
      role="search"
      aria-label="問い合わせの絞り込み"
      class="grid gap-4 md:grid-cols-2 md:rounded-lg md:border md:border-border md:bg-surface md:p-4 lg:flex lg:flex-wrap lg:items-start lg:p-5"
      @submit.prevent="onSearch"
    >
      <div class="hidden md:block lg:w-44">
        <BaseMultiSelect
          v-model="statuses"
          label="対応状況"
          :options="statusOptions"
          hint="複数選べる"
        />
      </div>
      <div class="hidden md:block lg:w-36">
        <BaseSelect
          v-model="category"
          label="種別"
          :options="categoryOptions"
        />
      </div>
      <div class="hidden md:block lg:w-40">
        <BaseSelect
          v-model="assignee"
          label="担当者"
          :options="assigneeOptions"
          hint="未割り当てを含む"
        />
      </div>
      <div class="lg:min-w-64 lg:flex-1">
        <BaseTextField
          v-model="keyword"
          label="キーワード"
          type="search"
          placeholder="件名・本文・顧客名で検索"
          hint="Enter か「検索」で反映"
          enterkeyhint="search"
        />
      </div>
      <div class="flex gap-2 md:col-span-2 md:justify-end lg:mt-6.5">
        <BaseButton
          class="flex-1 md:hidden"
          :aria-expanded="isDialogOpen"
          aria-haspopup="dialog"
          @click="openDialog"
        >
          {{ filterButtonLabel }}
        </BaseButton>
        <BaseButton
          type="submit"
          variant="primary"
          class="flex-1 md:flex-none"
        >
          検索
        </BaseButton>
        <div class="hidden md:order-first md:block lg:order-none">
          <BaseButton @click="emit('clear')">
            条件をクリア
          </BaseButton>
        </div>
      </div>
    </form>

    <BaseDialog
      v-model:open="isDialogOpen"
      title="絞り込み"
    >
      <div class="flex flex-col gap-6">
        <BaseCheckboxGroup
          v-model="draftStatuses"
          legend="対応状況"
          :options="statusOptions"
        />
        <BaseSelect
          v-model="draftCategory"
          label="種別"
          :options="categoryOptions"
        />
        <BaseSelect
          v-model="draftAssignee"
          label="担当者"
          :options="assigneeOptions"
          hint="未割り当てを含む"
        />
      </div>
      <template #footer>
        <div class="grid grid-cols-2 gap-3">
          <BaseButton @click="clearDialog">
            条件をクリア
          </BaseButton>
          <BaseButton
            variant="primary"
            @click="applyDialog"
          >
            この条件で表示
          </BaseButton>
        </div>
      </template>
    </BaseDialog>
  </div>
</template>
