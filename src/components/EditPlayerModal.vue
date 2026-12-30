<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Player } from '../types/Player'

const props = defineProps<{
  player: Player | null
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save', updatedPlayer: Player): void
}>()

const form = ref<Player | null>(null)

// Kopeerime valitud mängija andmed vormi, kui aken avaneb
watch(
    () => props.player,
    (newVal) => {
      form.value = newVal ? { ...newVal } : null
    },
    { immediate: true }
)

function handleSubmit() {
  if (form.value) {
    emit('save', { ...form.value })
  }
}
</script>

<template>
  <div v-if="form" class="modal-overlay" @click.self="emit('cancel')">
    <div class="modal-box edit-modal">
      <h3>Muuda mängija andmeid</h3>
      <form @submit.prevent="handleSubmit">
        <div class="grid">
          <label>Name *<input v-model="form.name" required /></label>
          <label>Nationality *<input v-model="form.nationality" required /></label>
          <label>Club *<input v-model="form.club" required /></label>
          <label>Birthdate *<input v-model="form.birthdate" type="date" required /></label>
          <label>Height (cm) *<input v-model.number="form.height" type="number" required /></label>
          <label>Position *<input v-model="form.position" required /></label>

          <label>Preferred foot
            <select v-model="form.preferredFoot">
              <option value="Right">Right foot</option>
              <option value="Left">Left foot</option>
              <option value="Both">Both</option>
            </select>
          </label>

          <label>Speed 0-10m (s)<input v-model.number="form.speed10m" type="number" step="0.01" /></label>
          <label>Speed 0-30m (s)<input v-model.number="form.speed30m" type="number" step="0.01" /></label>
          <label>MAS test<input v-model.number="form.masTest" type="number" step="0.01" /></label>
          <label>Goals<input v-model.number="form.goals" type="number" /></label>
          <label>Assists<input v-model.number="form.assists" type="number" /></label>
        </div>

        <div class="modal-actions">
          <button type="button" @click="emit('cancel')" class="btn-cancel">Tühista</button>
          <button type="submit" class="btn-add">Salvesta muudatused</button>
        </div>
      </form>
    </div>
  </div>
</template>
