<script setup lang="ts">
import Breadcrumbs from '@/components/ui/Breadcrumbs.vue'

const updated = 'September 2026'
</script>

<template>
  <!-- Hero -->
  <section class="bg-romara-green text-white">
    <div class="romara-container py-12 sm:py-16">
      <Breadcrumbs :items="[{ label: 'Home', to: '/' }, { label: 'Terms & Conditions' }]" />
      <h1 class="mt-5 font-heading text-display-sm font-semibold text-balance">Terms &amp; Conditions</h1>
      <p class="mt-3 text-sm text-white/70">Last updated: {{ updated }}</p>
    </div>
  </section>

  <!-- Body -->
  <section class="section-y bg-white">
    <div class="romara-container">
      <div class="legal-prose mx-auto max-w-3xl">
        <p class="rounded-card border border-romara-amber/30 bg-romara-amber/[0.06] p-4 text-sm text-romara-ink-soft">
          This is a starting template. Please have it reviewed by a legal professional and tailored to
          your actual booking, payment and cancellation policies before publishing.
        </p>

        <p>
          These terms govern your use of the ROMARA Tours &amp; Travel website and the booking of our
          tours, transfers and vehicle-hire services. By making an enquiry or booking, you agree to
          these terms.
        </p>

        <h2>Bookings &amp; quotes</h2>
        <p>
          Prices shown are indicative averages and are confirmed by a consultant before your booking is
          finalised. A booking is confirmed only once we have acknowledged it and any required deposit
          has been received.
        </p>

        <h2>Payments</h2>
        <p>
          Payment terms and accepted methods are confirmed at the time of booking. Vehicle-hire and
          quote-based services are charged only after a consultant has confirmed the final rate.
        </p>

        <h2>Cancellations &amp; changes</h2>
        <p>
          Cancellation and amendment terms depend on the service and how close to the travel date the
          change is made. Specific terms are provided with your booking confirmation.
        </p>

        <h2>Your responsibilities</h2>
        <ul>
          <li>Provide accurate traveller and contact details.</li>
          <li>Hold valid travel documents, visas and insurance where required.</li>
          <li>Follow the guidance of guides and drivers for your safety.</li>
        </ul>

        <h2>Liability</h2>
        <p>
          We take great care in arranging your travel, but we are not liable for events beyond our
          reasonable control. Nothing in these terms limits liability that cannot be limited by law.
        </p>

        <h2>Contact us</h2>
        <p>
          ROMARA Tours &amp; Travel<br />
          Ngong Road, Nairobi, Kenya<br />
          Email: <a href="mailto:info@romaratours.com">info@romaratours.com</a><br />
          Phone: <a href="tel:+254700123456">+254 700 123 456</a>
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
