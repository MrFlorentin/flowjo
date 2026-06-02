import { defineStore } from 'pinia'
import type { Room, RoomPlayer, RoomSettings } from '~/utils/skyjo/types'

export const useRoomStore = defineStore('room', () => {
  const room = ref<Room | null>(null)
  const isConnecting = ref(false)
  const connectionError = ref<string | null>(null)

  // Identifiants persistants du joueur local
  const localPlayerId = ref<string>(
    typeof localStorage !== 'undefined'
      ? (localStorage.getItem('skyjo_player_id') ?? crypto.randomUUID())
      : crypto.randomUUID(),
  )
  const localPlayerName = ref<string>(
    typeof localStorage !== 'undefined' ? (localStorage.getItem('skyjo_player_name') ?? '') : '',
  )

  // Persister l'ID et le nom
  watch(
    localPlayerId,
    (id) => {
      if (typeof localStorage !== 'undefined') localStorage.setItem('skyjo_player_id', id)
    },
    { immediate: true },
  )

  watch(localPlayerName, (name) => {
    if (typeof localStorage !== 'undefined') localStorage.setItem('skyjo_player_name', name)
  })

  // ──────────────────────────────────────────────
  //  Computed
  // ──────────────────────────────────────────────

  const localRoomPlayer = computed<RoomPlayer | null>(
    () => room.value?.players.find((p) => p.id === localPlayerId.value) ?? null,
  )

  const isHost = computed(() => localRoomPlayer.value?.isHost ?? false)

  const canStart = computed(() => {
    if (!room.value || !isHost.value) return false
    return room.value.players.length >= 2 && room.value.players.every((p) => p.isReady || p.isAI)
  })

  // ──────────────────────────────────────────────
  //  Actions
  // ──────────────────────────────────────────────

  function setRoom(r: Room) {
    room.value = r
  }

  function clearRoom() {
    room.value = null
  }

  function setName(name: string) {
    localPlayerName.value = name
  }

  return {
    room,
    isConnecting,
    connectionError,
    localPlayerId,
    localPlayerName,
    localRoomPlayer,
    isHost,
    canStart,
    setRoom,
    clearRoom,
    setName,
  }
})
