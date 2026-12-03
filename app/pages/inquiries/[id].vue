<script setup lang="ts">
import { AddResponseDocument, InquiryDetailDocument, StaffMembersDocument } from '~/graphql/generated/graphql'
import type { AddResponseInput, AddResponseMutation } from '~/graphql/generated/graphql'
import BaseButton from '~/components/base/BaseButton.vue'
import BaseEmptyState from '~/components/base/BaseEmptyState.vue'
import BaseLoadingState from '~/components/base/BaseLoadingState.vue'
import InquiryPriorityBadge from '~/components/inquiry/InquiryPriorityBadge.vue'
import InquiryResponseForm from '~/components/inquiry/InquiryResponseForm.vue'
import InquiryStatusBadge from '~/components/inquiry/InquiryStatusBadge.vue'
import InquiryTimeline from '~/components/inquiry/InquiryTimeline.vue'

const route = useRoute()
const rawId = route.params.id
const id = (Array.isArray(rawId) ? rawId[0] : rawId) ?? ''

const { listPath } = useLastInquiryListPath()
const savedNotice = useInquirySavedNotice()

const { data, status, refresh } = useAsyncData(`inquiry-${id}`, () => gqlFetch(InquiryDetailDocument, { id }))
const { data: staffData } = useAsyncData('staff-members', () => gqlFetch(StaffMembersDocument))

const inquiry = computed(() => data.value?.inquiry)
const isLoading = computed(() => status.value === 'pending')
const isError = computed(() => status.value === 'error')
const isNotFound = computed(() => status.value === 'success' && !inquiry.value)

useHead({ title: () => inquiry.value?.subject ?? (isNotFound.value ? '問い合わせが見つかりません' : '問い合わせ') })

const staffMembers = computed(() => staffData.value?.staffMembers ?? [])
const staffOptions = computed(() => staffMembers.value.map(staff => ({ value: staff.id, label: staff.name })))
const staffNameOf = (staffId: string) => staffMembers.value.find(staff => staff.id === staffId)?.name

const formInitial = computed(() => {
  const current = inquiry.value
  if (!current) return null
  return {
    status: current.status,
    priority: current.priority,
    assigneeId: current.assignee?.id ?? '',
    nextActionDate: current.nextActionDate ?? '',
  }
})

// 保存（FR-D04〜D05、D08）
const isSaving = ref(false)
const serverErrors = ref<AddResponseMutation['addResponse']['fieldErrors']>()
const formError = ref<string>()

async function onSubmit(input: AddResponseInput) {
  const current = inquiry.value
  if (!current || isSaving.value) return
  isSaving.value = true
  formError.value = undefined
  try {
    const result = await gqlFetch(AddResponseDocument, { inquiryId: current.id, input })
    if (result.addResponse.fieldErrors.length > 0) {
      serverErrors.value = result.addResponse.fieldErrors
      return
    }
    savedNotice.set(`${current.id}「${current.subject}」の対応を保存しました`)
    await navigateTo(listPath.value)
  }
  catch {
    // 中身（GraphQL や通信のエラー）は画面に出さない。入力は残す
    formError.value = '保存できませんでした。入力した内容は残っています。時間をおいてもう一度お試しください。'
  }
  finally {
    isSaving.value = false
  }
}

// 767px 以下のページ内リンク。見出しへフォーカスを移す（ルーターのハッシュの扱いに任せない）
function onJumpToForm() {
  // 枠ごと見せるため、見出しではなくフォームの枠（section）の上端に合わせる
  document.getElementById('response-form')?.scrollIntoView({ block: 'start' })
  document.getElementById('response-form-heading')?.focus({ preventScroll: true })
}

function onBack() {
  navigateTo(listPath.value)
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <NuxtLink
      :to="listPath"
      class="self-start text-sm text-primary underline hover:text-primary-hover"
    >
      <span aria-hidden="true">← </span>一覧へ戻る
    </NuxtLink>

    <BaseLoadingState
      v-if="isLoading"
      label="問い合わせを読み込んでいます"
      :rows="10"
    />
    <BaseEmptyState
      v-else-if="isError"
      title="問い合わせを読み込めませんでした"
      title-tag="h1"
      description="時間をおいてもう一度お試しください。"
    >
      <BaseButton
        variant="primary"
        @click="refresh()"
      >
        再読み込み
      </BaseButton>
    </BaseEmptyState>
    <template v-else-if="isNotFound">
      <BaseEmptyState
        title="問い合わせが見つかりません"
        title-tag="h1"
        :description="`${id} の問い合わせはありません。URL を確かめるか、一覧から探してください。`"
      >
        <NuxtLink
          :to="listPath"
          class="text-sm text-primary underline hover:text-primary-hover"
        >
          一覧へ戻る
        </NuxtLink>
      </BaseEmptyState>
    </template>
    <template v-else-if="inquiry && formInitial">
      <div class="flex flex-col gap-2">
        <h1 class="text-xl font-bold break-words md:text-2xl">
          {{ inquiry.subject }}
        </h1>
        <p class="flex flex-wrap items-center gap-2 text-sm text-text-muted">
          <span>{{ inquiry.id }}</span>
          <InquiryStatusBadge :status="inquiry.status" />
          <InquiryPriorityBadge
            :priority="inquiry.priority"
            has-label-prefix
          />
        </p>
        <!-- 375 ではフォームまで画面 1〜1.5 枚分あるので、そこへ飛べるリンクを置く（768 以上は近いので出さない） -->
        <a
          href="#response-form"
          class="inline-flex min-h-11 items-center self-start text-sm text-primary underline hover:text-primary-hover md:hidden"
          @click.prevent="onJumpToForm"
        >対応の入力へ移動<span aria-hidden="true"> ↓</span></a>
      </div>

      <!--
        DOM の順は 768・375 の並び（内容 → 顧客と現在の状態 → フォーム → 履歴）。
        1024 以上は2列にし、顧客と現在の状態を右の列（360px）に置く
      -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-detail">
        <section
          aria-labelledby="inquiry-body-heading"
          class="rounded-lg border border-border bg-surface p-4 md:p-6 lg:col-start-1"
        >
          <h2
            id="inquiry-body-heading"
            class="mb-4 text-lg font-bold"
          >
            問い合わせ内容
          </h2>
          <dl class="flex flex-col gap-3 text-sm">
            <div class="flex gap-4">
              <dt class="w-20 shrink-0 text-xs font-bold text-text-muted">
                受付日時
              </dt>
              <dd>
                <time :datetime="inquiry.receivedAt">{{ formatDateTime(inquiry.receivedAt) }}</time>
              </dd>
            </div>
            <div class="flex gap-4">
              <dt class="w-20 shrink-0 text-xs font-bold text-text-muted">
                受付経路
              </dt>
              <dd>{{ CHANNEL_LABELS[inquiry.channel] }}</dd>
            </div>
            <div class="flex gap-4">
              <dt class="w-20 shrink-0 text-xs font-bold text-text-muted">
                種別
              </dt>
              <dd>{{ INQUIRY_CATEGORY_LABELS[inquiry.category] }}</dd>
            </div>
            <div class="flex gap-4">
              <dt class="w-20 shrink-0 text-xs font-bold text-text-muted">
                本文
              </dt>
              <!-- 改行を保つ（pre-wrap）。前後の空白だけのテキストは Vue のテンプレートの変換で消える -->
              <dd class="min-w-0 flex-1 break-words whitespace-pre-wrap">
                {{ inquiry.body }}
              </dd>
            </div>
          </dl>
        </section>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:grid-cols-1 lg:self-start">
          <section
            aria-labelledby="customer-heading"
            class="rounded-lg border border-border bg-surface p-4 md:p-6"
          >
            <h2
              id="customer-heading"
              class="mb-4 text-lg font-bold"
            >
              顧客
            </h2>
            <dl class="flex flex-col gap-3 text-sm">
              <div class="flex gap-4">
                <dt class="w-16 shrink-0 text-xs font-bold text-text-muted">
                  氏名
                </dt>
                <dd class="min-w-0 flex-1 break-words">
                  {{ inquiry.customer.name }}
                </dd>
              </div>
              <div class="flex gap-4">
                <dt class="w-16 shrink-0 text-xs font-bold text-text-muted">
                  会社名
                </dt>
                <dd class="min-w-0 flex-1 break-words">
                  {{ inquiry.customer.company ?? '—' }}
                </dd>
              </div>
              <div class="flex gap-4">
                <dt class="w-16 shrink-0 text-xs font-bold text-text-muted">
                  メール
                </dt>
                <dd class="min-w-0 flex-1 break-all">
                  {{ inquiry.customer.email ?? '—' }}
                </dd>
              </div>
              <div class="flex gap-4">
                <dt class="w-16 shrink-0 text-xs font-bold text-text-muted">
                  電話
                </dt>
                <dd class="min-w-0 flex-1 break-all">
                  {{ inquiry.customer.phone ?? '—' }}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="current-state-heading"
            class="rounded-lg border border-border bg-surface p-4 md:p-6"
          >
            <h2
              id="current-state-heading"
              class="mb-4 text-lg font-bold"
            >
              現在の状態
            </h2>
            <dl class="flex flex-col gap-3 text-sm">
              <div class="flex gap-4">
                <dt class="w-20 shrink-0 text-xs font-bold text-text-muted">
                  担当者
                </dt>
                <dd class="min-w-0 flex-1 break-words">
                  {{ inquiry.assignee?.name ?? '未割り当て' }}
                </dd>
              </div>
              <div class="flex gap-4">
                <dt class="w-20 shrink-0 text-xs font-bold text-text-muted">
                  次の対応日
                </dt>
                <dd>{{ inquiry.nextActionDate ? formatDate(inquiry.nextActionDate) : 'なし' }}</dd>
              </div>
              <div class="flex gap-4">
                <dt class="w-20 shrink-0 text-xs font-bold text-text-muted">
                  最終更新
                </dt>
                <dd>
                  <time :datetime="inquiry.updatedAt">{{ formatDateTime(inquiry.updatedAt) }}</time>
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <section
          id="response-form"
          aria-labelledby="response-form-heading"
          class="rounded-lg border border-border bg-surface p-4 md:p-6 lg:col-start-1"
        >
          <h2
            id="response-form-heading"
            tabindex="-1"
            class="mb-4 text-lg font-bold focus:outline-none"
          >
            対応を記録する
          </h2>
          <InquiryResponseForm
            :initial="formInitial"
            :staff-options="staffOptions"
            :is-saving="isSaving"
            :server-errors="serverErrors"
            :form-error="formError"
            :back-href="listPath"
            @submit="onSubmit"
            @back="onBack"
          />
        </section>

        <section
          aria-labelledby="timeline-heading"
          class="rounded-lg border border-border bg-surface p-4 md:p-6 lg:col-start-1"
        >
          <h2
            id="timeline-heading"
            class="mb-4 text-lg font-bold"
          >
            対応履歴（新しい順）
          </h2>
          <InquiryTimeline
            :responses="inquiry.responses"
            :staff-name-of="staffNameOf"
          />
        </section>
      </div>
    </template>
  </div>
</template>
