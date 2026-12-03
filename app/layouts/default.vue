<script setup lang="ts">
const currentStaff = useCurrentStaff()
</script>

<template>
  <div class="min-h-screen">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-primary focus:shadow-md"
    >本文へ移動</a>

    <header class="border-b border-border bg-surface">
      <div class="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-6 py-3">
        <NuxtLink
          to="/inquiries"
          class="text-lg font-bold text-text hover:text-primary"
        >
          問い合わせ管理
        </NuxtLink>
        <p class="text-sm text-text-muted">
          <span class="sr-only">ログイン中のスタッフ: </span>{{ currentStaff.name }}
        </p>
      </div>
    </header>

    <main
      id="main-content"
      tabindex="-1"
      class="mx-auto max-w-screen-2xl px-6 py-6 focus:outline-none"
    >
      <slot />
    </main>
  </div>
</template>
