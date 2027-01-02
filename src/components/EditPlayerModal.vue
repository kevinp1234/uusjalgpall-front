<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import type { Player } from '../types/Player'
import { COUNTRIES } from '../data/countries'
import PositionMultiSelect from './PositionMultiSelect.vue'

const props = defineProps<{
  player: Player | null
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save', updatedPlayer: Player): void
}>()

const form = ref<Player | null>(null)
const positionError = ref(false)

// Tänane kuupäev kujul DD.MM.YYYY
const todayFormatted = computed(() => {
  return new Date().toLocaleDateString('et-EE')
})

// Eelmise muutmise kuupäev andmebaasist (kui on olemas)
// Format the database timestamp into a readable date string (date only)
const lastUpdatedFormatted = computed(() => {
  if (!props.player?.updatedAt) return null
  // Extract YYYY-MM-DD part safely regardless of nanosecond precision
  const datePart = props.player.updatedAt.split('T')[0]
  if (!datePart) return null
  const [year, month, day] = datePart.split('-')
  return `${day}.${month}.${year}`
})

watch(
    () => props.player,
    (newVal) => {
      positionError.value = false
      form.value = newVal ? { ...newVal } : null
    },
    { immediate: true }
)

function handleSubmit() {
  if (!form.value) return
  if (!form.value.position.trim()) {
    positionError.value = true
    return
  }
  positionError.value = false
  emit('save', { ...form.value })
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

const isUploading = ref(false)
//pildi lisamine
async function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file || !form.value?.id) return

  isUploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`http://localhost:8080/api/players/${form.value.id}/photo`, {
      method: 'POST',
      body: formData
    })

    if (!response.ok) throw new Error()
    const updated: Player = await response.json()
    form.value.imageUrl = updated.imageUrl
  } catch {
    alert('Pildi üleslaadimine ebaõnnestus!')
  } finally {
    isUploading.value = false
  }
}

async function handleRemovePhoto() {
  if (!form.value?.id) return

  isUploading.value = true
  try {
    const response = await fetch(`http://localhost:8080/api/players/${form.value.id}/photo`, {
      method: 'DELETE'
    })

    if (!response.ok) throw new Error()
    form.value.imageUrl = null
  } catch {
    alert('Pildi eemaldamine ebaõnnestus!')
  } finally {
    isUploading.value = false
  }
}



</script>

<template>
  <div v-if="form" class="modal-overlay" @click.self="emit('cancel')">
    <div class="modal-box edit-modal">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h3 style="margin: 0;">Muuda mängija põhiandmeid</h3>
        <small style="opacity: 0.75;">Muutmise kuupäev: <strong>{{ todayFormatted }}</strong></small>
      </div>

      <p v-if="lastUpdatedFormatted" style="margin: 0 0 14px 0; font-size: 0.85rem; opacity: 0.7;">
        Viimati muudetud: {{ lastUpdatedFormatted }}
      </p>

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
                type="file"
                accept="image/jpeg, image/png, image/webp"
                @change="handleFileUpload"
                :disabled="isUploading"
            />
            <small v-if="isUploading" class="photo-status-text">Töötlen pilti...</small>

            <div v-if="form.imageUrl && !isUploading" class="photo-preview-row">
              <img
                  :src="form.imageUrl"
                  alt="Eelvaade"
                  class="photo-preview-img"
              />
              <button
                  type="button"
                  @click="handleRemovePhoto"
                  class="btn-remove-photo"
              >
                Eemalda pilt
              </button>
            </div>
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
