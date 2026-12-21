<script setup lang="ts">
import IconCalendarCheck from '@/components/icons/IconCalendarCheck.vue'
import IconArrowRight from '@/components/icons/IconArrowRight.vue'
import IconWhatsapp from '@/components/icons/IconWhatsapp.vue'

// Shown in place of booking / hire / transfer / payment forms while online
// booking is still being built. Keeps a clear path to a human (Contact + WhatsApp).
withDefaults(
  defineProps<{ title?: string; message?: string }>(),
  {
    title: 'Online Booking Coming Soon',
    message:
      "We're putting the final touches on online booking and payment. In the meantime, reach out and our team will arrange everything for you.",
  },
)
</script>

<template>
  <div class="mx-auto max-w-xl rounded-card border border-romara-green/10 bg-white p-8 text-center shadow-card sm:p-12">
    <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-romara-green/[0.06] text-romara-green">
      <IconCalendarCheck class="h-8 w-8" />
    </span>

    <span class="mt-5 inline-flex items-center gap-1.5 rounded-full bg-romara-amber/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-romara-amber">
      Coming Soon
    </span>

    <h2 class="mt-4 font-heading text-2xl font-semibold text-romara-green">{{ title }}</h2>
    <p v-if="message" class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-romara-ink-soft">{{ message }}</p>

    <div class="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
      <a
        href="/contact"
        class="group inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-fade px-4 py-2.5 text-xs sm:px-6 sm:py-3 sm:text-sm font-bold uppercase tracking-[0.14em] text-white shadow-glow-amber transition-transform duration-300 ease-out-expo hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-romara-amber/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:w-auto"
      >
        Contact Us
        <IconArrowRight class="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
      </a>
      <a
        href="https://wa.me/254780389444"
        target="_blank"
        rel="noopener"
        class="inline-flex w-full items-center justify-center gap-2 rounded-md border border-romara-green/20 bg-white px-4 py-2.5 text-xs sm:px-6 sm:py-3 sm:text-sm font-bold uppercase tracking-[0.14em] text-romara-green transition-colors duration-300 hover:border-romara-green/40 hover:bg-romara-green/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-romara-green/40 sm:w-auto"
      >
        <IconWhatsapp class="h-4 w-4 text-romara-amber" />
        WhatsApp
      </a>
    </div>
  </div>
</template>
