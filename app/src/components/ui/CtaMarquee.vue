<script setup lang="ts">
import IconWhatsapp from '@/components/icons/IconWhatsapp.vue'
import IconArrowRight from '@/components/icons/IconArrowRight.vue'
import IconCompass from '@/components/icons/IconCompass.vue'

interface Props {
  eyebrow?: string
  title?: string
  subtitle?: string
  primaryLabel?: string
  primaryHref?: string
}

withDefaults(defineProps<Props>(), {
  eyebrow: 'Day Trips',
  title: 'Ready for an Adventure?',
  subtitle: 'Book your next day trip with ROMARA today.',
  primaryLabel: 'Book a Day Trip',
  primaryHref: '/book-now',
})
</script>

<template>
  <!-- Full-bleed white CTA band (edge to edge) -->
  <section class="content-auto relative isolate overflow-hidden border-y border-romara-green/10 bg-white px-6 py-12 sm:px-10 sm:py-14">
    <!-- A faint compass for quiet depth -->
    <IconCompass class="pointer-events-none absolute -bottom-8 -right-8 h-40 w-40 text-romara-green/[0.05]" aria-hidden="true" />

    <div class="relative mx-auto max-w-xl text-center">
      <p class="eyebrow justify-center">{{ eyebrow }}</p>
          <h2 class="mt-2.5 font-heading text-2xl font-semibold leading-tight text-romara-green text-balance sm:text-3xl">
            {{ title }}
          </h2>
          <p class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-romara-ink-soft sm:text-base">
            {{ subtitle }}
          </p>

          <div class="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <a
              :href="primaryHref"
              class="group inline-flex w-full items-center justify-center gap-2 rounded-md bg-amber-fade px-4 py-2.5 text-xs sm:px-6 sm:py-3 sm:text-sm font-bold uppercase tracking-[0.14em] text-white shadow-glow-amber transition-transform duration-300 ease-out-expo hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-romara-amber/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:w-auto"
            >
              {{ primaryLabel }}
              <IconArrowRight class="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
            </a>
            <a
              href="https://wa.me/254780389444"
              target="_blank"
              rel="noopener"
              class="inline-flex w-full items-center justify-center gap-2 rounded-md border border-romara-green/20 bg-white px-4 py-2.5 text-xs sm:px-6 sm:py-3 sm:text-sm font-bold uppercase tracking-[0.14em] text-romara-green transition-colors duration-300 hover:border-romara-green/40 hover:bg-romara-green/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-romara-green/40 sm:w-auto"
            >
              <IconWhatsapp class="h-4 w-4 text-romara-amber" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
  </section>
</template>
