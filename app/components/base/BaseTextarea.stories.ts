import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import BaseTextarea from './BaseTextarea.vue'

const meta = {
  title: '基本部品/BaseTextarea',
  component: BaseTextarea,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '複数行の入力欄。`maxLength` を渡すと「12 / 2000」の文字数を出す（コードポイントで数える）。上限を超えても入力は止めず、入力チェックで伝える。Figma に部品は無い。',
      },
    },
  },
  args: {
    'label': '対応内容',
    'modelValue': '',
    'rows': 5,
    'maxLength': 2000,
    'isRequired': true,
    'isDisabled': false,
    'onUpdate:modelValue': fn(),
  },
  render: args => ({
    components: { BaseTextarea },
    setup: () => ({ args }),
    template: '<div style="max-width: 36rem"><BaseTextarea v-bind="args" v-model="args.modelValue" placeholder="お客様への回答や、社内で確かめたことを記入してください" /></div>',
  }),
} satisfies Meta<typeof BaseTextarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = {
  args: { modelValue: 'お電話で再発行の手順をご案内しました。\n請求書は本日中にメールで送付します。' },
}

export const OverLimit: Story = {
  name: '上限を超えた',
  args: { maxLength: 20, modelValue: 'お電話で再発行の手順をご案内しました。請求書は本日中に送付します。', error: '対応内容は 20 文字以内で入力してください' },
}

export const Error: Story = {
  args: { error: '対応内容を入力してください' },
}

export const Disabled: Story = {
  args: { modelValue: '入力できません', isDisabled: true },
}
