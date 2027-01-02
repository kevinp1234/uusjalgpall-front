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
import PlayerProfileModal from './components/PlayerProfileModal.vue'

const players = ref<Player[]>([])
const isAddModalOpen = ref(false)
const playerToDelete = ref<Player | null>(null)
const playerToEdit = ref<Player | null>(null)
const historyPlayerId = ref<number | null>(null)
const profilePlayerId = ref<number | null>(null)

const searchQuery = ref('')
const selectedPosition = ref('')

const API_URL = 'http://localhost:8080/api/players'

const historyPlayer = computed(() =>
    players.value.find((p) => p.id === historyPlayerId.value) || null
)

const profilePlayer = computed(() =>
    players.value.find((p) => p.id === profilePlayerId.value) || null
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

async function addPlayer(newPlayer: Player, photoFile?: File | null) {
  // 1. Salvesta mängija põhiandmed
  const response = await fetch('http://localhost:8080/api/players', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newPlayer)
  })
  if (!response.ok) return

  const createdPlayer: Player = await response.json()

  // 2. Kui valiti ka pilt, lae see kohe uue ID alla üles
  if (photoFile && createdPlayer.id) {
    const formData = new FormData()
    formData.append('file', photoFile)

    await fetch(`http://localhost:8080/api/players/${createdPlayer.id}/photo`, {
      method: 'POST',
      body: formData
    })
  }

  // 3. Uuenda mängijate nimekiri (alles PÄRAST pildi üleslaadimist!)
  await fetchPlayers() // <-- asenda oma tabeli värskendamise funktsiooniga
}


async function saveEditedPlayer(updatedPlayer: Player) {
  if (!updatedPlayer.id) return

  // Send only the editable fields to the backend
  const payload = {
    name: updatedPlayer.name,
    nationality: updatedPlayer.nationality,
    club: updatedPlayer.club,
    birthdate: updatedPlayer.birthdate,
    height: updatedPlayer.height,
    position: updatedPlayer.position,
    preferredFoot: updatedPlayer.preferredFoot
  }

  const response = await fetch(`${API_URL}/${updatedPlayer.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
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
        @profile-click="profilePlayerId = $event.id ?? null"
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

    <PlayerProfileModal
        :player="profilePlayer"
        @close="profilePlayerId = null"
        @edit-click="playerToEdit = $event"
        @history-click="historyPlayerId = $event.id ?? null"
    />
  </div>
</template>
