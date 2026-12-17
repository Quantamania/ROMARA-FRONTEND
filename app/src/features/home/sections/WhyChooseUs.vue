<script setup lang="ts">
import IconCompass from '@/components/icons/IconCompass.vue'
import IconMapPinRoute from '@/components/icons/IconMapPinRoute.vue'
import IconHandshake from '@/components/icons/IconHandshake.vue'
import IconUsers from '@/components/icons/IconUsers.vue'

interface WhyChooseItem {
  icon: typeof IconCompass
  title: string
  description: string
}

const whyChooseItems: WhyChooseItem[] = [
  { icon: IconMapPinRoute, title: 'Personalized Itineraries', description: 'Tailored to your needs and budget' },
  { icon: IconCompass, title: 'Wide Range of Destinations', description: 'Discover the best of Kenya & beyond' },
  { icon: IconHandshake, title: 'Trusted Travel Partner', description: 'Years of experience you can rely on' },
  { icon: IconUsers, title: 'Customer Focused', description: 'Your satisfaction is our commitment' },
]
</script>

<template>
  <div class="flex h-full flex-col">
    <p class="eyebrow mb-3">Why ROMARA</p>
    <h2 class="font-heading text-display-sm font-semibold text-romara-green">
      Travel with people who know Kenya
    </h2>
    <span class="accent-rule mt-4" />

    <!-- Editorial feature list: clean rows, no dividers -->
    <ul class="mt-6 flex-1 space-y-1">
      <li
        v-for="item in whyChooseItems"
        :key="item.title"
        class="group relative rounded-xl transition-colors duration-300 hover:bg-romara-green/[0.03]"
      >
        <div class="flex items-center gap-4 py-4 pl-0 pr-2 transition-[padding] duration-300 ease-out-expo group-hover:pl-3 sm:gap-5">
          <span
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-romara-green/[0.06] text-romara-green transition-colors duration-300 group-hover:bg-romara-green group-hover:text-romara-amber"
          >
            <component :is="item.icon" class="h-5 w-5" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="font-heading text-lg font-semibold text-romara-green sm:text-xl">{{ item.title }}</p>
            <p class="mt-0.5 text-sm leading-relaxed text-romara-ink/60">{{ item.description }}</p>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
