// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  // codegen の生成物は手で編集しないので lint の対象外
  ignores: ['app/graphql/generated/**', 'server/graphql/generated/**'],
})
