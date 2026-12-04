import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { nextTick, ref } from 'vue'
import { expect, fn, waitFor } from 'storybook/test'
import BaseButton from './BaseButton.vue'
import BaseDialog from './BaseDialog.vue'

const meta = {
  title: '基本部品/BaseDialog',
  component: BaseDialog,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '画面いっぱいに開くダイアログ（ネイティブの `dialog` を `showModal` で開く）。開いたら見出しにフォーカスを移し、閉じたら開く前にフォーカスのあった要素へ戻す。Esc と閉じるボタンで `update:open(false)` を返す。375 の絞り込みの画面で使う。Figma の「一覧 375 絞り込み」に当たる。',
      },
      story: { inline: false, height: '480px' },
    },
  },
  args: {
    'title': '絞り込み',
    'open': false,
    'onUpdate:open': fn(),
  },
  render: args => ({
    components: { BaseButton, BaseDialog },
    setup: () => {
      const isOpen = ref(args.open)
      return { args, isOpen }
    },
    template: `
      <div>
        <BaseButton @click="isOpen = true">絞り込みを開く</BaseButton>
        <BaseDialog v-bind="args" v-model:open="isOpen">
          <p>ここに絞り込みの欄が入る。</p>
          <template #footer>
            <BaseButton variant="primary" is-block @click="isOpen = false">この条件で表示</BaseButton>
          </template>
        </BaseDialog>
      </div>`,
  }),
} satisfies Meta<typeof BaseDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** 開く → 見出しにフォーカス → 閉じるボタン → 開いたボタンにフォーカスが戻る。Esc でも同じ */
export const OpenAndClose: Story = {
  name: '開いて閉じる（フォーカスの行き来）',
  play: async ({ args, canvas, userEvent, step }) => {
    const opener = canvas.getByRole('button', { name: '絞り込みを開く' })

    await step('開くと見出しにフォーカスが移る', async () => {
      await userEvent.click(opener)
      const dialog = await canvas.findByRole('dialog', { name: '絞り込み' })
      await expect(dialog).toHaveAttribute('open')
      await waitFor(() => expect(canvas.getByRole('heading', { name: '絞り込み' })).toHaveFocus())
    })

    await step('閉じるボタンで閉じ、開いたボタンにフォーカスが戻る', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '閉じる' }))
      await expect(args['onUpdate:open']).toHaveBeenLastCalledWith(false)
      await waitFor(() => expect(opener).toHaveFocus())
      await expect(canvas.queryByRole('dialog')).toBeNull()
    })

    // Esc はブラウザが dialog を閉じる（部品は open 属性の変化で閉じたことを知る）。
    // 本物でないキーイベントではネイティブの dialog が閉じない環境があるので、
    // ブラウザと同じく dialog.close() で閉じて、そのあとの部品の動きを確かめる。
    // 本物の Esc キーでの確認は手で行う（Phase 6 のプランの自己レビュー）
    await step('ブラウザが閉じたとき（Esc と同じ）も、開いたボタンにフォーカスが戻る', async () => {
      await userEvent.click(opener)
      const dialog = await canvas.findByRole('dialog', { name: '絞り込み' })
      await waitFor(() => expect(canvas.getByRole('heading', { name: '絞り込み' })).toHaveFocus())
      if (!(dialog instanceof HTMLDialogElement)) throw new Error('dialog 要素ではない')
      dialog.close()
      await waitFor(() => expect(opener).toHaveFocus())
      await expect(canvas.queryByRole('dialog')).toBeNull()
    })

    await step('閉じたあと open が false に戻っているので、もう一度開ける', async () => {
      // update:open(false) が返っていなければ、開く側の値が true のままで開かない
      await userEvent.click(opener)
      await expect(await canvas.findByRole('dialog', { name: '絞り込み' })).toHaveAttribute('open')
      await userEvent.click(canvas.getByRole('button', { name: '閉じる' }))
      await waitFor(() => expect(opener).toHaveFocus())
    })

    // ブラウザの close のイベントは閉じたあとのタスクで遅れて届く。届く前に開き直しても、閉じてはいけない
    await step('閉じてすぐ（close のイベントが届く前に）開き直しても、開いたままになる', async () => {
      await userEvent.click(opener)
      const dialog = await canvas.findByRole('dialog', { name: '絞り込み' })
      await waitFor(() => expect(canvas.getByRole('heading', { name: '絞り込み' })).toHaveFocus())
      // 閉じるボタン → 部品が dialog を閉じる → 開くボタン、を同じタスクの中で行う（nextTick はマイクロタスク）
      canvas.getByRole('button', { name: '閉じる' }).click()
      await nextTick()
      await expect(dialog).not.toHaveAttribute('open')
      opener.click()
      await nextTick()
      // 前回の close のイベントが届くのを待ってから、開いたままか確かめる
      await new Promise(resolve => setTimeout(resolve, 50))
      await expect(dialog).toHaveAttribute('open')
      await expect(canvas.getByRole('heading', { name: '絞り込み' })).toHaveFocus()
      await userEvent.click(canvas.getByRole('button', { name: '閉じる' }))
      await waitFor(() => expect(opener).toHaveFocus())
    })
  },
}
