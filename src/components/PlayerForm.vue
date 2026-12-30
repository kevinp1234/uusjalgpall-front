<script setup lang="ts">
import { ref } from 'vue'
import type { Player } from '../types/Player'

const emit = defineEmits<{
  (e: 'add-player', player: Player): void
}>()

const emptyPlayer = (): Player => ({
  name: '',
  nationality: '',
  club: '',
  birthdate: '',
  height: null,
  position: '',
  preferredFoot: 'Right',
  speed10m: null,
  speed30m: null,
  masTest: null,
  goals: 0,
  assists: 0
})

const form = ref<Player>(emptyPlayer())

function handleSubmit() {
  emit('add-player', { ...form.value })
  form.value = emptyPlayer()
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="player-form">
    <h3>Lisa uus mängija</h3>
    <div class="grid">
      <input v-model="form.name" placeholder="Name *" required />
      <input v-model="form.nationality" placeholder="Nationality *" required />
      <input v-model="form.club" placeholder="Club *" required />
      <input v-model="form.birthdate" type="date" required />
      <input v-model.number="form.height" type="number" placeholder="Height (cm) *" required />
      <input v-model="form.position" placeholder="Position (e.g. ST, CB) *" required />

      <select v-model="form.preferredFoot">
        <option value="Right">Right foot</option>
        <option value="Left">Left foot</option>
        <option value="Both">Both</option>
      </select>

      <input v-model.number="form.speed10m" type="number" step="0.01" placeholder="Speed 0-10m (s)" />
      <input v-model.number="form.speed30m" type="number" step="0.01" placeholder="Speed 0-30m (s)" />
      <input v-model.number="form.masTest" type="number" step="0.01" placeholder="MAS test" />
      <input v-model.number="form.goals" type="number" placeholder="Goals" />
      <input v-model.number="form.assists" type="number" placeholder="Assists" />
    </div>
    <button type="submit" class="btn-add">Lisa mängija</button>
  </form>
</template>
