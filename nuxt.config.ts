import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
    },
  },
  css: ['~/assets/css/main.css'],
  routeRules: {
    '/': { redirect: '/inquiries' },
  },
  compatibilityDate: '2026-12-03',
  // Cloudflare Workers に出す。deployConfig で、ビルド時に .output/server/wrangler.json を作り、
  // wrangler.jsonc の値（Worker の名前など）と合わせる。pnpm dev には影響しない
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  eslint: {
    config: {
      stylistic: true,
    },
  },
})
