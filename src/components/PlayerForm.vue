<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { Player } from '../types/Player'
import { COUNTRIES } from '../data/countries'


const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'add-player', player: Player): void
}>()

const formRef = ref<HTMLFormElement | null>(null)

const emptyPlayer = (): Player => ({
  name: '',
  nationality: '',
  club: '',
  birthdate: '',
  height: null,
  position: '',
  preferredFoot: 'Right'
})

const form = ref<Player>(emptyPlayer())

function handleSubmit() {
  emit('add-player', { ...form.value })
  form.value = emptyPlayer()
  emit('close')
}

function handleClose() {
  form.value = emptyPlayer()
  emit('close')
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    if (props.isOpen && formRef.value) {
      e.preventDefault()
      formRef.value.requestSubmit()
    }
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="handleClose">
    <div class="modal-box edit-modal">
      <h3>Lisa uus mängija</h3>
      <form ref="formRef" @submit.prevent="handleSubmit">
        <div class="grid">
          <label>Name *<input v-model="form.name" placeholder="Ees- ja perekonnanimi" required /></label>
          <label>Nationality *
            <input v-model="form.nationality" list="countries-list" placeholder="Vali või kirjuta riik" required />
            <datalist id="countries-list">
              <option v-for="country in COUNTRIES" :key="country" :value="country" />
            </datalist>
          </label>
          <label>Club *<input v-model="form.club" placeholder="Klubi nimi" required /></label>
          <label>Birthdate *<input v-model="form.birthdate" type="date" required /></label>
          <label>Height (cm) *<input v-model.number="form.height" type="number" placeholder="nt 185" required /></label>
          <label>Position *<input v-model="form.position" placeholder="nt ST, CM, CB, GK" required /></label>

          <label>Preferred foot
            <select v-model="form.preferredFoot">
              <option value="Right">Right foot</option>
              <option value="Left">Left foot</option>
              <option value="Both">Both</option>
            </select>
          </label>
        </div>

        <div class="modal-actions">
          <button type="submit" class="btn-add">Lisa mängija</button>
          <button type="button" @click="handleClose" class="btn-cancel">Tühista</button>
        </div>
      </form>
    </div>
  </div>
</template>
