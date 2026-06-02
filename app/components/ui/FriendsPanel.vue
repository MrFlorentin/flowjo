<script setup lang="ts">
const { isAuthenticated } = useAuth()
const {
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
} = useFriends()

onMounted(() => fetchFriends())

const open = ref(true)
</script>

<template>
  <div v-if="isAuthenticated" class="bg-white rounded-2xl border border-stone-100 overflow-hidden">
    <!-- Header -->
    <button
      class="w-full flex items-center justify-between px-4 py-3 hover:bg-stone-50 transition-colors"
      @click="open = !open"
    >
      <div class="flex items-center gap-2">
        <h3
          class="text-sm font-extrabold text-stone-500 uppercase tracking-wide flex items-center gap-1.5"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87" />
            <path d="M16 3.13a4 4 0 010 7.75" />
          </svg>
          Amis
        </h3>
        <span
          v-if="requests.length > 0"
          class="flex items-center justify-center w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] font-black"
          >{{ requests.length }}</span
        >
      </div>
      <svg
        class="w-4 h-4 text-stone-400 transition-transform"
        :class="open ? 'rotate-180' : ''"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <div v-if="open" class="px-4 pb-4 flex flex-col gap-3">
      <!-- Ajouter un ami -->
      <div>
        <p class="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">
          Ajouter par tag
        </p>
        <div class="flex gap-2">
          <input
            v-model="tagInput"
            type="text"
            placeholder="ChameauEnrage5812"
            class="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-300 font-mono"
            @keydown.enter="sendRequest"
          />
          <button
            :disabled="sendLoading || !tagInput.trim()"
            class="px-3 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold disabled:opacity-40 hover:bg-orange-600 transition-colors"
            @click="sendRequest"
          >
            {{ sendLoading ? '…' : '+' }}
          </button>
        </div>
        <p v-if="sendError" class="text-xs text-red-500 mt-1 font-semibold">{{ sendError }}</p>
        <p v-if="sendSuccess" class="text-xs text-green-500 mt-1 font-semibold">
          Demande envoyée !
        </p>
      </div>

      <!-- Demandes reçues -->
      <div v-if="requests.length > 0">
        <p class="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">
          Demandes reçues
        </p>
        <div class="flex flex-col gap-1.5">
          <div
            v-for="req in requests"
            :key="req.friendshipId"
            class="flex items-center gap-2.5 bg-orange-50 border border-orange-100 rounded-xl px-3 py-2"
          >
            <div
              class="w-8 h-8 rounded-xl bg-orange-100 shrink-0 flex items-center justify-center text-orange-600 font-black text-xs"
            >
              {{ (req.animalTag ?? req.name).slice(0, 2).toUpperCase() }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-bold text-stone-800 truncate">{{ req.name }}</p>
              <p class="text-[10px] text-stone-400 font-mono">{{ req.animalTag }}</p>
            </div>
            <div class="flex gap-1 shrink-0">
              <button
                class="px-2 py-1 rounded-lg bg-emerald-500 text-white text-[10px] font-bold hover:bg-emerald-600 transition-colors"
                @click="acceptRequest(req.friendshipId)"
              >
                <svg
                  class="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </button>
              <button
                class="px-2 py-1 rounded-lg bg-stone-200 text-stone-500 text-[10px] font-bold hover:bg-stone-300 transition-colors"
                @click="rejectRequest(req.friendshipId)"
              >
                <svg
                  class="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Liste d'amis -->
      <div v-if="loading" class="flex justify-center py-3">
        <div
          class="w-5 h-5 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"
        />
      </div>
      <div v-else-if="friends.length > 0">
        <p class="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">
          {{ friends.length }} ami{{ friends.length > 1 ? 's' : '' }}
        </p>
        <div class="flex flex-col gap-1.5">
          <div
            v-for="friend in friends"
            :key="friend.friendshipId"
            class="flex items-center gap-2.5"
          >
            <NuxtLink
              v-if="friend.animalTag"
              :to="`/u/${friend.animalTag}`"
              class="flex items-center gap-2.5 flex-1 min-w-0 p-2 rounded-xl hover:bg-stone-50 transition-colors"
            >
              <div
                class="w-8 h-8 rounded-xl bg-stone-100 shrink-0 flex items-center justify-center text-stone-600 font-black text-xs overflow-hidden"
              >
                <img
                  v-if="friend.image"
                  :src="friend.image"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-cover"
                />
                <span v-else>{{
                  (friend.animalTag ?? friend.name).slice(0, 2).toUpperCase()
                }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-bold text-stone-800 truncate">{{ friend.name }}</p>
                <p class="text-[10px] text-stone-400 font-mono truncate">{{ friend.animalTag }}</p>
              </div>
            </NuxtLink>
            <div v-else class="flex items-center gap-2.5 flex-1 min-w-0 p-2">
              <div
                class="w-8 h-8 rounded-xl bg-stone-100 shrink-0 flex items-center justify-center text-stone-600 font-black text-xs"
              >
                {{ friend.name.slice(0, 2).toUpperCase() }}
              </div>
              <p class="text-xs font-bold text-stone-800 truncate flex-1">{{ friend.name }}</p>
            </div>
            <button
              class="p-1.5 rounded-lg text-stone-300 hover:text-red-400 hover:bg-red-50 transition-colors shrink-0"
              title="Retirer ami"
              @click="removeFriend(friend.friendshipId)"
            >
              <svg
                class="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div v-else-if="!loading" class="text-center py-3 text-stone-400 text-xs font-semibold">
        Aucun ami pour l'instant.<br />Ajoute quelqu'un par son tag !
      </div>
    </div>
  </div>
</template>
