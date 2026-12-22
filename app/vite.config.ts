import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * Refuses to produce a build that cannot reach its own database.
 *
 * supabaseClient.ts falls back to placeholder credentials when these are
 * missing, which keeps the dev server usable but is the wrong behaviour for a
 * deployable artifact: the site renders, so the deploy looks green, while tours
 * and blog posts quietly serve stale bundled JSON, admin login cannot
 * authenticate, and every form fails. A silent half-working deploy is harder to
 * diagnose than a failed one, so fail here instead — on Vercel this surfaces as
 * a red build with the variable named, rather than a live site that is subtly
 * wrong.
 *
 * Only on `build`. `vite dev` stays usable without configuration.
 */
function assertDeployableEnv(mode: string) {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const missing = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'].filter((k) => !env[k])

  if (missing.length > 0) {
    throw new Error(
      `\n\nBuild stopped: missing ${missing.join(' and ')}.\n\n` +
        `The build would otherwise succeed and deploy a site that cannot reach\n` +
        `Supabase — stale content, broken admin login, failing forms.\n\n` +
        `Vercel:  Settings → Environment Variables (Production + Preview)\n` +
        `Local:   copy app/.env.example to app/.env and fill it in\n`,
    )
  }
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build') assertDeployableEnv(mode)

  return {
    plugins: [
      vue(),
      VitePWA({
        registerType: 'autoUpdate',
        // The manifest already exists as a static file, so let it stay the source
        // of truth rather than having the plugin emit a competing one.
        manifest: false,
        includeAssets: ['logoicon.png', 'icons/*.png'],
        workbox: {
          // The app shell. Anything not matched below falls back to index.html,
          // which is what lets a hard refresh work offline on a client-routed SPA.
          globPatterns: ['**/*.{js,css,html,woff2}'],
          navigateFallback: '/index.html',
          // The admin panel is useless offline — it only ever shows live data —
          // and caching it would bloat every visitor's cache for nothing.
          navigateFallbackDenylist: [/^\/admin/],
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              // Photography is the bulk of this site's weight and rarely changes.
              urlPattern: /\.(?:png|jpg|jpeg|webp|svg|gif|avif)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'romara-images',
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
              handler: 'CacheFirst',
              options: {
                cacheName: 'romara-fonts',
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              // Tours, blog posts and testimonials: show the last known copy
              // instantly, then refresh in the background. Stale content beats an
              // error page when someone is on a weak connection in the bush.
              urlPattern: /\/rest\/v1\/(tour_packages|blog_posts|testimonials)/,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'romara-content',
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              // Never cache anything that moves money or takes a submission —
              // a replayed payment or a silently-cached booking would be worse
              // than an honest failure.
              // rpc/ is in the list because book_tour_seats, submit_vehicle_hire
              // and lookup_payable all live there. Workbox does not cache POSTs,
              // so this is belt and braces — but the rule should say what it means.
              urlPattern: /\/(functions\/v1|rest\/v1\/(rpc|payments|bookings|enquiries|booking_requests|transfer_bookings|vehicle_hire_requests))/,
              handler: 'NetworkOnly',
            },
          ],
        },
        devOptions: { enabled: false },
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
