import { computed, reactive, ref, watch } from 'vue'
import type { AddResponseInput } from '~/graphql/generated/graphql'
import { todayInTokyo } from '#shared/utils/date'
import type { InquiryStatusValue, PriorityValue } from '#shared/utils/options'
import { RESPONSE_INPUT_FIELDS, isAssigneeRequired as isAssigneeRequiredFor, isNextActionDateRequired as isNextActionDateRequiredFor, validateResponseInput } from '#shared/utils/responseValidation'
import type { ResponseInputField } from '#shared/utils/responseValidation'

/** フォームの入力中の値。空は空文字で持つ（select と input の値に合わせる） */
export interface ResponseFormValues {
  status: InquiryStatusValue
  priority: PriorityValue
  /** スタッフ ID。空文字は未割り当て */
  assigneeId: string
  content: string
  /** `YYYY-MM-DD` か空文字 */
  nextActionDate: string
}

export type ResponseFormInitial = Omit<ResponseFormValues, 'content'>

export interface ResponseFormError {
  field: ResponseInputField
  message: string
}

/**
 * フォームに並ぶ欄の順。エラーの要約と「最初のエラーの欄」はこの順で決める。
 * validateResponseInput の返す順（対応内容 → 次の対応日）とは違い、画面では次の対応日が対応内容より上にあるため
 */
export const RESPONSE_FORM_FIELD_ORDER: readonly ResponseInputField[] = ['status', 'priority', 'assigneeId', 'nextActionDate', 'content']

function isResponseInputField(value: string): value is ResponseInputField {
  return RESPONSE_INPUT_FIELDS.some(field => field === value)
}

/**
 * 対応入力のフォームの状態と入力チェック。
 * - 入力チェックは画面とサーバーで共有の validateResponseInput を使う（要件定義 4.4）
 * - エラーは画面の欄の順（RESPONSE_FORM_FIELD_ORDER）に並べるので、先頭が最初のエラーの欄
 * - 欄の値を変えたら、その欄のエラーを消す
 * - 「完了」を選んだら次の対応日を空にする（完了では入力できない）
 * Vue の API だけを使う（Nuxt の外の Storybook でも動かすため）。
 */
export function useResponseForm(initial: ResponseFormInitial) {
  const values = reactive<ResponseFormValues>({ ...initial, content: '' })
  const errorMessages = ref<Partial<Record<ResponseInputField, string>>>({})

  /** 画面の欄の順に並べたエラー */
  const errors = computed<ResponseFormError[]>(() =>
    RESPONSE_FORM_FIELD_ORDER.flatMap((field) => {
      const message = errorMessages.value[field]
      return message ? [{ field, message }] : []
    }),
  )
  const firstErrorField = computed(() => errors.value[0]?.field)
  const isNextActionDateDisabled = computed(() => values.status === 'RESOLVED')
  /** 対応状況によって変わる必須（入力チェックと同じ条件）。欄の必須の印と aria-required に使う */
  const isAssigneeRequired = computed(() => isAssigneeRequiredFor(values.status))
  const isNextActionDateRequired = computed(() => isNextActionDateRequiredFor(values.status))

  for (const field of RESPONSE_INPUT_FIELDS) {
    watch(() => values[field], () => {
      if (errorMessages.value[field]) {
        const { [field]: _removed, ...rest } = errorMessages.value
        errorMessages.value = rest
      }
    })
  }

  watch(() => values.status, (status) => {
    if (status === 'RESOLVED') values.nextActionDate = ''
  })

  function setErrors(list: readonly { field: ResponseInputField, message: string }[]) {
    const next: Partial<Record<ResponseInputField, string>> = {}
    for (const error of list) {
      // 同じ欄に複数あれば最初の1つを出す
      next[error.field] ??= error.message
    }
    errorMessages.value = next
  }

  /**
   * 入力チェックをして、通れば mutation に渡す形を返す。通らなければ欄ごとのエラーを入れて null を返す。
   */
  function validate(today: string = todayInTokyo()): AddResponseInput | null {
    const found = validateResponseInput(
      {
        status: values.status,
        priority: values.priority,
        assigneeId: values.assigneeId || null,
        content: values.content,
        nextActionDate: values.nextActionDate || null,
      },
      { today },
    )
    setErrors(found)
    if (found.length > 0) return null
    return {
      status: values.status,
      priority: values.priority,
      assigneeId: values.assigneeId || null,
      content: values.content.trim(),
      nextActionDate: values.nextActionDate || null,
    }
  }

  /**
   * サーバーの fieldErrors を欄に振り分ける。欄に結び付かないもの（inquiryId など）の文を返す。
   */
  function setServerErrors(fieldErrors: readonly { field: string, message: string }[]): string[] {
    const forFields: ResponseFormError[] = []
    const others: string[] = []
    for (const error of fieldErrors) {
      if (isResponseInputField(error.field)) forFields.push({ field: error.field, message: error.message })
      else others.push(error.message)
    }
    setErrors(forFields)
    return others
  }

  return { values, errors, firstErrorField, isNextActionDateDisabled, isAssigneeRequired, isNextActionDateRequired, validate, setServerErrors }
}
