import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseButton from './BaseButton.vue'
import { figmaDesign } from '~/stories/figma'

const meta = {
  title: '基本部品/BaseButton',
  component: BaseButton,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('button'),
    docs: {
      description: {
        component: '押すものには必ずこれ（`button` 要素）を使う。高さは 1023px 以下で 44px、1024px 以上で 40px。Figma のプロパティ `variant`・`state` は props の `variant`・`isDisabled`・`isLoading` に当たる（hover・focus は CSS）。',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
  },
  args: {
    variant: 'primary',
    isDisabled: false,
    isLoading: false,
    isBlock: false,
  },
  render: args => ({
    components: { BaseButton },
    setup: () => ({ args }),
    template: '<BaseButton v-bind="args">保存する</BaseButton>',
  }),
} satisfies Meta<typeof BaseButton>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = {
  args: { variant: 'secondary' },
}

export const Danger: Story = {
  args: { variant: 'danger' },
}

export const Disabled: Story = {
  args: { isDisabled: true },
}

export const Loading: Story = {
  args: { isLoading: true, loadingLabel: '保存しています…' },
}

/** Figma の Button の並び（variant × state のうち、props で表せるもの） */
export const AllVariants: Story = {
  name: '一覧（Figma と並べる）',
  render: () => ({
    components: { BaseButton },
    template: `
      <div class="grid grid-cols-3 gap-4" style="max-width: 32rem">
        <BaseButton variant="primary">保存する</BaseButton>
        <BaseButton variant="secondary">キャンセル</BaseButton>
        <BaseButton variant="danger">削除する</BaseButton>
        <BaseButton variant="primary" is-disabled>保存する</BaseButton>
        <BaseButton variant="secondary" is-disabled>キャンセル</BaseButton>
        <BaseButton variant="danger" is-disabled>削除する</BaseButton>
        <BaseButton variant="primary" is-loading>保存する</BaseButton>
        <BaseButton variant="secondary" is-loading>キャンセル</BaseButton>
        <BaseButton variant="danger" is-loading>削除する</BaseButton>
      </div>`,
  }),
}
