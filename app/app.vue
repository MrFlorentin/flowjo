<script setup lang="ts">
useHead({
  link: [
    { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icons/icon-192.png' },
    { rel: 'icon', type: 'image/png', sizes: '512x512', href: '/icons/icon-512.png' },
    { rel: 'apple-touch-icon', href: '/icons/icon-192.png' },
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap',
    },
  ],
})
</script>

<template>
  <div class="min-h-dvh bg-amber-50 text-stone-800 no-select safe-top safe-bottom">
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </div>
</template>
