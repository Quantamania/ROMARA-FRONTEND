<script setup lang="ts">
import { computed, useSlots } from 'vue'

defineProps<{ open: boolean; title?: string; wide?: boolean }>()
defineEmits<{ close: [] }>()

// When a caller supplies a custom header or footer, the body is handed over
// un-padded so that caller controls its own layout (e.g. a dark hero header or
// an edge-to-edge message thread). Plain callers keep the original padded body.
const slots = useSlots()
const padded = computed(() => !slots.header && !slots.footer)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-40 bg-romara-green-dark/45 backdrop-blur-[2px]" @click="$emit('close')" />
    </Transition>
    <Transition name="slide">
      <aside
        v-if="open"
        class="fixed z-50 flex flex-col bg-romara-sand shadow-elevated
               inset-x-0 bottom-0 rounded-t-2.5xl max-h-[92vh]
               sm:inset-y-0 sm:right-0 sm:left-auto sm:rounded-none sm:max-h-none
               border-l border-romara-ink/10"
        :class="wide ? 'sm:w-[1120px] sm:max-w-[96vw]' : 'sm:w-[520px]'"
      >
        <!-- Header: custom hero or default title bar -->
        <slot name="header">
          <div class="flex items-center justify-between border-b border-romara-ink/10 px-6 py-4">
            <h2 class="font-heading text-xl text-romara-ink">{{ title }}</h2>
            <button
              aria-label="Close panel"
              class="flex h-8 w-8 items-center justify-center rounded-full text-xl leading-none text-romara-ink/60 transition-colors hover:bg-romara-ink/5 hover:text-romara-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-romara-amber"
              @click="$emit('close')"
            >
              &times;
            </button>
          </div>
        </slot>

        <!-- Body (scrolls) -->
        <div class="min-h-0 flex-1 overflow-y-auto">
          <div v-if="padded" class="p-6"><slot /></div>
          <slot v-else />
        </div>

        <!-- Footer (optional, pinned to the bottom) -->
        <slot name="footer" />
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-enter-active, .slide-leave-active { transition: transform 0.25s ease; }
.slide-enter-from, .slide-leave-to { transform: translateY(100%); }
@media (min-width: 640px) {
  .slide-enter-from, .slide-leave-to { transform: translateX(100%); }
}
</style>
