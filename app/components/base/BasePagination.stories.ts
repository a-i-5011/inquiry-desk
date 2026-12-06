import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref, watch } from 'vue'
import { expect, fn } from 'storybook/test'
import BasePagination from './BasePagination.vue'

const meta = {
  title: '基本部品/BasePagination',
  component: BasePagination,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'ページ移動。番号を押すと `update:page` を返す（URL の書き換えは使う側が行う）。1024px 以上は端と前後2つ、768〜1023px は前後1つ、767px 以下は「3 / 7 ページ」。Figma では一覧の画面の中にある（部品にはしていない）。',
      },
    },
  },
  args: {
    'page': 3,
    'totalPages': 10,
    'onUpdate:page': fn(),
  },
  // 使う側（ページ）と同じく、返った番号を page に戻す
  render: args => ({
    components: { BasePagination },
    setup: () => {
      const page = ref(args.page)
      watch(() => args.page, (value) => {
        page.value = value
      })
      const onUpdate = (next: number) => {
        page.value = next
        args['onUpdate:page']?.(next)
      }
      return { args, page, onUpdate }
    },
    template: '<BasePagination :total-pages="args.totalPages" :label="args.label" :page="page" @update:page="onUpdate" />',
  }),
} satisfies Meta<typeof BasePagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const FirstPage: Story = {
  name: '最初のページ',
  args: { page: 1 },
}

export const SinglePage: Story = {
  name: '1ページだけ',
  args: { page: 1, totalPages: 1 },
}

export const Mobile: Story = {
  name: 'モバイル（375）',
  globals: { viewport: { value: 'sp375' } },
}

/** 「次へ」で次のページ番号が返る。最後のページでは「次へ」が押せない */
export const ClickNext: Story = {
  name: '「次へ」を押す',
  args: { page: 9 },
  // 番号のボタンは 768px 以上で出る。番号で今のページを確かめるため、PC の幅で描く。
  // Vitest（addon-vitest）はこの viewport の幅で描く。Storybook の画面ではプレビューの枠より広くならないので、枠が狭いと番号が出ず Fail になる
  globals: { viewport: { value: 'pc1280' } },
  play: async ({ args, canvas, userEvent, step }) => {
    await step('9 ページ目で「次へ」を押すと 10 が返る', async () => {
      await expect(canvas.getByRole('button', { name: '9 ページ目' })).toHaveAttribute('aria-current', 'page')
      await userEvent.click(canvas.getByRole('button', { name: '次へ' }))
      await expect(args['onUpdate:page']).toHaveBeenCalledWith(10)
    })

    await step('10 ページ目（最後）になり、「次へ」は押せない', async () => {
      await expect(canvas.getByRole('button', { name: '10 ページ目' })).toHaveAttribute('aria-current', 'page')
      await expect(canvas.getByRole('button', { name: '次へ' })).toBeDisabled()
    })
  },
}
