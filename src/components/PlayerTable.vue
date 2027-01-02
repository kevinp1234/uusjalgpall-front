<script setup lang="ts">
import type { Player } from '../types/Player'

defineProps<{
  players: Player[]
}>()

const emit = defineEmits<{
  (e: 'profile-click', player: Player): void
  (e: 'history-click', player: Player): void
  (e: 'edit-click', player: Player): void
  (e: 'delete-click', player: Player): void
}>()
</script>

<template>
  <div class="table-wrapper">
    <table v-if="players.length > 0">
      <thead>
      <tr>
        <th>#</th>
        <th>Mängija</th>
        <th>Riik</th>
        <th>Klubi</th>
        <th>Vanus</th>
        <th>Pikkus</th>
        <th>Pos</th>
        <th>Jalg</th>
        <th>Tegevus</th>
      </tr>
      </thead>
      <tbody>
      <tr
          v-for="(player, index) in players"
          :key="player.id"
          @click="emit('profile-click', player)"
          style="cursor: pointer;"
      >
        <td>{{ index + 1 }}</td>
        <td>
          <strong class="player-name-link">
            {{ player.name }}
          </strong>
        </td>
        <td>{{ player.nationality }}</td>
        <td>{{ player.club }}</td>
        <td>{{ player.age }}</td>
        <td>{{ player.height }} cm</td>
        <td>{{ player.position }}</td>
        <td>{{ player.preferredFoot }}</td>
        <td class="actions-cell" @click.stop>
          <button @click="emit('history-click', player)" class="btn-history">Statistika</button>
          <button @click="emit('edit-click', player)" class="btn-edit">Muuda</button>
          <button @click="emit('delete-click', player)" class="btn-delete">Kustuta</button>
        </td>
      </tr>
      </tbody>
    </table>
    <p v-else class="no-results">Otsingule vastavaid mängijaid ei leitud.</p>
  </div>
</template>
