<script setup lang="ts">
import { ref } from 'vue'

// Deleting is irreversible, so this asks TWICE: the first click arms it,
// the second ("Delete permanently") actually fires the confirm event.
withDefaults(defineProps<{ label?: string; busy?: boolean; variant?: 'button' | 'link' }>(), {
  label: 'Delete',
  busy: false,
  variant: 'button',
})
const emit = defineEmits<{ confirm: [] }>()

// 0 = idle, 1 = first confirmation, 2 = final confirmation
const step = ref(0)

function reset() {
  step.value = 0
}
function next() {
  if (step.value < 2) {
    step.value += 1
  } else {
    emit('confirm')
    step.value = 0
  }
}
</script>

<template>
  <div class="w-full">
    <!-- Link variant: plain red text, for inline table/card rows. -->
    <button
      v-if="step === 0 && variant === 'link'"
      type="button"
      class="text-sm font-medium text-red-600 transition-colors hover:text-red-700 hover:underline"
      @click="step = 1"
    >
      {{ label }}
    </button>

    <button
      v-else-if="step === 0"
      type="button"
      class="w-full rounded-card border border-red-200 bg-red-50 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
      @click="step = 1"
    >
      {{ label }}
    </button>

    <div v-else class="space-y-1.5">
      <p class="text-xs font-medium text-red-700">
        {{ step === 1 ? 'Are you sure you want to delete this?' : 'This is permanent and cannot be undone.' }}
      </p>
      <div class="flex items-center gap-2">
        <button type="button" class="admin-btn-ghost flex-1" :disabled="busy" @click="reset">Cancel</button>
        <button
          type="button"
          class="flex-1 rounded-card bg-red-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          :disabled="busy"
          @click="next"
        >
          {{ busy ? 'Deleting…' : step === 1 ? 'Yes, delete' : 'Delete permanently' }}
        </button>
      </div>
    </div>
  </div>
</template>
