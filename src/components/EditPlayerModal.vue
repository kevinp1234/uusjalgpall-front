<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import type { Player } from '../types/Player'
import { COUNTRIES } from '../data/countries'

const props = defineProps<{
  player: Player | null
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save', updatedPlayer: Player): void
}>()

const form = ref<Player | null>(null)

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

function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    if (form.value) {
      e.preventDefault()
      handleSubmit()
    }
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div v-if="form" class="modal-overlay" @click.self="emit('cancel')">
    <div class="modal-box edit-modal">
      <h3>Muuda mängija põhiandmeid</h3>
      <form @submit.prevent="handleSubmit">
        <div class="grid">
          <label>Name *<input v-model="form.name" required /></label>
          <label>Nationality *
            <input v-model="form.nationality" list="edit-countries-list" placeholder="Vali või kirjuta riik" required />
            <datalist id="edit-countries-list">
              <option v-for="country in COUNTRIES" :key="country" :value="country" />
            </datalist>
          </label>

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
        </div>
        <div class="modal-actions">
          <button type="submit" class="btn-add">Salvesta muudatused</button>
          <button type="button" @click="emit('cancel')" class="btn-delete">Tühista</button>
        </div>
      </form>
    </div>
  </div>
</template>
