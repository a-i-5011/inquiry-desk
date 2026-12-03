// @ts-check
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    // codegen の生成物は手で編集しないので lint の対象外
    ignores: ['app/graphql/generated/**', 'server/graphql/generated/**'],
  },
  // テンプレートのアクセシビリティ（ラベルの無い入力欄、div へのクリックなど）。
  // 描いた画面での確認（コントラスト比など）は Storybook の a11y アドオン（axe）で行う
  ...pluginVueA11y.configs['flat/recommended'],
  {
    rules: {
      // 既定は「label の中に入れる」と「for と id で結ぶ」の両方を求める。HTML ではどちらか一方で結び付くので、一方で足りるようにする
      'vuejs-accessibility/label-has-for': ['error', { required: { some: ['nesting', 'id'] } }],
    },
  },
)
