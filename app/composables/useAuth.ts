export function useAuth() {
  // getAuthClient() retourne undefined côté serveur — aucun accès browser au module level
  const client = import.meta.client ? getAuthClient() : undefined
  const _session = client?.useSession()

  // _session est un ShallowRef<{ data, isPending, ... }> — on accède via .value
  const user = computed(() => _session?.value?.data?.user ?? null)
  const isAuthenticated = computed(() => !!_session?.value?.data?.user)
  const isPending = computed(() => _session?.value?.isPending ?? false)

  // Pseudo choisi par l'utilisateur, sinon premier mot du nom Google
  const displayName = computed(() => {
    const u = user.value as any
    return u?.username || u?.name?.split(' ')[0] || ''
  })

  async function signInWithGoogle(callbackURL = '/') {
    const c = getAuthClient()
    // URL absolue pour éviter que better-auth resolve sur baseURL (mauvais port en dev)
    const absolute = callbackURL.startsWith('http')
      ? callbackURL
      : `${window.location.origin}${callbackURL}`
    if (c) await c.signIn.social({ provider: 'google', callbackURL: absolute })
  }

  async function signOut() {
    const c = getAuthClient()
    if (c) await c.signOut()
    await navigateTo('/login')
  }

  async function refetchSession() {
    await _session?.value?.refetch?.()
  }

  return {
    session: computed(() => _session?.value?.data ?? null),
    isPending,
    user,
    isAuthenticated,
    displayName,
    signInWithGoogle,
    signOut,
    refetchSession,
  }
}
