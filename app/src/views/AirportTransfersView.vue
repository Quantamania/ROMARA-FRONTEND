<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import Breadcrumbs from '@/components/ui/Breadcrumbs.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import TransferBookingForm from '@/features/airport-transfers/components/TransferBookingForm.vue'
import ComingSoonNotice from '@/components/ui/ComingSoonNotice.vue'
import { BOOKING_ENABLED } from '@/config/features'
import IconClock from '@/components/icons/IconClock.vue'
import IconUser from '@/components/icons/IconUser.vue'
import IconShield from '@/components/icons/IconShield.vue'
import IconDollarCircle from '@/components/icons/IconDollarCircle.vue'
import IconCar from '@/components/icons/IconCar.vue'
import IconMapPin from '@/components/icons/IconMapPin.vue'
import IconUsers from '@/components/icons/IconUsers.vue'
import { fleet } from '@/data/fleet'

// Airport transfers run on the same vehicles as Vehicle Hire — the two safari workhorses.
const vehicles = fleet.filter((v) => ['cruiser', 'van'].includes(v.key))

interface TrustFeature {
  icon: typeof IconClock
  title: string
  description: string
}

const trustFeatures: TrustFeature[] = [
  { icon: IconClock, title: 'On-Time Guarantee', description: 'We monitor flights to ensure timely pick-ups and drop-offs.' },
  { icon: IconUser, title: 'Professional Drivers', description: 'Experienced, courteous and knowledgeable drivers.' },
  { icon: IconShield, title: 'Safe & Comfortable', description: 'Well-maintained vehicles for a smooth and secure journey.' },
  { icon: IconDollarCircle, title: 'Transparent Pricing', description: 'No hidden fees. What you see is what you pay.' },
]

interface WhyChooseItem {
  icon: typeof IconClock
  title: string
  description: string
}

const whyChooseItems: WhyChooseItem[] = [
  { icon: IconClock, title: 'Punctual', description: 'We value your time and guarantee on-time service.' },
  { icon: IconShield, title: 'Safe & Secure', description: 'Your safety is our top priority on every ride.' },
  { icon: IconUser, title: 'Professional', description: 'Courteous drivers committed to excellence.' },
  { icon: IconCar, title: 'Comfortable Fleet', description: 'Modern, clean and well-maintained vehicles.' },
  { icon: IconMapPin, title: 'Local Expertise', description: 'We know the best routes for a smooth journey.' },
  { icon: IconDollarCircle, title: 'Competitive Rates', description: 'High-quality service at affordable prices.' },
]
</script>

<template>
  <!-- Hero masthead — utility quote hero (split) -->
  <section v-scroll-reveal class="relative isolate overflow-hidden bg-romara-green text-white">
    <img
      src="/images/airport-transfers/airport-van.webp"
      alt=""
      aria-hidden="true"
      class="absolute inset-0 h-full w-full object-cover opacity-25"
    />
    <div class="absolute inset-0 bg-green-fade/90 mix-blend-multiply" />
    <div class="absolute inset-0 bg-scrim-b" />

    <div class="romara-container relative py-14 sm:py-20 lg:py-24">
      <!-- Lean hero: title, one subtle line, and the single action. The 'how it
           works' detail now lives in its own section below, so the masthead is
           clean on mobile instead of a crumbled stack of steps. -->
      <div class="mx-auto max-w-xl text-center">
        <Breadcrumbs
          class="mb-6"
          align="center"
          :items="[{ label: 'Home', to: '/' }, { label: 'Airport Transfers' }]"
        />
        <h1 class="font-heading text-display-sm font-semibold text-balance">
          Reliable Transfers. Every Time.
        </h1>
        <p class="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-white/75 sm:text-base">
          Fixed prices, live flight tracking, and a driver waiting at arrivals.
        </p>
        <BaseButton as="a" href="#book" variant="amber" size="lg" class="mt-8 w-full justify-center sm:w-auto">
          <IconCar class="h-4 w-4" />
          Book Your Transfer
        </BaseButton>
      </div>
    </div>
  </section>

  <!-- How it works (dark) + trust features (cream): full-bleed two-panel band -->
  <section v-scroll-reveal class="relative z-10">
    <div class="grid grid-cols-1 lg:grid-cols-[2fr_3fr]">
      <!-- Left: How it works on dark green -->
      <div class="bg-romara-green-dark px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <h2 class="font-heading text-4xl font-bold text-white sm:text-5xl">How it works</h2>
        <ol class="mt-8 divide-y divide-white/10 border-t border-white/10">
          <li
            v-for="(step, i) in [
              { title: 'Share the details', text: 'Your flight number, pickup point and destination.' },
              { title: 'We confirm everything', text: 'Driver, vehicle and a fixed price.' },
              { title: 'Meet &amp; greet', text: 'Your driver meets you at arrivals with a name sign.' },
            ]"
            :key="step.title"
            class="flex items-start gap-5 py-6"
          >
            <span class="font-heading text-4xl font-bold leading-none text-romara-amber">{{ i + 1 }}</span>
            <div>
              <p class="font-heading text-lg font-semibold text-white" v-html="step.title"></p>
              <p class="mt-1 text-sm leading-relaxed text-white/60" v-html="step.text"></p>
            </div>
          </li>
        </ol>
      </div>

      <!-- Right: trust features on cream, 2×2, vertically centred (no rules) -->
      <div class="flex flex-col justify-center bg-romara-bone px-6 py-12 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div class="grid grid-cols-1 gap-x-12 gap-y-9 sm:grid-cols-2">
          <div
            v-for="(feature, index) in trustFeatures"
            :key="feature.title"
            v-scroll-reveal="{ delay: index * 60 }"
          >
            <div class="flex items-center gap-2.5">
              <component :is="feature.icon" class="h-5 w-5 shrink-0 text-romara-amber" />
              <p class="font-heading text-lg font-semibold text-romara-green">{{ feature.title }}</p>
            </div>
            <p class="mt-2 text-sm leading-relaxed text-romara-ink-soft">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Vehicles — the same fleet used for Vehicle Hire -->
  <section v-scroll-reveal-left class="section-y bg-white">
    <div class="romara-container">
      <SectionHeading
        align="center"
        eyebrow="Our Fleet"
        title="The Vehicles We Use"
      />

      <div class="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <article
          v-for="(vehicle, index) in vehicles"
          :key="vehicle.key"
          v-scroll-reveal="{ delay: index * 100 }"
          class="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-card shadow-card ring-1 ring-romara-green/10 transition-all duration-500 ease-out-expo even:rounded-card-alt hover:-translate-y-1.5 hover:shadow-elevated sm:min-h-[400px]"
        >
          <img
            :src="vehicle.image"
            :alt="vehicle.name"
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden="true" />

          <div class="relative p-5 sm:p-6">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
              <IconUsers class="h-3 w-3 text-romara-amber-300" />{{ vehicle.capacity }}
            </span>
            <h3 class="mt-2.5 font-heading text-xl font-semibold text-white drop-shadow-sm">{{ vehicle.name }}</h3>
            <p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/80">{{ vehicle.desc }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- Why Choose ROMARA for Airport Transfers — bento grid -->
  <section v-scroll-reveal-right class="section-y bg-romara-bone">
    <div class="romara-container">
      <h2 class="max-w-xl font-heading text-3xl font-semibold leading-tight text-romara-green sm:text-display-sm">
        Why choose ROMARA for your airport transfers?
      </h2>

      <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        <div
          v-for="(item, index) in whyChooseItems"
          :key="item.title"
          v-scroll-reveal="{ delay: index * 70 }"
          class="group flex min-h-[200px] flex-col rounded-card p-6 transition-all duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-elevated sm:p-7"
          :class="[
            index === 0 || index === whyChooseItems.length - 1 ? 'sm:col-span-2' : '',
            index === 0
              ? 'bg-romara-green-dark'
              : index === whyChooseItems.length - 1
                ? 'bg-romara-amber'
                : 'border border-romara-green/10 bg-white shadow-card',
          ]"
        >
          <span
            class="flex h-10 w-10 items-center justify-center"
            :class="index === whyChooseItems.length - 1 ? 'text-romara-green-dark' : 'text-romara-amber'"
          >
            <component :is="item.icon" class="h-6 w-6" />
          </span>
          <div class="mt-auto pt-10">
            <p
              class="font-heading text-xl font-semibold"
              :class="index === 0
                ? 'text-white'
                : index === whyChooseItems.length - 1
                  ? 'text-romara-green-dark'
                  : 'text-romara-green'"
            >
              {{ item.title }}
            </p>
            <p
              class="mt-1.5 text-sm leading-relaxed"
              :class="index === 0
                ? 'text-white/70'
                : index === whyChooseItems.length - 1
                  ? 'text-romara-green-dark/80'
                  : 'text-romara-ink-soft'"
            >
              {{ item.description }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Booking form — now right here on the page, no separate booking page -->
  <section id="book" v-scroll-reveal class="section-y scroll-mt-24 bg-romara-bone">
    <div class="romara-container">
      <SectionHeading
        align="center"
        eyebrow="Airport Transfer"
        title="Book Your Transfer"
      />
      <div class="mt-10">
        <TransferBookingForm v-if="BOOKING_ENABLED" />
        <ComingSoonNotice
          v-else
          title="Online Transfer Booking Coming Soon"
          message="We're finishing our online transfer booking. In the meantime, contact us and we'll confirm your airport transfer and a fixed price."
        />
      </div>
    </div>
  </section>
</template>
