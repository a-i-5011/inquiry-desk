import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { fn } from 'storybook/test'
import BaseDatePicker from './BaseDatePicker.vue'
import { daysFromToday } from '~/stories/dates'
import { todayInTokyo } from '#shared/utils/date'

const meta = {
  title: '基本部品/BaseDatePicker',
  component: BaseDatePicker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '日付の入力欄（ネイティブの `input type="date"`）。値は `YYYY-MM-DD` か空文字。`min`・`max` はカレンダーで選べない日を示すだけで、範囲の判定は入力チェックで行う。Figma に部品は無い。',
      },
    },
  },
  args: {
    'label': '次の対応日',
    'modelValue': '',
    'min': todayInTokyo(),
    'hint': '対応中・回答待ちの場合は今日以降の日付を入力してください',
    'isRequired': false,
    'isDisabled': false,
    'onUpdate:modelValue': fn(),
  },
  render: args => ({
    components: { BaseDatePicker },
    setup: () => ({ args }),
    template: '<div style="max-width: 24rem"><BaseDatePicker v-bind="args" v-model="args.modelValue" /></div>',
  }),
} satisfies Meta<typeof BaseDatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = {
  args: { modelValue: daysFromToday(3) },
}

export const Error: Story = {
  args: { isRequired: true, error: '対応中のときは次の対応日を入れてください' },
}

export const Disabled: Story = {
  args: { hint: '完了のときは入力できません', isDisabled: true },
}
