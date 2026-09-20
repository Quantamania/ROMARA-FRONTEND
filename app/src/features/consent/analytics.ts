/**
 * Cookie consent + analytics loader.
 *
 * Analytics (Google Analytics 4) loads ONLY when:
 *   1. a measurement id is configured via VITE_GA_ID, and
 *   2. the visitor has accepted cookies.
 * With no id configured, nothing loads — safe for staging/preview.
 * Set VITE_GA_ID=G-XXXXXXXXXX in the production environment to enable it.
 */
const STORAGE_KEY = 'romara-cookie-consent'
export type ConsentValue = 'accepted' | 'declined'

export function getConsent(): ConsentValue | null {
  try {
    return localStorage.getItem(STORAGE_KEY) as ConsentValue | null
  } catch {
    return null
  }
}

export function setConsent(value: ConsentValue) {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    /* storage unavailable (private mode) — consent simply isn't remembered */
  }
}

let loaded = false

export function loadAnalytics() {
  if (loaded) return
  const id = import.meta.env.VITE_GA_ID as string | undefined
  if (!id) return
  loaded = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
  document.head.appendChild(script)

  const w = window as unknown as { dataLayer: unknown[]; gtag: (...args: unknown[]) => void }
  w.dataLayer = w.dataLayer || []
  w.gtag = function gtag(...args: unknown[]) {
    w.dataLayer.push(args)
  }
  w.gtag('js', new Date())
  w.gtag('config', id, { anonymize_ip: true })
}
