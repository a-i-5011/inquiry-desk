import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import BaseCheckboxGroup from './BaseCheckboxGroup.vue'

const meta = {
  title: '基本部品/BaseCheckboxGroup',
  component: BaseCheckboxGroup,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '複数を選ぶチェックボックスの組（`fieldset` と `legend`）。選んだ値は `options` の順に並べて返す。Figma に部品は無い（375 の絞り込みの画面で使う）。',
      },
    },
  },
  args: {
    'legend': '対応状況',
    'options': [
      { value: 'open', label: '未対応' },
      { value: 'in-progress', label: '対応中' },
      { value: 'waiting', label: '回答待ち' },
      { value: 'closed', label: '完了' },
    ],
    'modelValue': ['open', 'in-progress'],
    'isLegendHidden': false,
    'onUpdate:modelValue': fn(),
  },
  render: args => ({
    components: { BaseCheckboxGroup },
    setup: () => ({ args }),
    template: '<BaseCheckboxGroup v-bind="args" v-model="args.modelValue" />',
  }),
} satisfies Meta<typeof BaseCheckboxGroup<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
  name: '何も選んでいない',
  args: { modelValue: [] },
}
