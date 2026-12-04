/**
 * Vitest の設定。`pnpm test` で2つのプロジェクトを走らせる。
 * - unit: ロジックのテスト（Node の環境）。Nuxt の環境は使わず、部品と同じく明示の import と別名だけで動かす
 * - storybook: 全ストーリーを Vitest のブラウザモードで描き、play 関数と a11y のチェックを走らせる（@storybook/addon-vitest）
 */
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const fromRoot = (path: string) => fileURLToPath(new URL(`./${path}`, import.meta.url))

export default defineConfig({
  test: {
    projects: [
      {
        // Nuxt の別名のうち、テストするコードが import に使っているもの（.storybook/main.ts と同じ）
        resolve: {
          alias: [
            { find: /^~\//, replacement: `${fromRoot('app')}/` },
            { find: /^#shared\//, replacement: `${fromRoot('shared')}/` },
          ],
        },
        test: {
          name: 'unit',
          include: ['test/unit/**/*.test.ts'],
          environment: 'node',
          // トークンの見本の関数を main.css の中身で確かめるため、CSS を空にせず読む（?raw で文字列として読む）
          css: { include: [/main\.css/] },
        },
      },
      {
        // ストーリーの Vite の設定（Tailwind・別名・Vue のプラグイン）は .storybook/main.ts の viteFinal から読まれる
        plugins: [
          storybookTest({
            configDir: fromRoot('.storybook'),
            storybookScript: 'pnpm storybook --no-open',
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
