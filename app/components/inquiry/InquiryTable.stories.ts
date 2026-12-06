import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn } from 'storybook/test'
import InquiryTable from './InquiryTable.vue'
import BaseButton from '~/components/base/BaseButton.vue'
import BaseEmptyState from '~/components/base/BaseEmptyState.vue'
import BaseLoadingState from '~/components/base/BaseLoadingState.vue'
import { figmaDesign } from '~/stories/figma'
import { inquiryListItems } from '~/stories/fixtures/inquiries'

const meta = {
  title: '組み合わせ/InquiryTable',
  component: InquiryTable,
  tags: ['autodocs'],
  parameters: {
    design: figmaDesign('list1280', 'list768', 'list375'),
    docs: {
      description: {
        component: '問い合わせの一覧。1024px 以上は表（6列）、768〜1023px は表（4列、受付日と種別は件名の下）、767px 以下はカードの並び。詳細へのリンクは `<a href>` で描き、修飾キーなしのクリックだけ `open` を返す（新しいタブで開く操作はそのまま効く）。',
      },
    },
  },
  args: {
    items: inquiryListItems,
    hrefOf: (id: string) => `/inquiries/${id}`,
    onOpen: fn(),
  },
} satisfies Meta<typeof InquiryTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'PC（1280）',
  globals: { viewport: { value: 'pc1280' } },
}

export const Tablet: Story = {
  name: 'タブレット（768）',
  globals: { viewport: { value: 'tablet768' } },
}

export const Mobile: Story = {
  name: 'モバイル（375）',
  globals: { viewport: { value: 'sp375' } },
}

/** 件名を押すと、ページを移らずに open が返る（ページ側でクライアントの遷移にする） */
export const OpenDetail: Story = {
  name: '件名を押す',
  globals: { viewport: { value: 'pc1280' } },
  play: async ({ args, canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: /ログイン後に画面が真っ白になる/ })
    await expect(link).toHaveAttribute('href', '/inquiries/INQ-000104')
    await userEvent.click(link)
    await expect(args.onOpen).toHaveBeenCalledWith('INQ-000104')
  },
}

/*
 * 一覧の状態。表の代わりに出すものは、ページ（app/pages/inquiries/index.vue）が基本部品を組み合わせて出している。
 * Figma にフレームが無いので、ここで見せる（docs/design.md の「Figma に無い画面の状態」）。
 */

export const Empty: Story = {
  name: '状態: 0件',
  render: () => ({
    components: { BaseButton, BaseEmptyState },
    template: `
      <BaseEmptyState title="条件に合う問い合わせはありません" description="条件を変えるか、条件をクリアしてください。">
        <BaseButton>条件をクリア</BaseButton>
      </BaseEmptyState>`,
  }),
}

export const Loading: Story = {
  name: '状態: 読み込み中',
  render: () => ({
    components: { BaseLoadingState },
    template: '<BaseLoadingState label="問い合わせ一覧を読み込んでいます" :rows="8" />',
  }),
}

export const LoadError: Story = {
  name: '状態: 読み込みのエラー',
  render: () => ({
    components: { BaseButton, BaseEmptyState },
    template: `
      <BaseEmptyState title="一覧を読み込めませんでした" description="時間をおいてもう一度お試しください。">
        <BaseButton variant="primary">再読み込み</BaseButton>
      </BaseEmptyState>`,
  }),
}
