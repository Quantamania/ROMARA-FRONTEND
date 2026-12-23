<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { supabase } from '@/shared/api/supabaseClient'
import { useAdminAuth } from '@/admin/composables/useAdminAuth'

defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()
const route = useRoute()
const { canAny } = useAdminAuth()

interface NavItem {
  to: string
  label: string
  /** Only the dashboard matches on an exact path; the rest match by prefix. */
  exact?: boolean
  /** Roles that see this item. Omitted means every admin does. */
  roles?: string[]
  /** Key into the live counts, for the "new items" number. */
  countKey?: string
}

// Grouped so the panel reads as a workflow: what came in, what the public site
// shows, and the money & account settings.
const groups: { label: string; items: NavItem[] }[] = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', exact: true }],
  },
  {
    label: 'Enquiries and bookings',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', roles: ['owner','manager','finance'], countKey: 'newEnquiries' },
      { to: '/admin/bookings', label: 'Bookings', roles: ['owner','manager','finance'] },
      { to: '/admin/booking-requests', label: 'Booking requests', roles: ['owner','manager','finance'], countKey: 'newBookingRequests' },
      { to: '/admin/transfers', label: 'Airport transfers', roles: ['owner','manager','finance'], countKey: 'newTransfers' },
      { to: '/admin/vehicle-hire', label: 'Vehicle hire', roles: ['owner','manager','finance'], countKey: 'newVehicleHire' },
    ],
  },
  {
    label: 'Website content',
    items: [
      { to: '/admin/tours', label: 'Tour packages' },
      { to: '/admin/blog', label: 'Blog' },
      { to: '/admin/testimonials', label: 'Testimonials' },
      { to: '/admin/promotions', label: 'Promotions' },
    ],
  },
  {
    label: 'Money and settings',
    items: [
      { to: '/admin/payments', label: 'Payments', roles: ['owner','manager','finance'] },
      { to: '/admin/settings', label: 'My profile' },
      { to: '/admin/team', label: 'Admin team', roles: ['owner'] },
    ],
  },
]

// Items a role cannot use are hidden, and a group with nothing left disappears
// with them. The database still refuses the action either way.
const visibleGroups = computed(() =>
  groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.roles || canAny(...i.roles)) }))
    .filter((g) => g.items.length > 0),
)

function isActive(path: string, exact?: boolean) {
  return exact ? route.path === path : route.path.startsWith(path)
}

// Live "new items" counts, from the same RPC the dashboard uses.
const counts = ref<Record<string, number>>({})
onMounted(async () => {
  const { data } = await supabase.rpc('admin_dashboard_counts')
  if (!data) return
  counts.value = {
    newEnquiries: data.new_enquiries ?? 0,
    newBookingRequests: data.new_booking_requests ?? 0,
    newTransfers: data.new_transfers ?? 0,
    newVehicleHire: data.new_vehicle_hire ?? 0,
  }
})
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-30 bg-romara-green-dark/50 backdrop-blur-[2px] lg:hidden"
    @click="$emit('close')"
  />
  <aside
    class="fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0 flex flex-col
           bg-green-fade text-romara-cream border-r border-black/20
           transition-transform duration-200 ease-out-expo lg:translate-x-0"
    :class="open ? 'translate-x-0' : '-translate-x-full'"
  >
    <!-- Wordmark -->
    <div class="px-5 pb-5 pt-5">
      <p class="font-logo text-2xl font-bold leading-none text-romara-cream">ROMARA</p>
      <p class="mt-1.5 text-xs text-romara-cream/45">Content manager</p>
    </div>

    <nav class="flex-1 space-y-4 overflow-y-auto px-3 pb-3 [scrollbar-width:thin]">
      <div v-for="group in visibleGroups" :key="group.label">
        <p class="mb-1.5 px-3 text-[0.62rem] font-semibold uppercase tracking-widest2 text-romara-cream/35">
          {{ group.label }}
        </p>
        <div class="space-y-0.5">
          <RouterLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="flex items-center justify-between gap-2 rounded-card px-3 py-2.5 text-sm transition-colors
                   focus-visible:outline focus-visible:outline-2 focus-visible:outline-romara-amber"
            :class="isActive(item.to, item.exact)
              ? 'bg-romara-amber font-semibold text-romara-green-dark'
              : 'font-medium text-romara-cream/80 hover:bg-white/[0.07] hover:text-romara-cream'"
            @click="$emit('close')"
          >
            <span>{{ item.label }}</span>
            <span
              v-if="item.countKey && counts[item.countKey]"
              class="text-sm font-semibold"
              :class="isActive(item.to, item.exact) ? 'text-romara-green-dark' : 'text-romara-cream'"
            >
              {{ counts[item.countKey] }}
            </span>
          </RouterLink>
        </div>
      </div>
    </nav>

    <div class="border-t border-white/10 px-5 py-3.5">
      <a href="/" class="text-sm text-romara-cream/70 underline underline-offset-2 transition-colors hover:text-romara-amber">
        Back to live site
      </a>
    </div>
  </aside>
</template>
