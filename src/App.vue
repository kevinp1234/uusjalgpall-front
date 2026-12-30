<script setup lang="ts">
import { ref, onMounted } from 'vue'
import './assets/players.css'
import type { Player } from './types/Player'
import PlayerForm from './components/PlayerForm.vue'
import PlayerTable from './components/PlayerTable.vue'
import DeleteModal from './components/DeleteModal.vue'
import EditModal from './components/EditPlayerModal.vue'

const players = ref<Player[]>([])
const playerToDelete = ref<Player | null>(null)
const playerToEdit = ref<Player | null>(null)
const API_URL = 'http://localhost:8080/api/players'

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
  if (response.ok) {
    await loadPlayers()
  }
}

async function saveEditedPlayer(updatedPlayer: Player) {
  if (!updatedPlayer.id) return
  const response = await fetch(`${API_URL}/${updatedPlayer.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedPlayer)
  })
  if (response.ok) {
    await loadPlayers()
  }
  playerToEdit.value = null
}

async function confirmDelete() {
  if (!playerToDelete.value?.id) return
  const response = await fetch(`${API_URL}/${playerToDelete.value.id}`, {
    method: 'DELETE'
  })
  if (response.ok) {
    await loadPlayers()
  }
  playerToDelete.value = null
}

onMounted(loadPlayers)
</script>

<template>
  <div class="container">
    <h1>Mängijate andmebaas</h1>

    <PlayerForm @add-player="addPlayer" />

    <PlayerTable
        :players="players"
        @edit-click="playerToEdit = $event"
        @delete-click="playerToDelete = $event"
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
