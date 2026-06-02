// Middleware nommé — à ajouter aux pages protégées via definePageMeta({ middleware: 'auth' })
export default defineNuxtRouteMiddleware(async () => {
  // Côté serveur : skip (pas de session disponible lors du SSR)
  if (import.meta.server) return

  const { isAuthenticated, isPending } = useAuth()

  // Attendre que la session soit chargée
  if (isPending.value) {
    await new Promise<void>((resolve) => {
      const stop = watch(isPending, (pending) => {
        if (!pending) {
          stop()
          resolve()
        }
      })
    })
  }

  if (!isAuthenticated.value) {
    return navigateTo('/login')
  }
})
