<script setup lang="ts">
import { ref, computed } from 'vue'
import '../assets/positionmultiselect.css'
import { POSITIONS } from '../data/positions'

const props = defineProps<{
  modelValue: string // nt "CB, DMC, DR"
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const isOpen = ref(false)

// Teisendame komadega teksti massiiviks, et linnukesed paika panna
const selectedList = computed(() =>
    props.modelValue
        ? props.modelValue.split(',').map((p) => p.trim()).filter(Boolean)
        : []
)

function togglePosition(pos: string) {
  const current = [...selectedList.value]
  const index = current.indexOf(pos)

  if (index === -1) {
    current.push(pos)
  } else {
    current.splice(index, 1)
  }

  emit('update:modelValue', current.join(', '))
}
</script>

<template>
  <div class="pos-dropdown">
    <button type="button" class="pos-trigger" @click="isOpen = !isOpen">
      <span>{{ modelValue || placeholder || 'Vali positsioon(id)...' }}</span>
      <span>{{ isOpen ? '▲' : '▼' }}</span>
    </button>

    <div v-if="isOpen" class="pos-menu">
      <label v-for="pos in POSITIONS" :key="pos" class="pos-option">
        <input
            type="checkbox"
            :checked="selectedList.includes(pos)"
            @change="togglePosition(pos)"
        />
        <span>{{ pos }}</span>
      </label>
    </div>
  </div>
</template>
