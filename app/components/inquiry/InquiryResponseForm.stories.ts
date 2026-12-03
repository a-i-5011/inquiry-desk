import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { onMounted, ref } from 'vue'
import { expect, fn } from 'storybook/test'
import InquiryResponseForm from './InquiryResponseForm.vue'
import { figmaDesign } from '~/stories/figma'
import { daysFromToday } from '~/stories/dates'
import { staffOptions } from '~/stories/fixtures/inquiries'

type ServerErrors = { field: string, message: string }[]

const meta = {
  title: '組み合わせ/InquiryResponseForm',
  component: InquiryResponseForm,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('detail1280', 'detail1280Error', 'detail768', 'detail375'),
    docs: {
      description: {
        component: '対応を記録するフォーム。入力チェックは画面とサーバーで共有のルール（`shared/utils/responseValidation.ts`）。エラーは欄の下と、フォームの上の要約（件数と各欄へのリンク）に出し、最初のエラーの欄へフォーカスを移す。サーバーの `fieldErrors` は `serverErrors` で受け取り、同じ見た目で出す。担当者は未対応以外、次の対応日は対応中・回答待ちのとき必須（* が付く）。',
      },
    },
  },
  args: {
    initial: { status: 'NEW', priority: 'MEDIUM', assigneeId: '', nextActionDate: '' },
    staffOptions,
    isSaving: false,
    backHref: '/inquiries?page=2',
    onSubmit: fn(),
    onBack: fn(),
  },
  // serverErrors はページと同じく、描いたあとに新しい配列として渡す（渡したときに欄へ出す作りのため）
  render: args => ({
    components: { InquiryResponseForm },
    setup: () => {
      const serverErrors = ref<ServerErrors>()
      onMounted(() => {
        if (args.serverErrors) serverErrors.value = [...args.serverErrors]
      })
      return { args, serverErrors }
    },
    template: `
      <div class="rounded-lg border border-border bg-surface p-5" style="max-width: 48rem">
        <InquiryResponseForm v-bind="args" :server-errors="serverErrors" />
      </div>`,
  }),
} satisfies Meta<typeof InquiryResponseForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: '未対応から',
}

export const InProgress: Story = {
  name: '対応中（担当者・次の対応日が必須）',
  args: {
    initial: { status: 'IN_PROGRESS', priority: 'HIGH', assigneeId: 'staff-01', nextActionDate: daysFromToday(2) },
  },
}

export const Resolved: Story = {
  name: '完了（次の対応日は入力できない）',
  args: {
    initial: { status: 'RESOLVED', priority: 'LOW', assigneeId: 'staff-02', nextActionDate: '' },
  },
}

export const Saving: Story = {
  name: '保存中（isSaving）',
  args: { isSaving: true },
}

export const FormError: Story = {
  name: '通信のエラー（formError）',
  args: { formError: '保存できませんでした。通信の状態を確かめて、もう一度お試しください。' },
}

export const ServerErrors: Story = {
  name: 'サーバーの入力チェックのエラー（serverErrors）',
  args: {
    initial: { status: 'IN_PROGRESS', priority: 'HIGH', assigneeId: 'staff-01', nextActionDate: daysFromToday(2) },
    serverErrors: [
      { field: 'assigneeId', message: '担当者が見つかりません' },
      { field: 'inquiryId', message: '問い合わせが見つかりません。一覧から開き直してください' },
    ],
  },
}

/**
 * 対応中のまま、担当者・次の対応日・対応内容を空で保存する。
 * 要約に 3 件、3 つの欄に aria-invalid、最初のエラーの欄（担当者）にフォーカス、submit は返らない。
 * 直して保存すると submit が返る。
 */
export const RequiredErrors: Story = {
  name: '必須のエラー',
  parameters: {
    design: figmaDesign('detail1280Error'),
  },
  args: {
    initial: { status: 'IN_PROGRESS', priority: 'MEDIUM', assigneeId: '', nextActionDate: '' },
  },
  play: async ({ args, canvas, userEvent, step }) => {
    const assignee = canvas.getByRole('combobox', { name: /担当者/ })
    const nextActionDate = canvas.getByLabelText(/次の対応日/)
    const content = canvas.getByRole('textbox', { name: /対応内容/ })

    await step('空で保存すると、要約・aria-invalid・フォーカスが出る', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '保存する' }))
      await expect(canvas.getByText('入力内容を確かめてください（3 件）')).toBeInTheDocument()
      await expect(assignee).toHaveAttribute('aria-invalid', 'true')
      await expect(nextActionDate).toHaveAttribute('aria-invalid', 'true')
      await expect(content).toHaveAttribute('aria-invalid', 'true')
      await expect(assignee).toHaveFocus()
      await expect(args.onSubmit).not.toHaveBeenCalled()
    })

    await step('要約のリンクで、その欄へ移る', async () => {
      await userEvent.click(canvas.getByRole('link', { name: /対応内容: 対応内容を入力してください/ }))
      await expect(content).toHaveFocus()
    })

    await step('未対応に戻して対応内容を入れると保存できる', async () => {
      await userEvent.selectOptions(canvas.getByRole('combobox', { name: /対応状況/ }), '未対応')
      await userEvent.type(content, 'お客様に折り返しの連絡をしました。')
      await userEvent.click(canvas.getByRole('button', { name: '保存する' }))
      await expect(args.onSubmit).toHaveBeenCalledTimes(1)
      await expect(args.onSubmit).toHaveBeenCalledWith(expect.objectContaining({
        status: 'NEW',
        content: 'お客様に折り返しの連絡をしました。',
      }))
    })
  },
}
