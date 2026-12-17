<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import TrustBuilding from '@/features/home/sections/TrustBuilding.vue'
import WhoWeAre from '@/features/about/sections/WhoWeAre.vue'
import CallToActionBar from '@/components/ui/CallToActionBar.vue'
import PackageCard from '@/features/safari-packages/components/PackageCard.vue'
import PackageSearchBar from '@/features/safari-packages/components/PackageSearchBar.vue'
import PackageFilters from '@/features/safari-packages/components/PackageFilters.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import IconCheckSquare from '@/components/icons/IconCheckSquare.vue'
import IconCalendarCheck from '@/components/icons/IconCalendarCheck.vue'
import IconCompass from '@/components/icons/IconCompass.vue'
import IconClock from '@/components/icons/IconClock.vue'
import IconArrowRight from '@/components/icons/IconArrowRight.vue'
import IconUserCheck from '@/components/icons/IconUserCheck.vue'
import IconShield from '@/components/icons/IconShield.vue'
import IconHeadset from '@/components/icons/IconHeadset.vue'
import IconMedal from '@/components/icons/IconMedal.vue'
import { usePackagesStore } from '@/features/safari-packages/store/packages.store'

const packagesStore = usePackagesStore()
const { filteredPackages } = storeToRefs(packagesStore)

// Presentational split of the same filtered list into an editorial rhythm:
// one large lead journey, two companion cards, then the remaining grid.
const featuredPackage = computed(() => filteredPackages.value[0])
const sidePackages = computed(() => filteredPackages.value.slice(1, 3))
const gridPackages = computed(() => filteredPackages.value.slice(3))

// Sticky toolbar behaviour: at rest it shows the full search + filters; once it
// sticks to the top (the visitor is scrolling the list) it collapses to just the
// search field, docked to the side so it stays handy without covering the content.
const stickyBar = ref<HTMLElement | null>(null)
const isStuck = ref(false)
function updateStuck() {
  if (!stickyBar.value) return
  const top = stickyBar.value.getBoundingClientRect().top
  // Hysteresis so the slide doesn't flicker right at the threshold.
  if (top <= 64) isStuck.value = true
  else if (top > 88) isStuck.value = false
}
onMounted(() => {
  updateStuck()
  window.addEventListener('scroll', updateStuck, { passive: true })
  window.addEventListener('resize', updateStuck, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', updateStuck)
  window.removeEventListener('resize', updateStuck)
})

function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-KE').format(amount)
}

interface TailorMadePoint {
  icon: typeof IconCheckSquare
  label: string
}

const tailorMadePoints: TailorMadePoint[] = [
  { icon: IconCheckSquare, label: 'Custom itineraries' },
  { icon: IconCalendarCheck, label: 'Flexible travel dates' },
  { icon: IconCompass, label: 'Unique experiences' },
]

// Mirrors the home page's mobile "Why Choose ROMARA?" strip.
const whyChoose = [
  { icon: IconUserCheck, title: 'Local Experts' },
  { icon: IconShield, title: 'Safe & Reliable' },
  { icon: IconHeadset, title: '24/7 Support' },
  { icon: IconMedal, title: 'Best Value' },
]
</script>

<template>
  <!-- Hero: full-bleed safari image with an editorial overlay -->
  <section class="relative isolate min-h-[380px] overflow-hidden bg-romara-green text-white sm:min-h-[58vh]">
    <img
      src="/images/safari-packages/kenya-explorer.webp"
      alt="Safari landscape across the Kenyan wilderness"
      fetchpriority="high"
      class="ken-burns absolute inset-0 h-full w-full object-cover object-center"
    />
    <!-- Directional scrim: keeps the headline readable on the left, photo shows through on the right -->
    <div class="absolute inset-0 bg-gradient-to-r from-romara-green-dark/95 via-romara-green-dark/65 to-romara-green-dark/20" aria-hidden="true" />
    <div class="absolute inset-0 bg-scrim-b" aria-hidden="true" />

    <div class="romara-container relative flex min-h-[380px] flex-col justify-center py-12 sm:min-h-[58vh] sm:py-20">
      <div class="max-w-2xl">
        <nav aria-label="Breadcrumb" class="mb-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">
          <a href="/" class="transition-colors duration-300 hover:text-romara-amber-300">Home</a>
          <span class="text-white/30">/</span>
          <span class="text-romara-amber-300">Safari Packages</span>
        </nav>

        <h1 class="font-heading text-[1.9rem] font-semibold leading-[1.08] text-balance sm:text-5xl lg:text-6xl">
          Unforgettable Journeys. Extraordinary Memories.
        </h1>

        <p class="mt-3.5 max-w-md text-[15px] font-medium leading-snug text-white/85 sm:text-base lg:text-lg">
          Expertly crafted safaris across Kenya's wild heart.
        </p>

        <div class="mt-8 flex flex-wrap gap-3.5">
          <BaseButton as="a" href="/book-now" variant="amber" size="lg">Book a Safari</BaseButton>
          <BaseButton as="a" href="/contact" variant="ghost" size="lg">Request a Quote</BaseButton>
        </div>
      </div>
    </div>

  </section>

  <!-- Mobile: curved "Why Choose ROMARA?" panel lifting out of the hero (mirrors home) -->
  <section class="relative z-10 rounded-t-[1.75rem] bg-white px-4 pb-4 pt-6 shadow-[0_-12px_30px_-16px_rgba(0,0,0,0.25)] lg:hidden">
    <h2 class="text-center font-heading text-lg font-bold text-romara-green">Why Choose ROMARA?</h2>
    <div class="mt-4 grid grid-cols-4 divide-x divide-romara-green/10">
      <div
        v-for="item in whyChoose"
        :key="item.title"
        class="group flex flex-col items-center gap-2 px-1.5 text-center"
      >
        <span class="inline-flex h-6 w-6 items-center justify-center">
          <component :is="item.icon" class="h-6 w-6 text-romara-amber" />
        </span>
        <p class="text-[12px] font-bold leading-tight text-romara-green">{{ item.title }}</p>
      </div>
    </div>
  </section>

  <!-- Desktop keeps the fuller trust section -->
  <div class="hidden lg:block">
    <TrustBuilding />
  </div>

  <!-- Desktop toolbar. At rest: full search (left) + filters (right), as they were.
       While scrolling it sticks and the search slides smoothly to the side while the
       filters and the background band fade away. -->
  <div ref="stickyBar" class="sticky top-16 z-30 hidden lg:block">
    <div
      class="border-y transition-colors duration-500 ease-out-expo"
      :class="isStuck
        ? 'pointer-events-none border-transparent bg-transparent'
        : 'border-romara-green/10 bg-romara-bone/90 backdrop-blur-md'"
    >
      <div class="romara-container">
        <div class="relative h-20">
          <!-- Search: slides from the left to the right edge as it sticks -->
          <div
            class="pointer-events-auto absolute top-1/2 -translate-y-1/2 transition-all duration-500 ease-out-expo"
            :class="isStuck ? 'left-[calc(100%-15rem)] w-60' : 'left-0 w-80'"
          >
            <PackageSearchBar />
          </div>

          <!-- Count + filters: fade out while scrolling -->
          <div
            class="absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-4 transition-opacity duration-300 ease-out-expo"
            :class="isStuck ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'"
          >
            <p class="shrink-0 text-[11px] font-bold uppercase tracking-[0.14em] text-romara-ink/40">
              {{ filteredPackages.length }}
              {{ filteredPackages.length === 1 ? 'Journey' : 'Journeys' }}
            </p>
            <PackageFilters />
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Editorial listing -->
  <section class="romara-container section-y">
    <!-- Section intro -->
    <div v-scroll-reveal class="max-w-2xl">
      <p class="eyebrow mb-3">Curated Journeys</p>
      <h2 class="font-heading text-display-sm font-semibold text-romara-green">Our Safari Packages</h2>
      <span class="accent-rule mt-4" />
      <p class="mt-4 text-sm leading-relaxed text-romara-ink-soft">
        {{ filteredPackages.length }}
        {{ filteredPackages.length === 1 ? 'journey' : 'journeys' }} crafted to match every kind of traveller —
        from a first game drive to the great migration.
      </p>
    </div>

    <!-- Empty state -->
    <div
      v-if="filteredPackages.length === 0"
      class="mt-12 rounded-card border border-dashed border-romara-green/20 bg-romara-bone px-6 py-16 text-center"
    >
      <p class="font-heading text-xl font-semibold text-romara-green">No matching journeys</p>
      <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-romara-ink-soft">
        No packages match your search or filters just yet. Try clearing them to see everything we offer.
      </p>
    </div>

    <template v-else>
      <!-- Lead block: a large image-led journey + two companion cards -->
      <div v-if="featuredPackage" class="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
        <!-- Featured -->
        <article
          v-scroll-reveal
          class="group relative flex min-h-[440px] overflow-hidden rounded-card shadow-card sm:min-h-[520px] lg:col-span-7 lg:min-h-full"
        >
          <img
            :src="featuredPackage.image"
            :alt="featuredPackage.name"
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

          <div class="relative mt-auto w-full p-6 sm:p-8 lg:p-10">
            <p class="text-[11px] font-bold uppercase tracking-[0.18em] text-romara-amber-300">
              Featured Journey
            </p>
            <h3 class="mt-3 max-w-lg font-heading text-3xl font-semibold leading-tight text-white text-balance sm:text-4xl">
              {{ featuredPackage.name }}
            </h3>
            <p class="mt-3 hidden max-w-md text-sm leading-relaxed text-white/80 sm:line-clamp-2 sm:block">
              {{ featuredPackage.description }}
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-white">
              <span class="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                <IconClock class="h-3.5 w-3.5 text-romara-amber-300" />
                {{ featuredPackage.durationDays }} Days
              </span>
              <span class="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                <IconMapPin class="h-3.5 w-3.5 text-romara-amber-300" />
                {{ featuredPackage.location }}
              </span>
            </div>

            <div class="mt-6 flex items-end justify-between gap-4 border-t border-white/15 pt-5">
              <div>
                <p class="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">From</p>
                <p class="font-heading text-2xl font-semibold text-romara-amber">
                  KES {{ formatPrice(featuredPackage.priceFromKES) }}
                </p>
              </div>
              <span
                class="inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-romara-green transition-colors duration-300 group-hover:bg-romara-amber group-hover:text-white"
              >
                View Journey
                <IconArrowRight class="h-4 w-4" />
              </span>
            </div>
          </div>

          <!-- Stretched link (avoids nested anchors) -->
          <a
            :href="`/safari-packages/${featuredPackage.slug}`"
            class="absolute inset-0 z-10"
            :aria-label="`View ${featuredPackage.name}`"
          />
        </article>

        <!-- Companion cards -->
        <div
          v-if="sidePackages.length"
          class="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1"
        >
          <PackageCard
            v-for="(pkg, index) in sidePackages"
            :key="pkg.id"
            :package="pkg"
            v-scroll-reveal="{ delay: (index + 1) * 90 }"
          />
        </div>
      </div>

      <!-- Remaining journeys -->
      <div
        v-if="gridPackages.length"
        class="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-8 lg:grid-cols-3"
      >
        <PackageCard
          v-for="(pkg, index) in gridPackages"
          :key="pkg.id"
          :package="pkg"
          v-scroll-reveal="{ delay: (index % 3) * 90 }"
        />
      </div>
    </template>
  </section>

  <!-- Tailor-Made Safaris -->
  <section v-scroll-reveal class="romara-container pb-16 sm:pb-20">
    <div class="grid grid-cols-1 overflow-hidden rounded-card bg-romara-cream shadow-card lg:grid-cols-2">
      <div class="relative min-h-[240px] overflow-hidden">
        <img
          src="/images/safari-packages/hero-elephants-jeep.webp"
          alt="Safari vehicle on a dirt road at sunset"
          loading="lazy"
          class="h-56 w-full object-cover sm:h-72 lg:absolute lg:inset-0 lg:h-full"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-romara-green-dark/40 to-transparent lg:bg-gradient-to-r" />
      </div>

      <div class="p-7 sm:p-12">
        <p class="eyebrow mb-3">Built Around You</p>
        <h2 class="font-heading text-display-sm font-semibold text-romara-green">Tailor-Made Safaris</h2>
        <span class="accent-rule mt-4" />

       

        <ul class="mt-7 flex flex-wrap gap-2.5">
          <li
            v-for="point in tailorMadePoints"
            :key="point.label"
            class="inline-flex items-center gap-2 rounded-full border border-romara-green/10 bg-white px-4 py-2 text-xs font-semibold text-romara-green shadow-soft"
          >
            <component :is="point.icon" class="h-4 w-4 text-romara-amber" />
            {{ point.label }}
          </li>
        </ul>

        <div class="mt-9">
          <BaseButton as="a" href="/contact" variant="amber" size="lg">Plan Your Custom Safari</BaseButton>
        </div>
      </div>
    </div>
  </section>

 <div v-scroll-reveal="{ delay: 75 }">
   <WhoWeAre variant="flat" />
 </div>

 <div v-scroll-reveal="{ delay: 100 }">
   <CallToActionBar
     title="Ready to Start Your Safari Adventure?"
     subtitle="Let ROMARA create memories that last a lifetime."
     image="/images/safari-packages/hero-elephants-jeep.webp"
     theme="green"
     flush
   />
 </div>
</template>
