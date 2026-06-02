import { createAuthClient } from 'better-auth/vue'

type AuthClient = ReturnType<typeof createAuthClient>

// Singleton lazy — jamais instancié côté serveur
let _client: AuthClient | undefined

export function getAuthClient(): AuthClient | undefined {
  if (import.meta.server) return undefined
  if (!_client) {
    _client = createAuthClient({ baseURL: window.location.origin })
  }
  return _client
}
