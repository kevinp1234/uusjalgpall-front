<script setup lang="ts">
defineProps<{
  searchQuery: string
  selectedPosition: string
  positions: string[]
}>()

const emit = defineEmits<{
  (e: 'update:searchQuery', value: string): void
  (e: 'update:selectedPosition', value: string): void
  (e: 'reset'): void
}>()
</script>

<template>
  <div class="search-bar">
    <input
        :value="searchQuery"
        @input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
        type="text"
        placeholder="Otsi nime, klubi või rahvuse järgi..."
        class="search-input"
    />

    <select
        :value="selectedPosition"
        @change="emit('update:selectedPosition', ($event.target as HTMLSelectElement).value)"
        class="position-select"
    >
      <option value="">Kõik positsioonid</option>
      <option v-for="pos in positions" :key="pos" :value="pos">
        {{ pos }}
      </option>
    </select>

    <button
        v-if="searchQuery || selectedPosition"
        @click="emit('reset')"
        class="btn-cancel"
    >
      Tühjenda filtrid
    </button>
  </div>
</template>
