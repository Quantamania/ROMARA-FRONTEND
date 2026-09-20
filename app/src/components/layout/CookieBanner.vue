<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getConsent, setConsent, loadAnalytics } from '@/features/consent/analytics'

const visible = ref(false)

onMounted(() => {
  const consent = getConsent()
  if (consent === 'accepted') {
    loadAnalytics()
    return
  }
  if (consent === 'declined') return
  visible.value = true
})

function accept() {
  setConsent('accepted')
  loadAnalytics()
  visible.value = false
}

function decline() {
  setConsent('declined')
  visible.value = false
}
</script>

<template>
  <transition name="cookie">
    <div
      v-if="visible"
      class="pointer-events-none fixed inset-x-0 bottom-0 z-[70] p-4 pb-24 lg:pb-6"
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
    >
      <div class="pointer-events-auto mx-auto max-w-md rounded-2xl border border-romara-green/10 bg-white/95 p-4 shadow-elevated backdrop-blur-md sm:p-5">
        <p class="text-[13px] leading-relaxed text-romara-ink-soft">
          We use cookies to improve your experience.
          <a
            href="/privacy"
            class="font-semibold text-romara-green underline underline-offset-2 transition-colors hover:text-romara-amber"
          >Privacy Policy</a>
        </p>
        <div class="mt-3.5 flex items-center gap-2.5">
          <button
            type="button"
            class="flex-1 rounded-full bg-romara-amber px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-all duration-300 ease-out-expo hover:shadow-glow-amber sm:flex-none sm:px-6"
            @click="accept"
          >
            Accept
          </button>
          <button
            type="button"
            class="flex-1 rounded-full border border-romara-green/15 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-romara-green transition-colors duration-300 hover:border-romara-green/35 hover:bg-romara-bone sm:flex-none sm:px-6"
            @click="decline"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.cookie-enter-active,
.cookie-leave-active {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease;
}
.cookie-enter-from,
.cookie-leave-to {
  transform: translateY(1rem);
  opacity: 0;
}
</style>
