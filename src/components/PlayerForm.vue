<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { Player } from '../types/Player'
import { COUNTRIES } from '../data/countries'
import PositionMultiSelect from './PositionMultiSelect.vue'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'add-player', player: Player, photoFile?: File | null): void
}>()

const formRef = ref<HTMLFormElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const positionError = ref(false)
const selectedFile = ref<File | null>(null)
const previewUrl = ref<string | null>(null)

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

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0] || null
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)

  selectedFile.value = file
  previewUrl.value = file ? URL.createObjectURL(file) : null
}

function clearPhoto() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  selectedFile.value = null
  previewUrl.value = null
  if (fileInputRef.value) fileInputRef.value.value = ''
}

function handleSubmit() {
  if (!form.value.position.trim()) {
    positionError.value = true
    return
  }
  positionError.value = false
  emit('add-player', { ...form.value }, selectedFile.value)
  resetAndClose()
}

function resetAndClose() {
  positionError.value = false
  form.value = emptyPlayer()
  clearPhoto()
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
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="resetAndClose">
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

          <div>
            <span>Position *</span>
            <PositionMultiSelect
                v-model="form.position"
                placeholder="Vali positsioon(id)"
                @update:model-value="positionError = false"
            />
            <small v-if="positionError" style="color: #ff6b6b;">Vali vähemalt üks positsioon</small>
          </div>

          <label>Preferred foot
            <select v-model="form.preferredFoot">
              <option value="Right">Right foot</option>
              <option value="Left">Left foot</option>
              <option value="Both">Both</option>
            </select>
          </label>

          <label>Profiilipilt (JPEG / PNG)
            <input
                ref="fileInputRef"
                type="file"
                accept="image/jpeg, image/png, image/webp"
                @change="handleFileSelect"
            />
            <div v-if="previewUrl" class="photo-preview-row">
              <img :src="previewUrl" alt="Eelvaade" class="photo-preview-img" />
              <button type="button" @click="clearPhoto" class="btn-remove-photo">
                Eemalda pilt
              </button>
            </div>
          </label>
        </div>

        <div class="modal-actions">
          <button type="submit" class="btn-add">Lisa mängija</button>
          <button type="button" @click="resetAndClose" class="btn-cancel">Tühista</button>
        </div>
      </form>
    </div>
  </div>
</template>
