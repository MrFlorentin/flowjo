import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.flowjo.skyjo',
  appName: 'Flowjo',
  webDir: '.output/public', // dossier de build Nuxt (nuxt generate)
  server: {
    // En développement, pointer vers le serveur Nuxt local
    // Commenter cette section pour la production
    // url: 'http://192.168.1.x:3000',
    // cleartext: true,
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#0f172a',
  },
  android: {
    backgroundColor: '#0f172a',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#1a1a2e',
      showSpinner: false,
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#0f172a',
    },
  },
}

export default config
