import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseLoadingState from './BaseLoadingState.vue'

const meta = {
  title: '基本部品/BaseLoadingState',
  component: BaseLoadingState,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '読み込み中の表示。行の形のプレースホルダー（`aria-hidden`）と、読み上げ用の文（`role="status"`）。動きを減らす設定では点滅しない。Figma にフレームは無い。',
      },
    },
  },
  args: { label: '読み込んでいます', rows: 5 },
} satisfies Meta<typeof BaseLoadingState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const FewRows: Story = {
  name: '行が少ない',
  args: { rows: 2 },
}
