import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InquiryStatusBadge from './InquiryStatusBadge.vue'
import { figmaDesign } from '~/stories/figma'
import { INQUIRY_STATUSES } from '#shared/utils/options'

const meta = {
  title: '組み合わせ/InquiryStatusBadge',
  component: InquiryStatusBadge,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('badgeMapping'),
    docs: {
      description: {
        component: '対応状況の Badge。未対応 = info、対応中 = primary、回答待ち = warning、完了 = success（docs/design.md の「Badge の対応」）。色と文字の両方で示す。',
      },
    },
  },
  argTypes: {
    status: { control: 'inline-radio', options: INQUIRY_STATUSES },
  },
  args: { status: 'NEW' },
} satisfies Meta<typeof InquiryStatusBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const All: Story = {
  name: '一覧（Figma と並べる）',
  render: () => ({
    components: { InquiryStatusBadge },
    setup: () => ({ statuses: INQUIRY_STATUSES }),
    template: `
      <ul class="flex flex-wrap gap-3">
        <li v-for="status in statuses" :key="status"><InquiryStatusBadge :status="status" /></li>
      </ul>`,
  }),
}
