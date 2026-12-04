/**
 * すべてのストーリーに効く設定。
 * Phase 7 で @storybook/addon-vitest を足すときも、この設定がそのまま Vitest の実行に使われる。
 */
import type { Preview } from '@storybook/vue3-vite'
import '../app/assets/css/main.css'

// アプリ（nuxt.config の htmlAttrs）と同じく日本語のページとして描く。読み上げと a11y チェックのため
document.documentElement.lang = 'ja'

/** docs/design.md の「5. 画面幅」の4つの幅 */
const viewports = {
  sp375: { name: 'モバイル 375', styles: { width: '375px', height: '812px' }, type: 'mobile' },
  tablet768: { name: 'タブレット 768', styles: { width: '768px', height: '1024px' }, type: 'tablet' },
  pc1024: { name: 'PC 1024', styles: { width: '1024px', height: '768px' }, type: 'desktop' },
  pc1280: { name: 'PC 1280', styles: { width: '1280px', height: '800px' }, type: 'desktop' },
} as const

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    viewport: { options: viewports },
    a11y: {
      // Vitest から走らせたとき（pnpm test:storybook）に、違反があればテストを落とす。UI では常にパネルに結果が出る
      test: 'error',
    },
  },
}

export default preview
