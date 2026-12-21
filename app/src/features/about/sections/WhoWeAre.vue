<script setup lang="ts">
import IconMapPin from '@/components/icons/IconMapPin.vue'
import IconUserCheck from '@/components/icons/IconUserCheck.vue'
import IconClock from '@/components/icons/IconClock.vue'
import IconShield from '@/components/icons/IconShield.vue'
import IconTag from '@/components/icons/IconTag.vue'
import IconStar from '@/components/icons/IconStar.vue'

interface Reason {
  icon: typeof IconMapPin
  title: string
  description: string
}

interface Props {
  /** 'card' = card grid on a white field (About page).
   *  'flat' = boarding-pass style strip (Safari Packages page). */
  variant?: 'card' | 'flat'
}

withDefaults(defineProps<Props>(), {
  variant: 'card',
})

const reasons: Reason[] = [
  { icon: IconMapPin, title: 'Local Expertise', description: 'Deep local knowledge.' },
  { icon: IconUserCheck, title: 'Personalized Service', description: 'Tailored to you.' },
  { icon: IconClock, title: '24/7 Support', description: 'Always on.' },
  { icon: IconShield, title: 'Safe & Reliable', description: 'Comfort first.' },
  { icon: IconTag, title: 'Great Value', description: 'Fair pricing.' },
  { icon: IconStar, title: 'Trusted Partner', description: 'Reliable, always.' },
]
</script>

<template>
  <!-- Card variant (About page): big heading on the left, colour cards on the right. -->
  <section v-if="variant === 'card'" class="section-y bg-white">
    <div class="romara-container">
      <div class="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-16">
        <!-- Big statement heading -->
        <div>
          <h2 class="font-heading text-5xl font-extrabold uppercase leading-[0.95] tracking-tight text-romara-ink sm:text-6xl lg:text-7xl xl:text-8xl">
            Why travel with ROMARA?
          </h2>
        </div>

        <!-- Reason cards — coloured like the airport-transfers bento -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          <div
            v-for="(reason, i) in reasons"
            :key="reason.title"
            v-scroll-reveal
            class="group flex min-h-[210px] flex-col rounded-md p-7 shadow-card transition-all duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-elevated sm:min-h-[230px]"
            :class="i === 0
              ? 'bg-romara-green-dark'
              : i === reasons.length - 1
                ? 'bg-romara-amber'
                : 'border border-romara-green/10 bg-white'"
          >
            <span
              class="flex h-11 w-11 items-center justify-center rounded-md"
              :class="i === 0
                ? 'bg-white/10 text-romara-amber'
                : i === reasons.length - 1
                  ? 'bg-romara-ink/10 text-romara-ink'
                  : 'bg-romara-green/[0.06] text-romara-amber'"
            >
              <component :is="reason.icon" class="h-5 w-5" />
            </span>
            <div class="mt-auto pt-8">
              <p
                class="font-heading text-lg font-semibold"
                :class="i === 0 ? 'text-white' : i === reasons.length - 1 ? 'text-romara-ink' : 'text-romara-green'"
              >
                {{ reason.title }}
              </p>
              <p
                class="mt-1.5 text-sm leading-relaxed"
                :class="i === 0 ? 'text-white/70' : i === reasons.length - 1 ? 'text-romara-ink/80' : 'text-romara-ink-soft'"
              >
                {{ reason.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!--
    Flat variant (Safari Packages page).
    A single boarding-pass style strip: a micro-label above each icon, title below.
  -->
  <section v-else class="section-y bg-white">
    <div class="romara-container">
      <div class="flex flex-col items-center text-center">
        <p class="eyebrow mb-3 justify-center">
          Field notes
        </p>
        <h2 class="font-heading font-semibold text-romara-green text-display-sm">Why travel with ROMARA?</h2>
        <span class="accent-rule mx-auto mt-4" />
      </div>

      <div class="mt-12 overflow-hidden rounded-[2rem] border border-romara-green/10 bg-white p-4 shadow-soft sm:p-5 lg:p-6">
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-romara-green/10">
          <div v-for="reason in reasons" :key="reason.title" class="group flex flex-col items-center rounded-[1.25rem] border border-romara-green/5 bg-white px-3 py-5 text-center transition-all duration-300 ease-out-expo hover:-translate-y-0.5 hover:border-romara-amber/20 hover:shadow-soft sm:px-4 lg:border-0 lg:bg-transparent lg:shadow-none lg:hover:bg-transparent lg:hover:shadow-none">
            <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-romara-green/5 text-romara-green shadow-soft transition-colors duration-300 ease-out-expo group-hover:bg-romara-green group-hover:text-romara-amber">
              <component :is="reason.icon" class="w-6 h-6" />
            </span>
            <p class="mt-4 font-semibold text-romara-green text-sm leading-tight">{{ reason.title }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
