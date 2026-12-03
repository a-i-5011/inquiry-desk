import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn } from 'storybook/test'
import BaseMultiSelect from './BaseMultiSelect.vue'

const meta = {
  title: '基本部品/BaseMultiSelect',
  component: BaseMultiSelect,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '複数を選ぶ欄。ボタンで選択肢を開き、**閉じたときに**選んだ値を返す（1つ選ぶたびに URL の履歴を積まないため）。Esc・欄の外を押す・Tab で外へ出ると閉じる。Esc のときはボタンへフォーカスを戻す。Figma に部品は無い。',
      },
    },
  },
  args: {
    'label': '対応状況',
    'options': [
      { value: 'open', label: '未対応' },
      { value: 'in-progress', label: '対応中' },
      { value: 'waiting', label: '回答待ち' },
      { value: 'closed', label: '完了' },
    ],
    'modelValue': [],
    'placeholder': 'すべて',
    'onUpdate:modelValue': fn(),
  },
  render: args => ({
    components: { BaseMultiSelect },
    setup: () => ({ args }),
    // パネルが下に開くので、下に余白を取る
    template: '<div style="max-width: 20rem; min-height: 16rem"><BaseMultiSelect v-bind="args" v-model="args.modelValue" /></div>',
  }),
} satisfies Meta<typeof BaseMultiSelect<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = {
  name: '選んである',
  args: { modelValue: ['open', 'in-progress'] },
}

/** 開く → 2つ選ぶ（この間は値を返さない）→ Esc で閉じる → 値が1回だけ返り、ボタンにフォーカスが戻る */
export const OpenSelectAndClose: Story = {
  name: '開いて選び、Esc で閉じる',
  play: async ({ args, canvas, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: /対応状況/ })

    await step('開く', async () => {
      await userEvent.click(button)
      await expect(button).toHaveAttribute('aria-expanded', 'true')
    })

    await step('2つ選ぶ（閉じるまで値を返さない）', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: '未対応' }))
      await userEvent.click(canvas.getByRole('checkbox', { name: '回答待ち' }))
      await expect(args['onUpdate:modelValue']).not.toHaveBeenCalled()
    })

    await step('Esc で閉じる', async () => {
      await userEvent.keyboard('{Escape}')
      await expect(button).toHaveAttribute('aria-expanded', 'false')
      await expect(button).toHaveFocus()
      await expect(args['onUpdate:modelValue']).toHaveBeenCalledTimes(1)
      await expect(args['onUpdate:modelValue']).toHaveBeenCalledWith(['open', 'waiting'])
      await expect(button).toHaveTextContent('未対応、回答待ち')
    })
  },
}
