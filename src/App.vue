<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import './assets/players.css'
import type { Player, PlayerRecord } from './types/Player'
import PlayerForm from './components/PlayerForm.vue'
import PlayerSearch from './components/PlayerSearch.vue'
import PlayerTable from './components/PlayerTable.vue'
import DeleteModal from './components/DeleteModal.vue'
import EditModal from './components/EditPlayerModal.vue'
import PlayerHistoryModal from './components/PlayerHistoryModal.vue'

const players = ref<Player[]>([])
const isAddModalOpen = ref(false)
const playerToDelete = ref<Player | null>(null)
const playerToEdit = ref<Player | null>(null)
const historyPlayerId = ref<number | null>(null)

const searchQuery = ref('')
const selectedPosition = ref('')

const API_URL = 'http://localhost:8080/api/players'

const historyPlayer = computed(() =>
    players.value.find((p) => p.id === historyPlayerId.value) || null
)

const positions = computed(() => {
  const unique = new Set(players.value.map((p) => p.position.trim().toUpperCase()))
  return Array.from(unique).sort()
})

const filteredPlayers = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return players.value
      .filter((player) => {
        const matchesPosition =
            !selectedPosition.value ||
            player.position.trim().toUpperCase() === selectedPosition.value

        const matchesQuery =
            !query ||
            player.name.toLowerCase().includes(query) ||
            player.club.toLowerCase().includes(query) ||
            player.nationality.toLowerCase().includes(query)

        return matchesPosition && matchesQuery
      })
      .sort((a, b) => {
        const lastNameA = a.name.trim().split(' ').pop()?.toLowerCase() || ''
        const lastNameB = b.name.trim().split(' ').pop()?.toLowerCase() || ''
        return lastNameA.localeCompare(lastNameB, 'et')
      })
})

function resetFilters() {
  searchQuery.value = ''
  selectedPosition.value = ''
}

async function loadPlayers() {
  const response = await fetch(API_URL)
  players.value = await response.json()
}

async function addPlayer(newPlayer: Player) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newPlayer)
  })
  if (response.ok) await loadPlayers()
}

async function saveEditedPlayer(updatedPlayer: Player) {
  if (!updatedPlayer.id) return
  const response = await fetch(`${API_URL}/${updatedPlayer.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedPlayer)
  })
  if (response.ok) await loadPlayers()
  playerToEdit.value = null
}

async function confirmDelete() {
  if (!playerToDelete.value?.id) return
  const response = await fetch(`${API_URL}/${playerToDelete.value.id}`, {
    method: 'DELETE'
  })
  if (response.ok) await loadPlayers()
  playerToDelete.value = null
}

async function addRecord(playerId: number, record: PlayerRecord) {
  const response = await fetch(`${API_URL}/${playerId}/records`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record)
  })
  if (response.ok) await loadPlayers()
}

async function deleteRecord(recordId: number) {
  const response = await fetch(`${API_URL}/records/${recordId}`, {
    method: 'DELETE'
  })
  if (response.ok) await loadPlayers()
}

onMounted(loadPlayers)
</script>

<template>
  <div class="container">
    <div class="top-header">
      <h1>Player Database</h1>
      <button @click="isAddModalOpen = true" class="btn-add">+ Lisa uus mängija</button>
    </div>

    <PlayerSearch
        v-model:search-query="searchQuery"
        v-model:selected-position="selectedPosition"
        :positions="positions"
        @reset="resetFilters"
    />

    <PlayerTable
        :players="filteredPlayers"
        @history-click="historyPlayerId = $event.id ?? null"
        @edit-click="playerToEdit = $event"
        @delete-click="playerToDelete = $event"
    />

    <PlayerForm
        :is-open="isAddModalOpen"
        @close="isAddModalOpen = false"
        @add-player="addPlayer"
    />

    <PlayerHistoryModal
        :player="historyPlayer"
        @close="historyPlayerId = null"
        @add-record="addRecord"
        @delete-record="deleteRecord"
    />

    <EditModal
        :player="playerToEdit"
        @cancel="playerToEdit = null"
        @save="saveEditedPlayer"
    />

    <DeleteModal
        :player="playerToDelete"
        @cancel="playerToDelete = null"
        @confirm="confirmDelete"
    />
  </div>
</template>
