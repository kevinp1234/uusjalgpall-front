<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { Player, PlayerRecord } from '../types/Player'


const props = defineProps<{
  player: Player | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'add-record', playerId: number, record: PlayerRecord): void
  (e: 'delete-record', recordId: number): void
}>()

const today = () => new Date().toISOString().split('T')[0]

const newRecord = ref<PlayerRecord>({
  recordDate: today(),
  speed10m: null,
  speed30m: null,
  masTest: null,
  minutesPlayed: 0,
  goals: 0,
  assists: 0
})

function handleAdd() {
  if (!props.player?.id) return
  emit('add-record', props.player.id, { ...newRecord.value })
  newRecord.value = {
    recordDate: today(),
    speed10m: null,
    speed30m: null,
    masTest: null,
    minutesPlayed: 0,
    goals: 0,
    assists: 0
  }
  function handleKeydown(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      if (props.player) {
        e.preventDefault()
        handleAdd()
      }
    }
  }

  onMounted(() => window.addEventListener('keydown', handleKeydown))
  onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

}
</script>

<template>
  <div v-if="player" class="modal-overlay" @click.self="emit('close')">
    <div class="modal-box history-modal">
      <div class="modal-header">
        <h3>{{ player.name }} – testide ja statistika ajalugu</h3>
        <button @click="emit('close')" class="btn-cancel">Sulge</button>
      </div>

      <!-- Uue kuupäevaga testi lisamine -->
      <form @submit.prevent="handleAdd" class="record-form">
        <h4>Lisa uus test / statistika</h4>
        <div class="grid">
          <label>Kuupäev *<input v-model="newRecord.recordDate" type="date" required /></label>
          <label>0-10m (s)<input v-model.number="newRecord.speed10m" type="number" step="0.01" /></label>
          <label>0-30m (s)<input v-model.number="newRecord.speed30m" type="number" step="0.01" /></label>
          <label>MAS test<input v-model.number="newRecord.masTest" type="number" step="0.01" /></label>
          <label>Minutes<input v-model.number="newRecord.minutesPlayed" type="number" /></label>
          <label>Goals<input v-model.number="newRecord.goals" type="number" /></label>
          <label>Assists<input v-model.number="newRecord.assists" type="number" /></label>
        </div>
        <button type="submit" class="btn-add">Salvesta uus tulemus</button>
      </form>

      <!-- Varasemate kuupäevade tabel -->
      <div class="table-wrapper">
        <table v-if="player.records && player.records.length > 0">
          <thead>
          <tr>
            <th>Kuupäev</th>
            <th>0-10m</th>
            <th>0-30m</th>
            <th>MAS</th>
            <th>Min</th>
            <th>Goals</th>
            <th>Assists</th>
            <th>Points</th>
            <th>Tegevus</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="rec in player.records" :key="rec.id">
            <td><strong>{{ rec.recordDate }}</strong></td>
            <td>{{ rec.speed10m ?? '-' }}</td>
            <td>{{ rec.speed30m ?? '-' }}</td>
            <td>{{ rec.masTest ?? '-' }}</td>
            <td>{{ rec.minutesPlayed ?? 0 }}</td>
            <td>{{ rec.goals }}</td>
            <td>{{ rec.assists }}</td>
            <td><strong>{{ rec.totalPoints }}</strong></td>
            <td>
              <button v-if="rec.id" @click="emit('delete-record', rec.id)" class="btn-delete">Kustuta</button>
            </td>
          </tr>
          </tbody>
        </table>
        <p v-else>Sellel mängijal pole veel ühtegi testi sisestatud.</p>
      </div>
    </div>
  </div>
</template>
