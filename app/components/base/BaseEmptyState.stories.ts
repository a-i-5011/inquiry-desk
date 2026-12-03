import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseButton from './BaseButton.vue'
import BaseEmptyState from './BaseEmptyState.vue'

const meta = {
  title: '基本部品/BaseEmptyState',
  component: BaseEmptyState,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '表示するものが無いときの表示。操作（条件の解除など）はスロットで渡す。ページの主な内容になるとき（見つからないなど）は `titleTag="h1"` にする。Figma にフレームは無い。',
      },
    },
  },
  argTypes: {
    titleTag: { control: 'inline-radio', options: ['p', 'h1', 'h2'] },
  },
  args: {
    title: '条件に合う問い合わせはありません',
    description: '絞り込みの条件を変えるか、条件をクリアしてください。',
    titleTag: 'p',
  },
  render: args => ({
    components: { BaseButton, BaseEmptyState },
    setup: () => ({ args }),
    template: '<BaseEmptyState v-bind="args"><BaseButton>条件をクリア</BaseButton></BaseEmptyState>',
  }),
} satisfies Meta<typeof BaseEmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NotFound: Story = {
  name: '見つからない（h1）',
  args: {
    title: '問い合わせが見つかりません',
    description: '削除されたか、URL が間違っている可能性があります。',
    titleTag: 'h1',
  },
}
