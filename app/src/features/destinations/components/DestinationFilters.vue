<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import IconPawPrint from '@/components/icons/IconPawPrint.vue'
import IconMountain from '@/components/icons/IconMountain.vue'
import IconPalmBeach from '@/components/icons/IconPalmBeach.vue'
import IconBuilding from '@/components/icons/IconBuilding.vue'
import IconUsers from '@/components/icons/IconUsers.vue'
import IconCamera from '@/components/icons/IconCamera.vue'
import type { DestinationType } from '@/features/destinations/types/destination.types'

interface TypeOption {
  icon: typeof IconPawPrint
  label: string
  value: DestinationType
  /** Front-face background colour. */
  color: string
  /** Photo revealed on the back face. */
  image: string
}

const typeOptions: TypeOption[] = [
  { icon: IconPawPrint, label: 'Wildlife & Safaris', value: 'wildlife', color: 'bg-[#14271b]', image: '/images/destinations/maasai-mara.webp' },
  { icon: IconMountain, label: 'Mountains & Hiking', value: 'mountains', color: 'bg-[#a06b22]', image: '/images/destinations/amboseli.webp' },
  { icon: IconPalmBeach, label: 'Beaches & Coast', value: 'beaches', color: 'bg-[#1f5a46]', image: '/images/destinations/diani.webp' },
  { icon: IconBuilding, label: 'Cities & Towns', value: 'cities', color: 'bg-[#3c4a5a]', image: '/images/destinations/nairobi.webp' },
  { icon: IconUsers, label: 'Culture & Heritage', value: 'culture', color: 'bg-[#8c3b2d]', image: '/images/destinations/mara.webp' },
  { icon: IconCamera, label: 'Nature & Scenery', value: 'nature', color: 'bg-[#5f7b62]', image: '/images/destinations/lake-nakuru.webp' },
]

// Desktop (hover-capable) flips on hover via CSS. Touch devices have no hover,
// so there we flip each tile smoothly as it scrolls into view.
const root = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

onMounted(() => {
  if (typeof window === 'undefined' || !root.value) return
  if (window.matchMedia('(hover: hover)').matches) return
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-flipped', entry.isIntersecting)
      })
    },
    { threshold: 0.55 },
  )
  root.value.querySelectorAll('.flip-card').forEach((el) => observer!.observe(el))
})

onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
    <a
      v-for="option in typeOptions"
      :key="option.value"
      :href="`/destinations/directory?type=${option.value}`"
      class="flip-card group relative block min-h-[300px] [perspective:1200px] sm:min-h-[400px]"
      :aria-label="option.label"
    >
      <div
        class="flip-inner absolute inset-0 rounded-xl shadow-card transition-transform duration-[800ms] ease-in-out [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]"
      >
        <!-- Front: colour tile -->
        <div
          class="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl p-5 text-white [backface-visibility:hidden] sm:p-6"
          :class="option.color"
        >
          <component :is="option.icon" class="h-6 w-6" />
          <p class="font-heading text-lg font-bold leading-tight">{{ option.label }}</p>
        </div>

        <!-- Back: photo of what the tile describes -->
        <div class="absolute inset-0 overflow-hidden rounded-xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <img :src="option.image" :alt="option.label" loading="lazy" class="absolute inset-0 h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" aria-hidden="true" />
          <div class="relative flex h-full flex-col justify-end p-5 sm:p-6">
            <p class="font-heading text-lg font-bold leading-tight text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">{{ option.label }}</p>
          </div>
        </div>
      </div>
    </a>
  </div>
</template>

<style scoped>
/* Touch devices flip on scroll via this class (toggled by the observer). */
.flip-card.is-flipped .flip-inner {
  transform: rotateY(180deg);
}
</style>
