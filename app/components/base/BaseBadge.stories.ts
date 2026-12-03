import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseBadge from './BaseBadge.vue'
import { figmaDesign } from '~/stories/figma'

const meta = {
  title: '基本部品/BaseBadge',
  component: BaseBadge,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('badge'),
    docs: {
      description: {
        component: '状態を短い文字で示すラベル。色だけで状態を伝えないため、文字（スロット）を必ず入れる。業務の言葉との対応は「組み合わせ / InquiryStatusBadge」「InquiryPriorityBadge」。',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['info', 'primary', 'warning', 'success', 'danger', 'neutral'] },
  },
  args: { variant: 'info' },
  render: args => ({
    components: { BaseBadge },
    setup: () => ({ args }),
    template: '<BaseBadge v-bind="args">ラベル</BaseBadge>',
  }),
} satisfies Meta<typeof BaseBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AllVariants: Story = {
  name: '一覧（Figma と並べる）',
  render: () => ({
    components: { BaseBadge },
    setup: () => ({ variants: ['info', 'primary', 'warning', 'success', 'danger', 'neutral'] as const }),
    template: `
      <ul class="flex flex-wrap gap-3">
        <li v-for="variant in variants" :key="variant"><BaseBadge :variant="variant">{{ variant }}</BaseBadge></li>
      </ul>`,
  }),
}
