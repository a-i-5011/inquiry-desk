import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { reactive, ref } from 'vue'
import { figmaDesign } from '../figma'
import { inquiryListItems, staffOptions } from '../fixtures/inquiries'
import BasePagination from '~/components/base/BasePagination.vue'
import BaseSelect from '~/components/base/BaseSelect.vue'
import InquiryFilterBar from '~/components/inquiry/InquiryFilterBar.vue'
import type { InquiryFilterValue } from '~/components/inquiry/InquiryFilterBar.vue'
import InquiryTable from '~/components/inquiry/InquiryTable.vue'
import { INQUIRY_SORTS, INQUIRY_SORT_LABELS, PER_PAGE_OPTIONS, toOptions } from '#shared/utils/options'

/**
 * 一覧の画面の並び（Figma の Screens / 一覧 と見比べるため）。
 * ページ（app/pages/inquiries/index.vue）と外枠（app/layouts/default.vue の main）と同じ部品の組み合わせを、API と URL を除いて並べたもの。
 * データの取得・URL の読み書きはページが受け持つので、ここではダミーデータを渡すだけ。
 */
const meta = {
  title: '組み合わせ/画面/一覧',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: '一覧の画面（`/inquiries`）の並び。部品の組み合わせを Figma のフレームと見比べるためのもの。ヘッダーの外枠（layouts/default.vue）は含めない。',
      },
    },
  },
  render: () => ({
    components: { BasePagination, BaseSelect, InquiryFilterBar, InquiryTable },
    setup: () => {
      const condition = reactive<InquiryFilterValue>({ statuses: [], category: null, assignee: null, keyword: '' })
      const sort = ref<string>('RECEIVED_AT_DESC')
      const perPage = ref<string>('20')
      const page = ref(1)
      return {
        condition,
        sort,
        perPage,
        page,
        staffOptions,
        items: inquiryListItems,
        sortOptions: toOptions(INQUIRY_SORTS, INQUIRY_SORT_LABELS),
        perPageOptions: PER_PAGE_OPTIONS.map(value => ({ value: String(value), label: `${value} 件` })),
        onUpdate: (patch: Partial<InquiryFilterValue>) => Object.assign(condition, patch),
      }
    },
    template: `
      <main class="mx-auto flex max-w-screen-2xl flex-col gap-6 px-6 py-6">
        <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 class="text-2xl font-bold">問い合わせ一覧</h1>
          <p class="text-sm text-text-muted">該当 105 件</p>
        </div>
        <InquiryFilterBar :condition="condition" :staff-options="staffOptions" @update="onUpdate" />
        <div class="flex justify-end gap-4">
          <div class="min-w-0 flex-1 md:w-56 md:flex-none">
            <BaseSelect v-model="sort" label="並び替え" :options="sortOptions" />
          </div>
          <div class="w-28">
            <BaseSelect v-model="perPage" label="表示件数" :options="perPageOptions" />
          </div>
        </div>
        <InquiryTable :items="items" :href-of="id => '/inquiries/' + id" />
        <div class="flex flex-col items-center gap-3 md:flex-row md:justify-between">
          <p class="text-sm text-text-muted">1〜20 件目 / 105 件</p>
          <BasePagination :page="page" :total-pages="6" label="一覧のページ" @update:page="page = $event" />
        </div>
      </main>`,
  }),
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Pc1280: Story = {
  name: 'PC（1280）',
  globals: { viewport: { value: 'pc1280' } },
  parameters: { design: figmaDesign('list1280') },
}

export const Pc1024: Story = {
  name: 'PC（1024）',
  globals: { viewport: { value: 'pc1024' } },
  parameters: { design: figmaDesign('list1024') },
}

export const Tablet768: Story = {
  name: 'タブレット（768）',
  globals: { viewport: { value: 'tablet768' } },
  parameters: { design: figmaDesign('list768') },
}

export const Sp375: Story = {
  name: 'モバイル（375）',
  globals: { viewport: { value: 'sp375' } },
  parameters: { design: figmaDesign('list375', 'list375Filter') },
}
