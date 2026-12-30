<script setup lang="ts">
import { computed } from 'vue'
import type { Player } from '../types/Player'

const props = defineProps<{
  players: Player[]
}>()

const emit = defineEmits<{
  (e: 'edit-click', player: Player): void
  (e: 'delete-click', player: Player): void
}>()

const sortedPlayers = computed(() => {
  return [...props.players].sort((a, b) => {
    const lastNameA = a.name.trim().split(' ').pop()?.toLowerCase() || ''
    const lastNameB = b.name.trim().split(' ').pop()?.toLowerCase() || ''
    return lastNameA.localeCompare(lastNameB, 'et')
  })
})
</script>

<template>
  <div class="table-wrapper">
    <table>
      <thead>
      <tr>
        <th>#</th>
        <th>Name</th>
        <th>Nationality</th>
        <th>Club</th>
        <th>Birthdate</th>
        <th>Height</th>
        <th>Pos</th>
        <th>Foot</th>
        <th>0-10m</th>
        <th>0-30m</th>
        <th>MAS</th>
        <th>Goals</th>
        <th>Assists</th>
        <th>Tegevus</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="(player, index) in sortedPlayers" :key="player.id">
        <td>{{ index + 1 }}</td>
        <td><strong>{{ player.name }}</strong></td>
        <td>{{ player.nationality }}</td>
        <td>{{ player.club }}</td>
        <td>{{ player.birthdate }}</td>
        <td>{{ player.height }} cm</td>
        <td>{{ player.position }}</td>
        <td>{{ player.preferredFoot }}</td>
        <td>{{ player.speed10m }}</td>
        <td>{{ player.speed30m }}</td>
        <td>{{ player.masTest }}</td>
        <td>{{ player.goals }}</td>
        <td>{{ player.assists }}</td>
        <td class="actions-cell">
          <button @click="emit('edit-click', player)" class="btn-edit">Muuda</button>
          <button @click="emit('delete-click', player)" class="btn-delete">Kustuta</button>
        </td>
      </tr>
      </tbody>
    </table>
  </div>
</template>
