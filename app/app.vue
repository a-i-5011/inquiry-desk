<script setup lang="ts">
useHead({
  titleTemplate: title => (title ? `${title} | 問い合わせ管理` : '問い合わせ管理'),
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
