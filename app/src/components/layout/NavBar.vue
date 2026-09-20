<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
const logoSrc = '/images/logos/logo-transparent.webp'
import IconChevronDown from '@/components/icons/IconChevronDown.vue'
import IconMenu from '@/components/icons/IconMenu.vue'
import IconCompass from '@/components/icons/IconCompass.vue'
import IconHome from '@/components/icons/IconHome.vue'
import IconUsers from '@/components/icons/IconUsers.vue'
import IconBinoculars from '@/components/icons/IconBinoculars.vue'
import IconMapPinRoute from '@/components/icons/IconMapPinRoute.vue'
import IconCamera from '@/components/icons/IconCamera.vue'
import IconTag from '@/components/icons/IconTag.vue'
import IconHeadset from '@/components/icons/IconHeadset.vue'
import IconPlaneLanding from '@/components/icons/IconPlaneLanding.vue'
import IconCar from '@/components/icons/IconCar.vue'
import IconStar from '@/components/icons/IconStar.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import IconPhone from '@/components/icons/IconPhone.vue'
import IconMail from '@/components/icons/IconMail.vue'
import IconFacebook from '@/components/icons/IconFacebook.vue'
import IconInstagram from '@/components/icons/IconInstagram.vue'
import IconTripadvisor from '@/components/icons/IconTripadvisor.vue'
import IconWhatsapp from '@/components/icons/IconWhatsapp.vue'

interface NavChild {
  label: string
  href: string
  icon: typeof IconCompass
  desc: string
}

interface NavLink {
  label: string
  href: string
  icon: typeof IconCompass
  children?: NavChild[]
}

const phone = '+254 700 123 456'
const email = 'info@romaratours.com'

const socialLinks = [
  { name: 'Facebook', href: 'https://facebook.com', icon: IconFacebook },
  { name: 'Instagram', href: 'https://instagram.com', icon: IconInstagram },
  { name: 'TripAdvisor', href: 'https://tripadvisor.com', icon: IconTripadvisor },
  { name: 'WhatsApp', href: 'https://wa.me/254700123456', icon: IconWhatsapp },
]

const navLinks: NavLink[] = [
  { label: 'Home', href: '/', icon: IconHome },
  { label: 'About Romara', href: '/about', icon: IconUsers },
  {
    label: 'Experiences',
    href: '/safari-packages',
    icon: IconBinoculars,
    children: [
      { label: 'Safari Packages', href: '/safari-packages', icon: IconBinoculars, desc: 'Multi-day curated safaris' },
      { label: 'Day Trips', href: '/day-trips', icon: IconCompass, desc: 'Single-day adventures' },
      { label: 'Airport Transfers', href: '/airport-transfers', icon: IconPlaneLanding, desc: 'Reliable airport pickups' },
      { label: 'Vehicle Hire', href: '/vehicle-hire', icon: IconCar, desc: '4x4s & vans, by route' },
    ]
  },
  { label: 'Destinations', href: '/destinations', icon: IconMapPinRoute },
  {
    label: 'Explore',
    href: '/gallery',
    icon: IconCamera,
    children: [
      { label: 'Gallery', href: '/gallery', icon: IconCamera, desc: 'Photos from the wild' },
      { label: 'Reviews', href: '/reviews', icon: IconStar, desc: 'What our guests say' },
    ]
  },
  {
    label: 'Resources',
    href: '/faq',
    icon: IconTag,
    children: [
      { label: 'FAQs', href: '/faq', icon: IconHeadset, desc: 'Answers to common questions' },
      { label: 'Travel Blog', href: '/blog', icon: IconTag, desc: 'Tips & inspiration' },
    ]
  },
  { label: 'Contact Us', href: '/contact', icon: IconHeadset },
]

const route = useRoute()
const isMobileMenuOpen = ref(false)

/**
 * The bottom tab bar already owns Home, Safaris, Book, Vehicles and Contact.
 * Repeating them here would make the menu a worse copy of a control the thumb
 * can already reach, so this sheet carries only what the tab bar cannot.
 */
const secondaryLinks = [
  { label: 'Day Trips', href: '/day-trips' },
  { label: 'Airport Transfers', href: '/airport-transfers' },
  { label: 'Vehicle Hire', href: '/vehicle-hire' },
  { label: 'Destinations', href: '/destinations' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'About ROMARA', href: '/about' },
  { label: 'Guest Reviews', href: '/reviews' },
  { label: 'Travel Blog', href: '/blog' },
  { label: 'FAQs', href: '/faq' },
]

const isNavHidden = ref(false)
const openDropdownLabel = ref<string | null>(null)
const isScrolled = ref(false)
let lastScrollY = 0

function toggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
  if (isMobileMenuOpen.value) {
    isNavHidden.value = false
  }
}

function getScrollY() {
  const scrollingElement = document.scrollingElement || document.documentElement
  return scrollingElement ? scrollingElement.scrollTop : window.pageYOffset || window.scrollY || 0
}

let scrollScheduled = false

// Runs at most once per animation frame, and only writes a ref when its value
// actually changes — so scrolling doesn't thrash layout or re-render the nav.
function updateNavOnScroll() {
  scrollScheduled = false
  const currentScrollY = getScrollY()
  const delta = currentScrollY - lastScrollY

  const nextScrolled = currentScrollY > 8
  if (nextScrolled !== isScrolled.value) isScrolled.value = nextScrolled

  let nextHidden = isNavHidden.value
  if (currentScrollY <= 60 || isMobileMenuOpen.value) {
    nextHidden = false
  } else if (delta > 2) {
    nextHidden = true
  } else if (delta < -2) {
    nextHidden = false
  }
  if (nextHidden !== isNavHidden.value) isNavHidden.value = nextHidden

  lastScrollY = currentScrollY
}

function handleScroll() {
  if (scrollScheduled) return
  scrollScheduled = true
  requestAnimationFrame(updateNavOnScroll)
}

function handleTouchStart() {
  lastScrollY = getScrollY()
}

onMounted(() => {
  lastScrollY = getScrollY()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('touchstart', handleTouchStart, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('touchstart', handleTouchStart)
})

function isActiveLink(href: string) {
  if (href === '/') return route.path === '/'
  return route.path.startsWith(href)
}

function hasActiveChild(children?: { label: string; href: string }[]) {
  if (!children) return false
  return children.some(child => isActiveLink(child.href))
}

// A top-level nav item counts as active when you're on its own page OR on any
// page nested under its dropdown — so the parent stays marked from a child route.
function isNavItemActive(link: NavLink) {
  return isActiveLink(link.href) || hasActiveChild(link.children)
}
</script>

<template>
  <header class="left-0 right-0 z-40 fixed bg-white border-b transition-[top,opacity,box-shadow] duration-300 ease-out" :class="isScrolled ? 'border-transparent shadow-soft' : 'border-black/5'" :style="{ top: isNavHidden ? '-160px' : '0px', opacity: isNavHidden ? 0 : 1, pointerEvents: isNavHidden ? 'none' : 'auto' }">
    <!-- Contact Bar -->
    <div class="bg-romara-amber text-white">
      <div class="romara-container flex h-9 items-center justify-between text-xs sm:h-10">
        <div class="flex items-center gap-3.5 sm:gap-5">
          <a
            :href="`tel:${phone.replace(/\s/g, '')}`"
            class="group flex items-center gap-2 transition-colors duration-300 hover:text-romara-green-dark"
          >
            <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 transition-colors duration-300 group-hover:bg-romara-green-dark group-hover:text-white">
              <IconPhone class="h-3 w-3 [stroke-width:2.6]" />
            </span>
            <span class="font-medium text-white/85 transition-colors duration-300 group-hover:text-current">Call us</span>
            <span class="font-semibold tracking-wide text-white">{{ phone }}</span>
          </a>

          <span class="hidden h-3.5 w-px bg-white/30 sm:block" aria-hidden="true" />

          <a
            :href="`mailto:${email}`"
            class="group hidden items-center gap-2 transition-colors duration-300 hover:text-romara-green-dark sm:flex"
          >
            <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 transition-colors duration-300 group-hover:bg-romara-green-dark group-hover:text-white">
              <IconMail class="h-3 w-3 [stroke-width:2.6]" />
            </span>
            <span class="font-medium tracking-wide text-white">{{ email }}</span>
          </a>
        </div>

        <div class="flex items-center gap-3">
          <a
            v-for="social in socialLinks"
            :key="social.name"
            :href="social.href"
            target="_blank"
            rel="noopener"
            :aria-label="social.name"
            class="text-white hover:text-romara-green-dark"
          >
            <component :is="social.icon" class="h-4 w-4 [stroke-width:2.4]" />
          </a>
        </div>
      </div>
    </div>

    <!-- Navigation Bar -->
    <nav class="flex justify-between items-center gap-6 h-14 xl:h-20 romara-container">
      <a href="/" class="flex items-center gap-2.5 shrink-0">
        <img :src="logoSrc" alt="ROMARA logo" class="h-10 w-auto sm:h-16" />
        <span class="leading-tight">
          <span class="block font-logo text-xl font-bold tracking-[0.12em] text-romara-green sm:text-2xl">ROMARA</span>
          <span class="block text-[10px] font-bold tracking-[0.14em] text-romara-ink sm:text-xs">TOURS &amp; TRAVEL</span>
          <span class="block max-w-[13rem] text-[10px] font-semibold leading-tight text-romara-amber">Explore Kenya with Confidence</span>
        </span>
      </a>

      <ul class="hidden xl:flex items-center gap-x-5">
        <li v-for="(link, linkIndex) in navLinks" :key="link.label" class="group relative whitespace-nowrap">
          <button
            v-if="link.children"
            type="button"
            class="group relative flex items-center gap-1 py-2 font-semibold hover:text-romara-green text-xs uppercase tracking-wide"
            :class="isActiveLink(link.href) || hasActiveChild(link.children) ? 'text-romara-green' : 'text-romara-ink'"
            @mouseenter="openDropdownLabel = link.label"
            @mouseleave="openDropdownLabel = null"
          >
            <component
              :is="link.icon"
              class="h-[18px] w-[18px] shrink-0 text-romara-green/70 transition-all duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-romara-green"
              :class="(isActiveLink(link.href) || hasActiveChild(link.children)) ? 'text-romara-green' : ''"
            />
            {{ link.label }}
            <IconChevronDown class="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-180" />
          </button>

          <a
            v-else
            :href="link.href"
            class="group relative flex items-center gap-1 py-2 font-semibold hover:text-romara-green text-xs uppercase tracking-wide"
            :class="isActiveLink(link.href) ? 'text-romara-green' : 'text-romara-ink'"
          >
            <component
              :is="link.icon"
              class="h-[18px] w-[18px] shrink-0 text-romara-green/70 transition-all duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-romara-green"
              :class="isActiveLink(link.href) ? 'text-romara-green' : ''"
            />
            {{ link.label }}
          </a>

          <!-- Active marker: a full amber underline whenever this section — or a
               page nested under its dropdown — is the current route; a soft
               preview slides in on hover. -->
          <span
            aria-hidden="true"
            class="pointer-events-none absolute -bottom-1 left-1/2 h-[3px] -translate-x-1/2 rounded-full bg-romara-amber transition-all duration-300 ease-out-expo"
            :class="isNavItemActive(link) ? 'w-2/3 opacity-100' : 'w-0 opacity-0 group-hover:w-2/3 group-hover:opacity-50'"
          />

          <!-- Mega-menu: each item is clearly labelled with an icon and a short
               description so it's easy to scan and find. -->
          <div
            v-if="link.children"
            class="invisible absolute top-full mt-3 w-[30rem] max-w-[calc(100vw-3rem)] translate-y-2 rounded-2xl bg-white p-2 opacity-0 shadow-elevated ring-1 ring-romara-green/10 transition-all duration-300 ease-out-expo group-hover:visible group-hover:translate-y-0 group-hover:opacity-100"
            :class="linkIndex >= navLinks.length - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2'"
            @mouseenter="openDropdownLabel = link.label"
            @mouseleave="openDropdownLabel = null"
          >
            <div class="grid grid-cols-2 gap-1">
              <a
                v-for="child in link.children"
                :key="child.label"
                :href="child.href"
                class="group/item relative flex items-center gap-3.5 rounded-xl p-4"
              >
                <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-romara-amber/10 text-romara-amber">
                  <component :is="child.icon" class="h-5 w-5" />
                </span>
                <span class="font-heading text-[15px] font-semibold text-romara-green">{{ child.label }}</span>
                <!-- Amber line — hover preview + active-page identifier, matching the parent nav. -->
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute bottom-2 left-[4.5rem] h-[3px] rounded-full bg-romara-amber transition-all duration-300 ease-out-expo"
                  :class="isActiveLink(child.href) ? 'w-8 opacity-100' : 'w-0 opacity-0 group-hover/item:w-8 group-hover/item:opacity-60'"
                />
              </a>
            </div>
          </div>

        </li>
      </ul>

      <div class="hidden xl:block shrink-0">
        <BaseButton as="a" href="/book-now" variant="primary">Book Now</BaseButton>
      </div>

      <button
        type="button"
        class="flex shrink-0 items-center justify-center p-1 text-romara-green transition-colors duration-300 hover:text-romara-amber xl:hidden"
        aria-label="Open menu"
        @click="toggleMobileMenu"
      >
        <IconMenu class="h-7 w-7" />
      </button>
    </nav>

    <!-- Mobile menu — Teleported to <body> so it escapes the header's transform
         containing block and can truly fill the viewport (fixes the see-through bug). -->
    <Teleport to="body">
      <transition name="mm">
        <div v-if="isMobileMenuOpen" class="xl:hidden fixed inset-0 z-[60]">
          <!-- Drawer panel -->
          <!-- Full-screen sheet rather than a side drawer: on a phone a panel
               that leaves a sliver of page behind it reads as a website overlay,
               a full sheet reads as an app screen. -->
          <div class="mm-panel absolute inset-0 flex h-full w-full flex-col overflow-hidden bg-romara-cream text-romara-green">

            <!-- Header -->
            <div class="relative flex items-center justify-between border-b border-romara-green/10 px-6 py-5">
              <span class="flex items-center gap-2.5">
                <img :src="logoSrc" alt="ROMARA logo" class="h-11 w-auto" />
                <span class="leading-tight">
                  <span class="block font-logo text-xl font-bold tracking-[0.18em] text-romara-green">ROMARA</span>
                  <span class="block text-[9px] font-semibold tracking-[0.2em] text-romara-amber">TOURS &amp; TRAVEL</span>
                </span>
              </span>
              <button
                type="button"
                aria-label="Close menu"
                class="flex h-10 w-10 items-center justify-center rounded-full border border-romara-green/15 text-romara-green transition-colors hover:border-romara-amber hover:text-romara-amber"
                @click="toggleMobileMenu"
              >
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Secondary destinations only — Home / Safaris / Book / Vehicles /
                 Contact live in the bottom tab bar. Plain type, no icons, no
                 cards, no chevrons: eight links do not need decoration to be
                 understood, and the decoration was the noise. -->
            <nav class="relative flex-1 overflow-y-auto px-6 py-4">
              <ul>
                <li v-for="link in secondaryLinks" :key="link.href">
                  <a
                    :href="link.href"
                    class="block border-b border-romara-green/10 py-4 font-heading text-lg transition-colors active:text-romara-amber"
                    :class="isActiveLink(link.href) ? 'text-romara-amber' : 'text-romara-green'"
                    @click="toggleMobileMenu"
                  >
                    {{ link.label }}
                  </a>
                </li>
              </ul>
            </nav>

            <div
              class="relative px-6 pt-4"
              style="padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px))"
            >
              <a
                :href="`tel:${phone.replace(/\s/g, '')}`"
                class="inline-flex items-center gap-2.5 text-sm text-romara-ink/70 active:text-romara-amber"
              >
                <IconPhone class="h-4 w-4 text-romara-amber" />{{ phone }}
              </a>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </header>

</template>

<style scoped>
/* Mobile drawer: fade the backdrop, slide the panel in from the right. */
.mm-enter-active,
.mm-leave-active {
  transition: opacity 0.35s ease;
}
.mm-enter-from,
.mm-leave-to {
  opacity: 0;
}
.mm-enter-active .mm-panel,
.mm-leave-active .mm-panel {
  transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1);
}
.mm-enter-from .mm-panel,
.mm-leave-to .mm-panel {
  transform: translateX(100%);
}

/* Submenu expand */
.mm-sub-enter-active,
.mm-sub-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.mm-sub-enter-from,
.mm-sub-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>