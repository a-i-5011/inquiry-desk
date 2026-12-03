import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import BaseTextField from './BaseTextField.vue'
import { figmaDesign } from '~/stories/figma'

const meta = {
  title: '基本部品/BaseTextField',
  component: BaseTextField,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('textField'),
    docs: {
      description: {
        component: '1行の入力欄。ラベル・補足（`hint`）・エラーを欄に結び付ける（`aria-describedby`・`aria-invalid`）。並びはラベル → 欄 → 補足 → エラー。Figma の `state=error` は `error` を渡したときに当たる。',
      },
    },
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['text', 'search', 'email', 'tel'] },
  },
  args: {
    'label': 'キーワード',
    'modelValue': '',
    'hint': '件名・お客様名・会社名で探します',
    'isRequired': false,
    'isDisabled': false,
    'isLabelHidden': false,
    'onUpdate:modelValue': fn(),
  },
  render: args => ({
    components: { BaseTextField },
    setup: () => ({ args }),
    template: '<div style="max-width: 24rem"><BaseTextField v-bind="args" v-model="args.modelValue" /></div>',
  }),
} satisfies Meta<typeof BaseTextField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = {
  args: { modelValue: '請求書の再発行' },
}

export const Required: Story = {
  args: { label: 'お客様名', hint: undefined, isRequired: true },
}

export const Error: Story = {
  args: { label: 'お客様名', hint: '会社名ではなく、担当の方のお名前', isRequired: true, error: 'お客様名を入力してください' },
}

export const Disabled: Story = {
  args: { modelValue: '入力できません', isDisabled: true },
}

/** Figma の TextField の4つの state（default / focus / error / disabled）のうち、focus 以外 */
export const AllStates: Story = {
  name: '一覧（Figma と並べる）',
  render: () => ({
    components: { BaseTextField },
    template: `
      <div class="grid gap-6 md:grid-cols-3" style="max-width: 60rem">
        <BaseTextField label="ラベル" hint="補足の文" model-value="" placeholder="入力してください" />
        <BaseTextField label="ラベル" hint="補足の文" error="キーワードを入力してください" model-value="" />
        <BaseTextField label="ラベル" hint="補足の文" model-value="入力済みの値" is-disabled />
      </div>`,
  }),
}
