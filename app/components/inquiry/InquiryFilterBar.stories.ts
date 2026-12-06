import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { reactive, watch } from 'vue'
import { expect, fn } from 'storybook/test'
import InquiryFilterBar from './InquiryFilterBar.vue'
import type { InquiryFilterValue } from './InquiryFilterBar.vue'
import { figmaDesign } from '~/stories/figma'
import { staffOptions } from '~/stories/fixtures/inquiries'

const EMPTY: InquiryFilterValue = { statuses: [], category: null, assignee: null, keyword: '' }

const meta = {
  title: '組み合わせ/InquiryFilterBar',
  component: InquiryFilterBar,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('list1280', 'list1024', 'list768', 'list375', 'list375Filter'),
    docs: {
      description: {
        component: '一覧の絞り込み。条件は `condition` で受け取り、変えた分を `update` で返す（URL の書き換えはページが行う）。キーワードは入力中は返さず、「検索」か Enter で返す（1文字ごとに履歴を積まないため）。767px 以下は「絞り込み」のボタンで画面いっぱいのダイアログを開き、「この条件で表示」でまとめて返す。',
      },
    },
  },
  args: {
    condition: EMPTY,
    staffOptions,
    onUpdate: fn(),
    onClear: fn(),
  },
  // ページと同じく、返った変更を condition に当てる
  render: args => ({
    components: { InquiryFilterBar },
    setup: () => {
      const condition = reactive<InquiryFilterValue>({ ...args.condition })
      watch(() => args.condition, value => Object.assign(condition, value))
      const onUpdate = (patch: Partial<InquiryFilterValue>) => {
        Object.assign(condition, patch)
        args.onUpdate?.(patch)
      }
      const onClear = () => {
        Object.assign(condition, EMPTY)
        args.onClear?.()
      }
      return { args, condition, onUpdate, onClear }
    },
    // 対応状況の選択肢が下に開くので、下に余白を取る
    template: '<div style="min-height: 18rem"><InquiryFilterBar :condition="condition" :staff-options="args.staffOptions" @update="onUpdate" @clear="onClear" /></div>',
  }),
} satisfies Meta<typeof InquiryFilterBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'PC（1280）',
  globals: { viewport: { value: 'pc1280' } },
}

export const WithCondition: Story = {
  name: '条件あり',
  globals: { viewport: { value: 'pc1280' } },
  args: {
    condition: { statuses: ['NEW', 'IN_PROGRESS'], category: 'BUG', assignee: 'unassigned', keyword: '請求書' },
  },
}

export const Tablet: Story = {
  name: 'タブレット（768）',
  globals: { viewport: { value: 'tablet768' } },
}

export const Mobile: Story = {
  name: 'モバイル（375）',
  globals: { viewport: { value: 'sp375' } },
  args: {
    condition: { statuses: ['NEW'], category: null, assignee: null, keyword: '' },
  },
}

/**
 * 種別を選ぶとすぐ返る。キーワードは入力中は返らず、「検索」で返る。「条件をクリア」で clear が返る
 */
export const Filter: Story = {
  name: '絞り込む',
  // 種別の欄は 768px 以上で出る。Vitest（addon-vitest）はこの viewport の幅で描く。Storybook の画面ではプレビューの枠が狭いと欄が出ず Fail になる
  globals: { viewport: { value: 'pc1280' } },
  play: async ({ args, canvas, userEvent, step }) => {
    await step('種別を選ぶと update が返る', async () => {
      await userEvent.selectOptions(canvas.getByRole('combobox', { name: '種別' }), '料金と契約')
      await expect(args.onUpdate).toHaveBeenLastCalledWith({ category: 'BILLING' })
    })

    await step('キーワードは入力の途中では返らない', async () => {
      await userEvent.type(canvas.getByRole('searchbox', { name: 'キーワード' }), '領収書')
      await expect(args.onUpdate).toHaveBeenCalledTimes(1)
    })

    await step('「検索」でキーワードが返る', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '検索' }))
      await expect(args.onUpdate).toHaveBeenLastCalledWith({ keyword: '領収書' })
    })

    await step('「条件をクリア」で clear が返り、欄が既定に戻る', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '条件をクリア' }))
      await expect(args.onClear).toHaveBeenCalledTimes(1)
      await expect(canvas.getByRole('combobox', { name: '種別' })).toHaveValue('')
      await expect(canvas.getByRole('searchbox', { name: 'キーワード' })).toHaveValue('')
    })
  },
}
