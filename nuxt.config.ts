// https://nuxt.com/docs/api/configuration/nuxt-config
const isProd = process.env.NODE_ENV === 'production'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: !isProd },

  // Disable path-prefix for component names so components/game/Foo.vue → <Foo>
  components: [{ path: '~/components', pathPrefix: false }],

  modules: ['@nuxt/ui', '@pinia/nuxt', '@vite-pwa/nuxt'],

  // Nuxt UI + Tailwind
  css: ['~/assets/css/main.css'],

  // PWA
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Flowjo – Skyjo',
      short_name: 'Flowjo',
      description: "Skyjo en ligne – jouez entre amis ou contre l'IA",
      lang: 'fr',
      theme_color: '#1a1a2e',
      background_color: '#1a1a2e',
      display: 'standalone',
      orientation: 'portrait',
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
    },
    client: {
      installPrompt: true,
    },
    devOptions: {
      enabled: !isProd,
      suppressWarnings: true,
      type: 'module',
    },
  },

  // Nitro WebSockets (multijoueur)
  nitro: {
    experimental: {
      websocket: true,
    },
  },

  // Runtime config
  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || '',
    betterAuthSecret: process.env.BETTER_AUTH_SECRET || '',
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    dbHost: process.env.DB_HOST || 'localhost',
    dbPort: process.env.DB_PORT || '3306',
    dbUser: process.env.DB_USER || '',
    dbPassword: process.env.DB_PASSWORD || '',
    dbName: process.env.DB_NAME || '',
    public: {
      wsUrl: process.env.WS_URL || '',
      betterAuthUrl: process.env.BETTER_AUTH_URL || '',
    },
  },

  // Typescript strict
  typescript: {
    strict: false,
  },
})
