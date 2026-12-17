<script setup lang="ts">
import type { DayTripCategory } from '@/features/day-trips/types/dayTrip.types'

interface CategoryOption {
  label: string
  value: DayTripCategory | 'all'
}

interface Props {
  modelValue: DayTripCategory | 'all'
}

defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: DayTripCategory | 'all']
}>()

const categories: CategoryOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Wildlife', value: 'wildlife' },
  { label: 'Nature', value: 'nature' },
  { label: 'Culture', value: 'culture' },
  { label: 'Hiking', value: 'hiking' },
  { label: 'Family', value: 'family' },
  { label: 'Adventure', value: 'adventure' },
  { label: 'City Tours', value: 'city' },
]

function selectCategory(value: DayTripCategory | 'all') {
  emit('update:modelValue', value)
}
</script>

<template>
  <!-- Mobile: a single edge-to-edge scrollable chip row. Desktop: wraps inline. -->
  <div class="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
    <button
      v-for="category in categories"
      :key="category.value"
      type="button"
      class="shrink-0 rounded-md px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition-all duration-300 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-romara-amber/50"
      :class="
        modelValue === category.value
          ? 'bg-romara-green text-white shadow-soft'
          : 'border border-romara-green/15 bg-white text-romara-ink/70 shadow-soft hover:border-romara-green/30 hover:text-romara-green'
      "
      :aria-pressed="modelValue === category.value"
      @click="selectCategory(category.value)"
    >
      {{ category.label }}
    </button>
  </div>
</template>