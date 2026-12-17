<script setup lang="ts">
import IconClock from '@/components/icons/IconClock.vue'
import IconMapPin from '@/components/icons/IconMapPin.vue'
import IconArrowRight from '@/components/icons/IconArrowRight.vue'
import type { DayTrip } from '@/features/day-trips/types/dayTrip.types'

interface Props {
  trip: DayTrip
}

const props = defineProps<Props>()

function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-KE').format(amount)
}
</script>

<template>
  <!-- Full-bleed card: only the title shows until hover, then the details pop up on a white panel. -->
  <article
    class="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-card shadow-card ring-1 ring-romara-green/10 even:rounded-card-alt"
  >
    <img
      :src="props.trip.image"
      :alt="props.trip.name"
      loading="lazy"
      class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
    />
    <!-- Bottom scrim keeps the title legible over any photo -->
    <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" aria-hidden="true" />

    <span
      class="absolute left-4 top-4 inline-flex items-center rounded-full bg-romara-amber px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-soft"
    >
      {{ props.trip.category }}
    </span>

    <div class="relative p-4">
      <!-- Always visible: the title -->
      <h3 class="font-heading text-xl font-semibold leading-tight text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">{{ props.trip.name }}</h3>

      <!-- Mobile: details shown (no hover). Desktop: hidden until hover, then pops up. -->
      <div class="mt-2.5 grid grid-rows-[1fr] opacity-100 transition-all duration-500 ease-out-expo lg:mt-0 lg:grid-rows-[0fr] lg:opacity-0 lg:group-hover:mt-2.5 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100">
        <div class="overflow-hidden">
          <div class="rounded-lg bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <div class="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-romara-ink/70">
              <span class="inline-flex items-center gap-1.5"><IconClock class="h-3.5 w-3.5 text-romara-amber" />{{ props.trip.duration }}</span>
              <span class="h-3 w-px bg-romara-green/20" aria-hidden="true" />
              <span class="inline-flex items-center gap-1.5"><IconMapPin class="h-3.5 w-3.5 text-romara-amber" />{{ props.trip.location }}</span>
            </div>

            <p class="mt-2 line-clamp-2 text-sm leading-relaxed text-romara-ink/65">{{ props.trip.description }}</p>

            <div class="mt-3 flex items-center justify-between gap-3 border-t border-romara-green/10 pt-3">
              <p class="leading-none">
                <span class="text-[11px] font-medium uppercase tracking-[0.12em] text-romara-ink/55">From</span>
                <span class="mt-1 block font-heading text-xl font-semibold text-romara-amber">
                  KES {{ formatPrice(props.trip.priceFromKES) }}<span class="text-xs font-medium text-romara-ink/50"> / person</span>
                </span>
              </p>
              <span class="inline-flex items-center justify-center text-romara-green transition-colors duration-300 group-hover:text-romara-amber">
                <IconArrowRight class="h-5 w-5 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <a
      :href="`/day-trips/${props.trip.slug}`"
      class="absolute inset-0 z-10"
      :aria-label="`View ${props.trip.name}`"
    />
  </article>
</template>
