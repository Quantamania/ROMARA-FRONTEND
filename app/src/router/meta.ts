import type { Router } from 'vue-router'

/**
 * Per-page <title>, meta description and Open Graph/Twitter titles.
 *
 * A tiny router-driven head manager so we don't pull in a full head library.
 * Keyed by route name; dynamic detail pages fall back to a sensible generic
 * and can refine document.title themselves once their data loads.
 */
const SITE = 'ROMARA Tours & Travel'
const ORIGIN = 'https://romaratours.com'
const DEFAULT_DESCRIPTION =
  'Unforgettable Kenyan safaris, day trips, beach holidays, vehicle hire and airport transfers, crafted by local experts.'

const PAGE_META: Record<string, { title?: string; description?: string }> = {
  home: { description: DEFAULT_DESCRIPTION },
  about: {
    title: 'About Us',
    description: 'Meet ROMARA Tours & Travel — Kenyan-owned safari specialists creating memorable African journeys since day one.',
  },
  'safari-packages': {
    title: 'Safari Packages',
    description: 'Browse curated multi-day Kenyan safari packages, from the Maasai Mara migration to Amboseli and Tsavo.',
  },
  'safari-package-detail': { title: 'Safari Package', description: 'Explore this ROMARA safari package — itinerary, inclusions and pricing.' },
  'day-trips': { title: 'Day Trips', description: 'Single-day safaris and excursions from Nairobi and the Kenyan coast.' },
  'day-trip-detail': { title: 'Day Trip', description: 'Explore this ROMARA day trip — highlights, timings and pricing.' },
  'airport-transfers': { title: 'Airport Transfers', description: 'Reliable, fixed-price airport transfers with flight tracking and a driver waiting at arrivals.' },
  'airport-transfers-book': { title: 'Book an Airport Transfer', description: 'Book your reliable airport transfer with ROMARA Tours & Travel.' },
  destinations: { title: 'Destinations', description: "Discover Kenya's best safari and beach destinations with ROMARA." },
  'destinations-directory': { title: 'Destinations', description: "Discover Kenya's best safari and beach destinations with ROMARA." },
  gallery: { title: 'Gallery', description: 'Photos from ROMARA safaris across Kenya — wildlife, landscapes and happy travellers.' },
  reviews: { title: 'Guest Reviews', description: 'Read what travellers say about their ROMARA safari experience.' },
  faq: { title: 'FAQs', description: 'Answers to common questions about booking, payments, safaris and travel in Kenya.' },
  blog: { title: 'Travel Blog', description: 'Safari tips, destination guides and travel inspiration from the ROMARA team.' },
  'blog-post': { title: 'Travel Blog', description: 'Safari tips, destination guides and travel inspiration from the ROMARA team.' },
  contact: { title: 'Contact Us', description: 'Get in touch with ROMARA Tours & Travel to plan your Kenyan adventure.' },
  booking: { title: 'Book Your Safari', description: 'Start your Kenyan adventure — book a safari with ROMARA Tours & Travel.' },
  'vehicle-hire': { title: 'Vehicle Hire', description: 'Hire a 4x4 safari Land Cruiser or van by route — all-inclusive of fuel, driver and park entry.' },
  pay: { title: 'Pay for Your Booking', description: 'Securely pay for your ROMARA booking with your reference.' },
  privacy: { title: 'Privacy Policy', description: 'How ROMARA Tours & Travel collects, uses and protects your personal data.' },
  terms: { title: 'Terms & Conditions', description: 'The terms and conditions for booking with ROMARA Tours & Travel.' },
  'not-found': { title: 'Page Not Found', description: 'The page you were looking for could not be found.' },
}

function upsertMeta(key: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function installPageMeta(router: Router) {
  router.afterEach((to) => {
    const meta = PAGE_META[to.name as string] ?? {}
    const title = meta.title ? `${meta.title} · ${SITE}` : SITE
    const description = meta.description ?? DEFAULT_DESCRIPTION

    document.title = title
    upsertMeta('description', description)
    upsertMeta('og:title', title, 'property')
    upsertMeta('og:description', description, 'property')
    upsertMeta('og:url', ORIGIN + to.path, 'property')
    upsertMeta('twitter:title', title)
    upsertMeta('twitter:description', description)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = ORIGIN + to.path
  })
}
