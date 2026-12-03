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
  vite: {
    plugins: [tailwindcss()],
  },
  eslint: {
    config: {
      stylistic: true,
    },
  },
})
