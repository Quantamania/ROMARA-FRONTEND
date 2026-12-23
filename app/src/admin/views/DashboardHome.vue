<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { supabase } from '@/shared/api/supabaseClient'
import { useAdminAuth } from '@/admin/composables/useAdminAuth'

const { adminName } = useAdminAuth()
const firstName = computed(() => (adminName.value || '').trim().split(/\s+/)[0] || '')

const counts = ref({
  tours: 0,
  newBookingRequests: 0,
  newEnquiries: 0,
  newVehicleHire: 0,
  newTransfers: 0,
  pendingTestimonials: 0,
})
const revenue = ref(0)

onMounted(async () => {
  const { data, error } = await supabase.rpc('admin_dashboard_counts')
  if (error || !data) return
  counts.value = {
    tours: data.published_tours ?? 0,
    newBookingRequests: data.new_booking_requests ?? 0,
    newEnquiries: data.new_enquiries ?? 0,
    newVehicleHire: data.new_vehicle_hire ?? 0,
    newTransfers: data.new_transfers ?? 0,
    pendingTestimonials: data.unfeatured_testimonials ?? 0,
  }
  revenue.value = Number(data.revenue_kes) || 0
})

// The reply queue — each with a count, a plain-English line and where Review goes.
const queue = computed(() => [
  { label: 'Booking requests', desc: 'Travellers asking to book a tour', count: counts.value.newBookingRequests, to: '/admin/booking-requests' },
  { label: 'Vehicle hire', desc: 'Requests to hire a vehicle', count: counts.value.newVehicleHire, to: '/admin/vehicle-hire' },
  { label: 'Airport transfers', desc: 'Pick-ups and drop-offs to confirm', count: counts.value.newTransfers, to: '/admin/transfers' },
  { label: 'Enquiries', desc: 'General questions from the website', count: counts.value.newEnquiries, to: '/admin/enquiries' },
])

const totalNew = computed(() => queue.value.reduce((sum, row) => sum + row.count, 0))
const maxCount = computed(() => Math.max(1, ...queue.value.map((row) => row.count)))
</script>

<template>
  <div>
    <!-- Welcome header -->
    <div class="mb-7">
      <h1 class="admin-title !mb-1">Welcome back{{ firstName ? `, ${firstName}` : '' }}</h1>
      <p class="mt-1 text-sm text-romara-ink-soft">
        {{ totalNew }} new request{{ totalNew === 1 ? '' : 's' }} {{ totalNew === 1 ? 'is' : 'are' }} waiting for you.
      </p>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <!-- Needs your reply -->
      <div class="admin-card p-6 sm:p-7">
        <h2 class="mb-5 text-xl font-bold text-romara-ink">Needs your reply</h2>
        <div class="divide-y divide-romara-ink/10">
          <RouterLink
            v-for="row in queue"
            :key="row.label"
            :to="row.to"
            class="group flex items-center gap-4 py-4 first:pt-0 last:pb-0 sm:gap-5"
          >
            <span class="w-12 shrink-0 font-heading text-4xl font-bold leading-none text-romara-ink">{{ row.count }}</span>
            <div class="min-w-0 flex-1">
              <p class="font-medium text-romara-ink">{{ row.label }}</p>
              <p class="text-sm text-romara-ink-soft">{{ row.desc }}</p>
              <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-romara-ink/5">
                <div class="h-full rounded-full bg-romara-amber transition-all" :style="{ width: `${(row.count / maxCount) * 100}%` }" />
              </div>
            </div>
            <span class="shrink-0 rounded-card border border-romara-ink/10 px-4 py-2 text-sm font-medium text-romara-ink transition-colors group-hover:border-romara-amber group-hover:text-romara-amber">
              Review
            </span>
          </RouterLink>
        </div>
      </div>

      <!-- Aside -->
      <div class="space-y-6">
        <!-- Collected to date -->
        <div class="rounded-card bg-romara-green-dark p-6 text-white">
          <p class="text-sm text-white/60">Collected to date</p>
          <p class="mt-1 font-heading text-5xl font-bold">KES {{ revenue.toLocaleString() }}</p>
          <p class="mt-2 text-sm text-white/60">
            {{ revenue > 0 ? 'Total payments received to date.' : 'No payments recorded yet.' }}
          </p>
        </div>

        <!-- Website content -->
        <div class="admin-card p-6 sm:p-7">
          <h2 class="mb-4 text-xl font-bold text-romara-ink">Website content</h2>

          <div class="divide-y divide-romara-ink/10">
            <div class="flex items-center justify-between gap-3 py-4 first:pt-0">
              <p class="flex items-center gap-2.5 text-romara-ink"><span class="font-heading text-2xl font-bold">{{ counts.tours }}</span>Tour packages</p>
              <RouterLink to="/admin/tours" class="text-sm font-semibold text-romara-amber underline underline-offset-2 hover:text-romara-amber-dark">Manage</RouterLink>
            </div>
            <div class="flex items-center justify-between gap-3 py-4">
              <p class="flex items-center gap-2.5 text-romara-ink"><span class="font-heading text-2xl font-bold">{{ counts.pendingTestimonials }}</span>Testimonials to feature</p>
              <RouterLink to="/admin/testimonials" class="text-sm font-semibold text-romara-amber underline underline-offset-2 hover:text-romara-amber-dark">View</RouterLink>
            </div>
          </div>

          <div class="mt-5 space-y-2.5">
            <RouterLink
              to="/admin/tours/new"
              class="block w-full rounded-card bg-romara-amber px-4 py-3 text-center text-sm font-semibold text-romara-green-dark transition-colors hover:bg-romara-amber/90"
            >
              Add tour package
            </RouterLink>
            <RouterLink
              to="/admin/blog"
              class="block w-full rounded-card border border-romara-ink/15 bg-white px-4 py-3 text-center text-sm font-semibold text-romara-ink transition-colors hover:border-romara-ink/30"
            >
              Write blog post
            </RouterLink>
            <RouterLink
              to="/admin/promotions"
              class="block w-full rounded-card border border-romara-ink/15 bg-white px-4 py-3 text-center text-sm font-semibold text-romara-ink transition-colors hover:border-romara-ink/30"
            >
              Add promotion
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
