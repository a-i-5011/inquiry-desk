import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InquiryTimeline from './InquiryTimeline.vue'
import { staffNameOf, timelineResponses } from '~/stories/fixtures/inquiries'

const meta = {
  title: '組み合わせ/InquiryTimeline',
  component: InquiryTimeline,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '対応履歴。新しい順に `ol` で並べる。変更した項目は「対応状況: 未対応 → 対応中」の形にする（担当者はスタッフ名、日付は表示の形）。Figma の「詳細 1280」の対応履歴に当たる。',
      },
    },
  },
  args: {
    responses: timelineResponses,
    staffNameOf,
  },
  render: args => ({
    components: { InquiryTimeline },
    setup: () => ({ args }),
    template: '<div class="rounded-lg border border-border bg-surface p-5" style="max-width: 48rem"><InquiryTimeline v-bind="args" /></div>',
  }),
} satisfies Meta<typeof InquiryTimeline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Single: Story = {
  name: '1件',
  args: { responses: timelineResponses.slice(-1) },
}

export const Empty: Story = {
  name: '0件',
  args: { responses: [] },
}
