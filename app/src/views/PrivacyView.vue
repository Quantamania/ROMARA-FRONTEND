<script setup lang="ts">
import Breadcrumbs from '@/components/ui/Breadcrumbs.vue'

const updated = 'September 2026'
</script>

<template>
  <!-- Hero -->
  <section class="bg-romara-green text-white">
    <div class="romara-container py-12 sm:py-16">
      <Breadcrumbs :items="[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]" />
      <h1 class="mt-5 font-heading text-display-sm font-semibold text-balance">Privacy Policy</h1>
      <p class="mt-3 text-sm text-white/70">Last updated: {{ updated }}</p>
    </div>
  </section>

  <!-- Body -->
  <section class="section-y bg-white">
    <div class="romara-container">
      <div class="legal-prose mx-auto max-w-3xl">
        <p class="rounded-card border border-romara-amber/30 bg-romara-amber/[0.06] p-4 text-sm text-romara-ink-soft">
          This policy is a starting template. Please have it reviewed against your actual data
          practices and local law (including Kenya's Data Protection Act, 2019) before publishing.
        </p>

        <p>
          ROMARA Tours &amp; Travel ("we", "us", "our") respects your privacy. This policy explains
          what personal information we collect when you use our website and services, how we use it,
          and the choices you have.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li><strong>Details you give us</strong> — name, email, phone number and trip details when you make an enquiry, booking, vehicle-hire request or newsletter sign-up.</li>
          <li><strong>Usage data</strong> — pages visited and basic device/browser information collected through cookies and analytics.</li>
        </ul>

        <h2>How we use your information</h2>
        <ul>
          <li>To respond to enquiries and prepare quotes.</li>
          <li>To process and confirm bookings, transfers and vehicle hire.</li>
          <li>To send you updates or offers you have opted in to (you can unsubscribe any time).</li>
          <li>To improve our website and services.</li>
        </ul>

        <h2>Cookies</h2>
        <p>
          We use essential cookies to run the site and, with your consent, analytics cookies to
          understand how it is used. You can accept or decline non-essential cookies via the banner,
          and manage cookies in your browser settings.
        </p>

        <h2>Sharing your information</h2>
        <p>
          We do not sell your personal data. We share it only with service providers who help us
          operate (for example payment and hosting providers) and where required by law.
        </p>

        <h2>Your rights</h2>
        <p>
          You may request access to, correction of, or deletion of your personal data, and object to
          certain processing. To exercise these rights, contact us using the details below.
        </p>

        <h2>Contact us</h2>
        <p>
          ROMARA Tours &amp; Travel<br />
          Ngong Road, Nairobi, Kenya<br />
          Email: <a href="mailto:info@romaratours.com">info@romaratours.com</a><br />
          Phone: <a href="tel:+254780389444">+254 780 389 444</a>
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.legal-prose :deep(h2) {
  margin-top: 2.25rem;
  margin-bottom: 0.75rem;
  font-family: theme('fontFamily.heading', sans-serif);
  font-size: 1.35rem;
  font-weight: 600;
  color: theme('colors.romara.green');
}
.legal-prose :deep(p),
.legal-prose :deep(li) {
  color: theme('colors.romara.ink-soft', #55605a);
  line-height: 1.8;
}
.legal-prose > :deep(p) {
  margin-top: 1rem;
}
.legal-prose :deep(ul) {
  margin-top: 0.75rem;
  list-style: disc;
  padding-left: 1.25rem;
}
.legal-prose :deep(li) {
  margin-top: 0.4rem;
}
.legal-prose :deep(a) {
  color: theme('colors.romara.green');
  font-weight: 600;
  text-decoration: underline;
}
.legal-prose :deep(a:hover) {
  color: theme('colors.romara.amber');
}
</style>
