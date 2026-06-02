type Friend = {
  friendshipId: string
  id: string
  name: string
  animalTag: string | null
  image: string | null
}

type FriendRequest = Friend & { friendshipId: string }

export function useFriends() {
  const { isAuthenticated } = useAuth()

  const friends = ref<Friend[]>([])
  const requests = ref<FriendRequest[]>([])
  const loading = ref(false)
  const sendLoading = ref(false)
  const sendError = ref('')
  const sendSuccess = ref(false)
  const tagInput = ref('')

  async function fetchFriends() {
    if (!isAuthenticated.value) return
    loading.value = true
    try {
      const [f, r] = await Promise.all([
        $fetch<Friend[]>('/api/friends'),
        $fetch<FriendRequest[]>('/api/friends/requests'),
      ])
      friends.value = f
      requests.value = r
    } catch {
      /* silent */
    } finally {
      loading.value = false
    }
  }

  async function sendRequest() {
    const tag = tagInput.value.trim()
    if (!tag) return
    sendLoading.value = true
    sendError.value = ''
    sendSuccess.value = false
    try {
      await $fetch('/api/friends/send', { method: 'POST', body: { targetTag: tag } })
      tagInput.value = ''
      sendSuccess.value = true
      setTimeout(() => {
        sendSuccess.value = false
      }, 2000)
    } catch (e: any) {
      sendError.value = e?.data?.message ?? 'Erreur'
    } finally {
      sendLoading.value = false
    }
  }

  async function acceptRequest(friendshipId: string) {
    await $fetch(`/api/friends/${friendshipId}/accept`, { method: 'PUT' })
    await fetchFriends()
  }

  async function removeFriend(friendshipId: string) {
    await $fetch(`/api/friends/${friendshipId}`, { method: 'DELETE' })
    friends.value = friends.value.filter((f) => f.friendshipId !== friendshipId)
  }

  async function rejectRequest(friendshipId: string) {
    await $fetch(`/api/friends/${friendshipId}`, { method: 'DELETE' })
    requests.value = requests.value.filter((r) => r.friendshipId !== friendshipId)
  }

  return {
    friends,
    requests,
    loading,
    sendLoading,
    sendError,
    sendSuccess,
    tagInput,
    fetchFriends,
    sendRequest,
    acceptRequest,
    removeFriend,
    rejectRequest,
  }
}
