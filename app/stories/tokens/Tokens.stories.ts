import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { figmaDesign } from '../figma'
import { parseThemeTokens, tokensOf } from './themeTokens'
import mainCss from '~/assets/css/main.css?raw'

/**
 * デザイントークンの見本。値は app/assets/css/main.css の `@theme` から読む（ここに値を書かない）。
 * Figma の Variables（コレクション tokens）と同じ名前・同じ値。対応は docs/design.md の「3. トークンの対応」。
 */
const tokens = parseThemeTokens(mainCss)

const meta = {
  title: 'トークン/デザイントークン',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: '色・文字・余白・角丸・影のトークン。値は `main.css` の `@theme` を読んで描いている。Tailwind のクラス名は、トークンの名前から接頭辞を除いたもの（`--color-primary` → `bg-primary`・`text-primary`）。',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const colors = tokensOf(tokens, '--color-').filter(token => !['transparent', 'currentColor'].includes(token.value))

export const Color: Story = {
  name: '色',
  parameters: {
    design: figmaDesign('tokenColor'),
  },
  render: () => ({
    setup: () => ({ colors }),
    template: `
      <ul class="grid grid-cols-2 gap-4 md:grid-cols-4">
        <li v-for="token in colors" :key="token.name" class="overflow-hidden rounded-lg border border-border bg-surface">
          <div class="h-16 border-b border-border" :style="{ background: token.value }" />
          <div class="flex flex-col gap-1 p-3 text-sm">
            <code class="font-bold">{{ token.name.replace('--color-', '') }}</code>
            <code class="text-text-muted">{{ token.value }}</code>
          </div>
        </li>
      </ul>`,
  }),
}

const lineHeightOf = (name: string) => tokens.find(token => token.name === `${name}--line-height`)?.value
const textSizes = tokensOf(tokens, '--text-')
  .filter(token => !token.name.endsWith('--line-height'))
  .map(token => ({ ...token, lineHeight: lineHeightOf(token.name) ?? '' }))

export const Typography: Story = {
  name: '文字',
  parameters: {
    design: figmaDesign('tokenTypography'),
  },
  render: () => ({
    setup: () => ({ textSizes, fontSans: tokens.find(token => token.name === '--font-sans')?.value }),
    template: `
      <div class="flex flex-col gap-4">
        <p class="text-sm text-text-muted">フォント: <code>{{ fontSans }}</code></p>
        <table class="w-full border-collapse bg-surface text-left text-sm">
          <thead>
            <tr class="border-b border-border">
              <th scope="col" class="p-3">名前</th>
              <th scope="col" class="p-3">サイズ</th>
              <th scope="col" class="p-3">行の高さ</th>
              <th scope="col" class="p-3">見本（標準・太字）</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="token in textSizes" :key="token.name" class="border-b border-border">
              <td class="p-3"><code>{{ token.name.replace('--', '') }}</code></td>
              <td class="p-3"><code>{{ token.value }}</code></td>
              <td class="p-3"><code>{{ token.lineHeight }}</code></td>
              <td class="p-3" :style="{ fontSize: token.value, lineHeight: token.lineHeight }">
                <span>問い合わせの対応状況</span><br>
                <span class="font-bold">問い合わせの対応状況</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>`,
  }),
}

/** 画面で使っている余白の段（Tailwind の `--spacing` の倍数。p-4 は 4 × 0.25rem = 16px） */
const SPACING_STEPS = [1, 2, 3, 4, 6, 8, 12] as const

export const Spacing: Story = {
  name: '余白',
  render: () => ({
    setup: () => ({ steps: SPACING_STEPS }),
    template: `
      <div class="flex flex-col gap-3 bg-surface p-4">
        <p class="text-sm text-text-muted">余白は Tailwind の既定の <code>--spacing</code>（0.25rem = 4px）の倍数だけを使う。よく使う段:</p>
        <div v-for="step in steps" :key="step" class="flex items-center gap-4 text-sm">
          <code class="w-24">{{ step }}（{{ step * 4 }}px）</code>
          <div class="h-4 bg-primary" :style="{ width: 'calc(var(--spacing) * ' + step + ')' }" />
        </div>
      </div>`,
  }),
}

const radii = tokensOf(tokens, '--radius-')
const shadows = tokensOf(tokens, '--shadow-')

export const RadiusAndShadow: Story = {
  name: '角丸・影',
  parameters: {
    design: figmaDesign('tokenRadiusShadow'),
  },
  render: () => ({
    setup: () => ({ radii, shadows }),
    template: `
      <div class="flex flex-col gap-6">
        <ul class="flex flex-wrap gap-6">
          <li v-for="token in radii" :key="token.name" class="flex flex-col items-center gap-2 text-sm">
            <div class="size-20 border-2 border-primary bg-primary-subtle" :style="{ borderRadius: token.value }" />
            <code>{{ token.name.replace('--', '') }}</code>
            <code class="text-text-muted">{{ token.value }}</code>
          </li>
        </ul>
        <ul class="flex flex-wrap gap-6">
          <li v-for="token in shadows" :key="token.name" class="flex flex-col items-center gap-2 text-sm">
            <div class="size-20 rounded-lg bg-surface" :style="{ boxShadow: token.value }" />
            <code>{{ token.name.replace('--', '') }}</code>
            <code class="max-w-48 text-center text-text-muted">{{ token.value }}</code>
          </li>
        </ul>
      </div>`,
  }),
}
