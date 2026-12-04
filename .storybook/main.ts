/**
 * Storybook の設定。Nuxt 連携モジュールは使わず、@storybook/vue3-vite で動かす（CLAUDE.md の「決めたこと」）。
 * Nuxt は vite.config を持たないので、Nuxt が足している Vite の設定のうち、部品が使うものだけをここで足す。
 */
import { fileURLToPath } from 'node:url'
import { defineMain } from '@storybook/vue3-vite/node'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'

const fromRoot = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url))

export default defineMain({
  framework: '@storybook/vue3-vite',
  stories: ['../app/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-designs', '@storybook/addon-vitest'],
  // サイドバーの並び: トークン → 基本部品 → 組み合わせ（Figma のページ 00 Tokens / 10 Components / 20 Screens と同じ順）
  storySorts: [{ order: ['トークン', '基本部品', '組み合わせ'] }],
  viteFinal(config) {
    // vite は Nuxt を通した間接の依存なので import せず（mergeConfig を使わず）、配列と別名を足す
    const aliases = [
      // Nuxt の別名のうち、部品が import に使っているもの
      { find: /^~\//, replacement: `${fromRoot('app')}/` },
      { find: /^#shared\//, replacement: `${fromRoot('shared')}/` },
    ]
    const current = config.resolve?.alias ?? []
    return {
      ...config,
      // vue3-vite は SFC のプラグインを足さないので、Nuxt と同じ @vitejs/plugin-vue を足す
      plugins: [...(config.plugins ?? []), vue(), tailwindcss()],
      resolve: {
        ...config.resolve,
        alias: Array.isArray(current)
          ? [...current, ...aliases]
          : [...Object.entries(current).map(([find, replacement]) => ({ find, replacement })), ...aliases],
      },
    }
  },
})
