import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import BaseSelect from './BaseSelect.vue'

const options = [
  { value: '', label: 'すべて' },
  { value: 'product', label: '製品について' },
  { value: 'billing', label: '料金と契約' },
  { value: 'bug', label: '不具合' },
  { value: 'other', label: 'その他' },
]

const meta = {
  title: '基本部品/BaseSelect',
  component: BaseSelect,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '1つを選ぶ欄（ネイティブの `select`）。ラベル・補足・エラーの結び付け方は BaseTextField と同じ。Figma に部品は無い（docs/design.md の「Figma に無い部品」）。',
      },
    },
  },
  args: {
    'label': '種別',
    'options': options,
    'modelValue': '',
    'isRequired': false,
    'isDisabled': false,
    'isLabelHidden': false,
    'onUpdate:modelValue': fn(),
  },
  render: args => ({
    components: { BaseSelect },
    setup: () => ({ args }),
    template: '<div style="max-width: 24rem"><BaseSelect v-bind="args" v-model="args.modelValue" /></div>',
  }),
} satisfies Meta<typeof BaseSelect<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithHint: Story = {
  args: { hint: '問い合わせの内容に近いものを選びます' },
}

export const Error: Story = {
  args: { label: '担当者', isRequired: true, error: '対応中にするときは担当者を選んでください' },
}

export const Disabled: Story = {
  args: { modelValue: 'billing', isDisabled: true },
}
