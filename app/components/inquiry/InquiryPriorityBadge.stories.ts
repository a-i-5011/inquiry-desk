import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InquiryPriorityBadge from './InquiryPriorityBadge.vue'
import { figmaDesign } from '~/stories/figma'
import { PRIORITIES } from '#shared/utils/options'

const meta = {
  title: '組み合わせ/InquiryPriorityBadge',
  component: InquiryPriorityBadge,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('badgeMapping'),
    docs: {
      description: {
        component: '優先度の Badge。高だけ danger、中・低は neutral で文字で区別する（対応状況と同じ表で色が多くなりすぎないため）。表の見出しが無いカードでは `hasLabelPrefix` で「優先度 高」にする。',
      },
    },
  },
  argTypes: {
    priority: { control: 'inline-radio', options: PRIORITIES },
  },
  args: { priority: 'HIGH', hasLabelPrefix: false },
} satisfies Meta<typeof InquiryPriorityBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const All: Story = {
  name: '一覧（Figma と並べる）',
  render: () => ({
    components: { InquiryPriorityBadge },
    setup: () => ({ priorities: PRIORITIES }),
    template: `
      <ul class="flex flex-wrap gap-3">
        <li v-for="priority in priorities" :key="priority"><InquiryPriorityBadge :priority="priority" /></li>
        <li v-for="priority in priorities" :key="'prefix-' + priority"><InquiryPriorityBadge :priority="priority" has-label-prefix /></li>
      </ul>`,
  }),
}
