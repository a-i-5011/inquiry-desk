<script setup lang="ts">
import { StaffMembersDocument } from '~/graphql/generated/graphql'
import BaseButton from '~/components/base/BaseButton.vue'
import BaseEmptyState from '~/components/base/BaseEmptyState.vue'
import BaseLoadingState from '~/components/base/BaseLoadingState.vue'
import BasePagination from '~/components/base/BasePagination.vue'
import BaseSelect from '~/components/base/BaseSelect.vue'
import InquiryFilterBar from '~/components/inquiry/InquiryFilterBar.vue'
import InquiryTable from '~/components/inquiry/InquiryTable.vue'

useHead({ title: '問い合わせ一覧' })

const { condition, data, status, refresh, update, setPage, clear } = useInquiryListQuery()

const { data: staffData } = useAsyncData('staff-members', () => gqlFetch(StaffMembersDocument))
const staffOptions = computed(() =>
  (staffData.value?.staffMembers ?? []).map(staff => ({ value: staff.id, label: staff.name })),
)

const sortOptions = toOptions(INQUIRY_SORTS, INQUIRY_SORT_LABELS)
const perPageOptions = PER_PAGE_OPTIONS.map(value => ({ value: String(value), label: `${value} 件` }))

const sort = computed({
  get: () => condition.value.sort,
  set: value => update({ sort: value }),
})
const perPage = computed({
  get: () => String(condition.value.perPage),
  set: (value) => {
    const number = Number(value)
    if (isPerPage(number)) update({ perPage: number })
  },
})

const result = computed(() => data.value?.inquiries)
const totalPages = computed(() => (result.value ? Math.ceil(result.value.total / result.value.perPage) : 0))
const range = computed(() => {
  const r = result.value
  if (!r || r.total === 0) return null
  const from = (r.page - 1) * r.perPage + 1
  return { from, to: Math.min(r.total, from + r.items.length - 1) }
})

const isLoading = computed(() => status.value === 'pending')
const isError = computed(() => status.value === 'error')

const route = useRoute()
const { remember } = useLastInquiryListPath()

function onOpen(id: string) {
  // 保存後と「一覧へ戻る」で、この条件の一覧に戻れるように覚えておく（FR-D05、D09）
  remember(route.fullPath)
  navigateTo(`/inquiries/${id}`)
}

// 詳細で保存したあとの知らせ。フォーカスを移して読み上げる（表示と同時に入れた live region は読まれないことがあるため）
const savedNotice = ref<string | null>(null)
const savedNoticeRef = useTemplateRef<HTMLElement>('savedNoticeRef')
onMounted(async () => {
  savedNotice.value = useInquirySavedNotice().take()
  if (!savedNotice.value) return
  await nextTick()
  savedNoticeRef.value?.focus()
})
// 条件を変えたら知らせを消す
watch(() => route.query, () => {
  savedNotice.value = null
})

async function onPage(page: number) {
  await setPage(page)
  document.getElementById('inquiry-list-heading')?.focus()
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <h1
        id="inquiry-list-heading"
        tabindex="-1"
        class="text-2xl font-bold focus:outline-none"
      >
        問い合わせ一覧
      </h1>
      <p
        class="text-sm text-text-muted"
        aria-live="polite"
        aria-atomic="true"
      >
        <template v-if="isLoading">
          読み込んでいます
        </template>
        <template v-else-if="result">
          該当 {{ result.total }} 件
        </template>
      </p>
    </div>

    <p
      v-if="savedNotice"
      ref="savedNoticeRef"
      role="status"
      tabindex="-1"
      class="rounded-md border border-success bg-success-subtle px-4 py-3 text-sm font-bold text-success"
    >
      {{ savedNotice }}
    </p>

    <InquiryFilterBar
      :condition="condition"
      :staff-options="staffOptions"
      @update="update"
      @clear="clear"
    />

    <div class="flex justify-end gap-4">
      <div class="min-w-0 flex-1 md:w-56 md:flex-none">
        <BaseSelect
          v-model="sort"
          label="並び替え"
          :options="sortOptions"
        />
      </div>
      <div class="w-28">
        <BaseSelect
          v-model="perPage"
          label="表示件数"
          :options="perPageOptions"
        />
      </div>
    </div>

    <BaseLoadingState
      v-if="isLoading"
      label="問い合わせ一覧を読み込んでいます"
      :rows="8"
    />
    <BaseEmptyState
      v-else-if="isError"
      title="一覧を読み込めませんでした"
      description="時間をおいてもう一度お試しください。"
    >
      <BaseButton
        variant="primary"
        @click="refresh()"
      >
        再読み込み
      </BaseButton>
    </BaseEmptyState>
    <BaseEmptyState
      v-else-if="result && result.items.length === 0"
      title="条件に合う問い合わせはありません"
      description="条件を変えるか、条件をクリアしてください。"
    >
      <BaseButton @click="clear">
        条件をクリア
      </BaseButton>
    </BaseEmptyState>
    <template v-else-if="result">
      <InquiryTable
        :items="result.items"
        :href-of="id => `/inquiries/${id}`"
        @open="onOpen"
      />
      <div class="flex flex-col items-center gap-3 md:flex-row md:justify-between">
        <p
          v-if="range"
          class="text-sm text-text-muted"
        >
          {{ range.from }}〜{{ range.to }} 件目 / {{ result.total }} 件
        </p>
        <BasePagination
          :page="result.page"
          :total-pages="totalPages"
          label="一覧のページ"
          @update:page="onPage"
        />
      </div>
    </template>
  </div>
</template>
