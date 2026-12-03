<script setup lang="ts">
/**
 * 対応を記録するフォーム（要件定義 FR-D03〜D04、D08）。
 * - 入力チェックは useResponseForm（画面とサーバーで共有のルール）。通れば submit で mutation に渡す形を返す
 * - エラーは欄の下と、フォームの上の要約（件数と各欄へのリンク）に出し、最初のエラーの欄へフォーカスを移す
 * - サーバーの fieldErrors は serverErrors で受け取り、同じ欄に同じ見た目で出す
 * - 一覧へ戻るリンクは <a href> で描き、修飾キーなしのクリックだけ back を返す（NuxtLink を使わない）
 * Figma: Screens / 詳細 1280 入力エラー（node-id 12:324）。
 */
import { computed, nextTick, ref, useId, watch } from 'vue'
import BaseButton from '~/components/base/BaseButton.vue'
import BaseDatePicker from '~/components/base/BaseDatePicker.vue'
import BaseSelect from '~/components/base/BaseSelect.vue'
import type { SelectOption } from '~/components/base/BaseSelect.vue'
import BaseTextarea from '~/components/base/BaseTextarea.vue'
import { useResponseForm } from '~/composables/useResponseForm'
import type { ResponseFormInitial } from '~/composables/useResponseForm'
import type { AddResponseInput } from '~/graphql/generated/graphql'
import { todayInTokyo } from '#shared/utils/date'
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS, PRIORITIES, PRIORITY_LABELS, toOptions } from '#shared/utils/options'
import { CONTENT_MAX_LENGTH } from '#shared/utils/responseValidation'
import type { ResponseInputField } from '#shared/utils/responseValidation'

const { initial, staffOptions, isSaving = false, serverErrors, formError, backHref } = defineProps<{
  /** 今の状況・優先度・担当者・次の対応日（初期値） */
  initial: ResponseFormInitial
  /** 担当者の選択肢（スタッフ）。「未割り当て」はこの部品が先頭に足す */
  staffOptions: readonly SelectOption<string>[]
  isSaving?: boolean
  /** サーバーが返した fieldErrors。新しい配列を渡すたびに欄へ出し直す */
  serverErrors?: readonly { field: string, message: string }[]
  /** 欄に結び付かないエラー（通信のエラーなど） */
  formError?: string
  /** 一覧へ戻るリンクの行き先 */
  backHref: string
}>()

const emit = defineEmits<{
  submit: [input: AddResponseInput]
  back: []
}>()

const { values, errors, firstErrorField, isNextActionDateDisabled, isAssigneeRequired, isNextActionDateRequired, validate, setServerErrors } = useResponseForm(initial)

const FIELD_LABELS: Record<ResponseInputField, string> = {
  status: '対応状況',
  priority: '優先度',
  assigneeId: '担当者',
  content: '対応内容',
  nextActionDate: '次の対応日',
}

const formId = useId()
const fieldId = (field: ResponseInputField) => `${formId}-${field}`
const errorOf = (field: ResponseInputField) => errors.value.find(error => error.field === field)?.message

const statusOptions = toOptions(INQUIRY_STATUSES, INQUIRY_STATUS_LABELS)
const priorityOptions = toOptions(PRIORITIES, PRIORITY_LABELS)
const assigneeOptions = computed(() => [{ value: '', label: '未割り当て' }, ...staffOptions])
const today = todayInTokyo()

/** サーバーの fieldErrors のうち、欄に結び付かないもの（inquiryId など） */
const serverFormErrors = ref<string[]>([])

function focusField(field: ResponseInputField) {
  document.getElementById(fieldId(field))?.focus()
}

async function focusFirstError() {
  await nextTick()
  if (firstErrorField.value) focusField(firstErrorField.value)
}

watch(() => serverErrors, (next) => {
  if (!next) return
  serverFormErrors.value = setServerErrors(next)
  focusFirstError()
})

function onSubmit() {
  if (isSaving) return
  serverFormErrors.value = []
  const input = validate()
  if (input) emit('submit', input)
  else focusFirstError()
}

function onBackClick(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  emit('back')
}

const formErrors = computed(() => [formError, ...serverFormErrors.value].filter((message): message is string => Boolean(message)))
</script>

<template>
  <form
    novalidate
    class="flex flex-col gap-4"
    @submit.prevent="onSubmit"
  >
    <div
      v-if="formErrors.length > 0"
      role="alert"
      class="rounded-md border border-danger bg-danger-subtle px-4 py-3 text-sm font-bold text-danger"
    >
      <p
        v-for="message in formErrors"
        :key="message"
      >
        {{ message }}
      </p>
    </div>

    <div
      v-if="errors.length > 0"
      class="flex flex-col gap-1 rounded-md border border-danger bg-danger-subtle px-4 py-3 text-sm text-danger"
    >
      <p class="font-bold">
        入力内容を確かめてください（{{ errors.length }} 件）
      </p>
      <ul class="flex flex-col gap-1">
        <li
          v-for="error in errors"
          :key="error.field"
        >
          <a
            :href="`#${fieldId(error.field)}`"
            class="underline hover:text-danger-hover"
            @click.prevent="focusField(error.field)"
          >{{ FIELD_LABELS[error.field] }}: {{ error.message }}</a>
        </li>
      </ul>
    </div>

    <p class="text-xs text-text-muted">
      <span class="text-danger">*</span> は必須です
    </p>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <BaseSelect
        :id="fieldId('status')"
        v-model="values.status"
        label="対応状況"
        :options="statusOptions"
        :error="errorOf('status')"
        is-required
      />
      <BaseSelect
        :id="fieldId('priority')"
        v-model="values.priority"
        label="優先度"
        :options="priorityOptions"
        :error="errorOf('priority')"
        is-required
      />
      <BaseSelect
        :id="fieldId('assigneeId')"
        v-model="values.assigneeId"
        label="担当者"
        :options="assigneeOptions"
        hint="対応状況が未対応以外の場合は担当者を設定してください"
        :error="errorOf('assigneeId')"
        :is-required="isAssigneeRequired"
      />
      <BaseDatePicker
        :id="fieldId('nextActionDate')"
        v-model="values.nextActionDate"
        label="次の対応日"
        :min="today"
        :hint="isNextActionDateDisabled ? '完了のときは入力できません' : '対応中・回答待ちの場合は今日以降の日付を入力してください'"
        :error="errorOf('nextActionDate')"
        :is-disabled="isNextActionDateDisabled"
        :is-required="isNextActionDateRequired"
      />
      <div class="md:col-span-2">
        <BaseTextarea
          :id="fieldId('content')"
          v-model="values.content"
          label="対応内容"
          placeholder="お客様への回答や、社内で確かめたことを記入してください"
          :max-length="CONTENT_MAX_LENGTH"
          :error="errorOf('content')"
          is-required
        />
      </div>
    </div>

    <!-- 767px 以下は横いっぱいに2つ並べ、主ボタンを右（親指の届く側）に置く。DOM とフォーカスの順は「保存する」が先 -->
    <div class="flex flex-row-reverse gap-2 md:flex-row">
      <div class="flex-1 md:flex-none">
        <BaseButton
          type="submit"
          variant="primary"
          :is-loading="isSaving"
          loading-label="保存中…"
          is-block
        >
          保存する
        </BaseButton>
      </div>
      <!-- 外側の div に幅を任せる（a に直接 flex-1 を付けると、余白の分だけ保存するボタンより広くなる） -->
      <div class="flex flex-1 md:flex-none">
        <a
          :href="backHref"
          class="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-border-strong bg-surface px-4 text-sm font-bold whitespace-nowrap text-text hover:bg-surface-muted lg:min-h-10"
          @click="onBackClick"
        >一覧へ戻る</a>
      </div>
    </div>
  </form>
</template>
