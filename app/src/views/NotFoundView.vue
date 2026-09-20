<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import IconArrowRight from '@/components/icons/IconArrowRight.vue'
</script>

<template>
  <section class="relative isolate flex min-h-[70vh] items-center overflow-hidden bg-romara-green text-white">
    <img
      src="/images/home/mara.webp"
      alt=""
      aria-hidden="true"
      class="absolute inset-0 h-full w-full object-cover opacity-20"
    />
    <div class="absolute inset-0 bg-gradient-to-t from-romara-green-dark/90 via-romara-green/60 to-romara-green/40" aria-hidden="true" />

    <div class="romara-container relative py-20 text-center">
      <p class="font-heading text-[5rem] font-bold leading-none text-romara-amber sm:text-[7rem]">404</p>
      <h1 class="mt-2 font-heading text-display-sm font-semibold text-balance">This trail leads nowhere</h1>
      <p class="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
        The page you're looking for has wandered off. Let's get you back on the map.
      </p>

      <div class="mt-8 flex flex-wrap items-center justify-center gap-3.5">
        <BaseButton as="a" href="/" variant="amber" size="lg">
          Back to Home
          <IconArrowRight class="h-4 w-4" />
        </BaseButton>
        <BaseButton as="a" href="/safari-packages" variant="ghost" size="lg">Browse Safaris</BaseButton>
      </div>

      <nav class="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.12em] text-white/70" aria-label="Helpful links">
        <a href="/vehicle-hire" class="transition-colors hover:text-romara-amber-300">Vehicle Hire</a>
        <a href="/destinations" class="transition-colors hover:text-romara-amber-300">Destinations</a>
        <a href="/contact" class="transition-colors hover:text-romara-amber-300">Contact</a>
      </nav>
    </div>
  </section>
</template>
