<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import '../assets/playerprofile.css'
import type { Player } from '../types/Player'

const props = defineProps<{
  player: Player | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'edit-click', player: Player): void
  (e: 'history-click', player: Player): void
}>()

const imageError = ref(false)

watch(
    () => props.player?.imageUrl,
    () => {
      imageError.value = false
    }
)

const playerInitials = computed(() => {
  if (!props.player?.name) return '?'
  return props.player.name
      .trim()
      .split(/\s+/)
      .map(part => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()
})

// Format the database timestamp into a readable date string (date only)
const lastUpdatedFormatted = computed(() => {
  if (!props.player?.updatedAt) return null
  const datePart = props.player.updatedAt.split('T')[0]
  if (!datePart) return null
  const [year, month, day] = datePart.split('-')
  return `${day}.${month}.${year}`
})

const careerStats = computed(() => {
  const records = props.player?.records || []
  if (records.length === 0) return null

  const totalGoals = records.reduce((sum, r) => sum + (r.goals || 0), 0)
  const totalAssists = records.reduce((sum, r) => sum + (r.assists || 0), 0)
  const totalMinutes = records.reduce((sum, r) => sum + (r.minutesPlayed || 0), 0)

  const speeds10m = records.map(r => r.speed10m).filter((v): v is number => v != null)
  const speeds30m = records.map(r => r.speed30m).filter((v): v is number => v != null)
  const masTests = records.map(r => r.masTest).filter((v): v is number => v != null)

  return {
    totalGoals,
    totalAssists,
    totalPoints: totalGoals + totalAssists,
    totalMinutes,
    best10m: speeds10m.length ? Math.min(...speeds10m) : '-',
    best30m: speeds30m.length ? Math.min(...speeds30m) : '-',
    bestMas: masTests.length ? Math.max(...masTests) : '-'
  }
})

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.player) emit('close')
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div v-if="player" class="profile-backdrop" @click.self="emit('close')">
    <div class="profile-card">
      <div class="profile-header">
        <div style="display: flex; align-items: center; gap: 16px;">
          <div class="profile-avatar">
            <img
                v-if="player.imageUrl && !imageError"
                :src="player.imageUrl"
                :alt="player.name"
                @error="imageError = true"
            />
            <span v-else>{{ playerInitials }}</span>
          </div>

          <div>
            <div class="profile-name-row">
              <h2 class="profile-title">{{ player.name }}</h2>
              <span v-if="lastUpdatedFormatted" class="profile-updated-badge">
                Muudetud: {{ lastUpdatedFormatted }}
              </span>
            </div>
            <p class="profile-subtitle">{{ player.club }} • {{ player.nationality }}</p>
          </div>
        </div>

        <div class="actions-cell">
          <button @click="emit('history-click', player)" class="btn-history">Statistika</button>
          <button @click="emit('edit-click', player)" class="btn-edit">Muuda</button>
          <button @click="emit('close')" class="btn-profile-close">✕</button>
        </div>
      </div>

    <!-- Isikuandmed -->
    <div class="profile-grid">
      <div><small>Vanus / Sünniaeg</small><br><strong>{{ player.age }} a</strong> ({{ player.birthdate }})</div>
      <div><small>Pikkus</small><br><strong>{{ player.height }} cm</strong></div>
      <div><small>Positsioon</small><br><strong>{{ player.position }}</strong></div>
      <div><small>Eelistatud jalg</small><br><strong>{{ player.preferredFoot }}</strong></div>
    </div>

    <!-- Koondstatistika -->
    <div v-if="careerStats" class="profile-section">
      <h3 class="profile-section-title">Koondstatistika & Isiklikud rekordid</h3>
      <div class="profile-grid">
        <div><small>Väravad + Söödud</small><br><strong>{{ careerStats.totalGoals }} + {{ careerStats.totalAssists }} ({{ careerStats.totalPoints }} p)</strong></div>
        <div><small>Mänguminutid</small><br><strong>{{ careerStats.totalMinutes }} min</strong></div>
        <div><small>Parim 0–10m / 0–30m</small><br><strong>{{ careerStats.best10m }}s / {{ careerStats.best30m }}s</strong></div>
        <div><small>Parim MAS test</small><br><strong>{{ careerStats.bestMas }}</strong></div>
      </div>
    </div>

    <!-- Testide ajalugu -->
    <h3 class="profile-section-title">Testide ja mängude ajalugu ({{ player.records?.length || 0 }})</h3>
    <div class="table-wrapper profile-table-scroll" v-if="player.records && player.records.length > 0">
      <table>
        <thead>
        <tr>
          <th>Kuupäev</th>
          <th>Min</th>
          <th>Väravad</th>
          <th>Söödud</th>
          <th>Punktid</th>
          <th>0–10m</th>
          <th>0–30m</th>
          <th>MAS</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="rec in player.records" :key="rec.id">
          <td>{{ rec.recordDate }}</td>
          <td>{{ rec.minutesPlayed }}</td>
          <td>{{ rec.goals }}</td>
          <td>{{ rec.assists }}</td>
          <td><strong>{{ rec.totalPoints }}</strong></td>
          <td>{{ rec.speed10m ?? '-' }}</td>
          <td>{{ rec.speed30m ?? '-' }}</td>
          <td>{{ rec.masTest ?? '-' }}</td>
        </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="profile-empty">Sellel mängijal pole veel üegi testi ega mängu lisatud.</p>
  </div>
  </div>
</template>
