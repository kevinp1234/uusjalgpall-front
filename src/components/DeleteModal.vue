<script setup lang="ts">
import type { Player } from '../types/Player'

defineProps<{
  player: Player | null
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'confirm'): void
}>()
</script>

<template>
  <div v-if="player" class="modal-overlay" @click.self="emit('cancel')">
    <div class="modal-box">
      <h3>Kinnita kustutamine</h3>
      <p>Kas olete kindel et soovite kustutada seda mängijat?</p>
      <p class="player-highlight"><strong>{{ player.name }}</strong> ({{ player.club }})</p>
      <div class="modal-actions">
        <button @click="emit('confirm')" class="btn-delete">Jah</button>
        <button @click="emit('cancel')" class="btn-cancel">Ei</button>
      </div>
    </div>
  </div>
</template>
