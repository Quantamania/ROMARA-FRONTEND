<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/shared/api/supabaseClient'
import SlideOver from '@/admin/components/SlideOver.vue'
import ConfirmDeleteButton from '@/admin/components/ConfirmDeleteButton.vue'
import { fleetByKey, type FleetKey } from '@/data/fleet'

const items = ref<any[]>([])
const drawerOpen = ref(false)
const active = ref<any>(null)
const saving = ref(false)
const busyId = ref<number | null>(null)
const error = ref('')

const filter = ref<'all' | 'new' | 'completed'>('all')

// Midnight today — a pickup scheduled for today still counts as upcoming.
const today = new Date()
today.setHours(0, 0, 0, 0)

/** The form stores a FleetKey; show the showroom name the customer saw. */
function vehicleName(key: string) {
  return fleetByKey[key as FleetKey]?.name ?? key
}

function shortDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function isPast(iso: string | null) {
  return !!iso && new Date(iso) < today
}

// Status dropdowns are tinted by state: amber while it still needs action,
// green once settled, grey when cancelled.
function statusTint(status: string) {
  if (status === 'cancelled') return 'bg-romara-ink/5'
  if (status === 'confirmed' || status === 'completed') return 'bg-romara-green/10'
  return 'bg-romara-amber/15' // new, quoted
}

async function load() {
  const { data, error: err } = await supabase
    .from('vehicle_hire_requests')
    .select('*')
    .order('created_at', { ascending: false })

  if (err) {
    error.value = err.message
    return
  }
  error.value = ''
  items.value = (data || []).map((row) => ({ ...row, vehicle_name: vehicleName(row.vehicle) }))
}
onMounted(load)

const counts = computed(() => ({
  all: items.value.length,
  new: items.value.filter((i) => i.status === 'new').length,
  completed: items.value.filter((i) => i.status === 'completed').length,
}))

const overdue = computed(() =>
  items.value.filter((i) => i.status === 'new' && isPast(i.pickup_date)).length,
)

const tabs = computed(() => [
  { key: 'all' as const, label: 'All', count: counts.value.all },
  { key: 'new' as const, label: 'New', count: counts.value.new },
  { key: 'completed' as const, label: 'Completed', count: counts.value.completed },
])

const filtered = computed(() =>
  filter.value === 'all' ? items.value : items.value.filter((i) => i.status === filter.value),
)

// Each request lands in the first matching bucket. Overdue-but-still-new is
// pulled out so it reads as a to-do rather than hiding among future pickups.
const groups = computed(() => {
  const upcoming: any[] = []
  const passedNew: any[] = []
  const completed: any[] = []
  const cancelled: any[] = []
  for (const i of filtered.value) {
    if (i.status === 'completed') completed.push(i)
    else if (i.status === 'cancelled') cancelled.push(i)
    else if (i.status === 'new' && isPast(i.pickup_date)) passedNew.push(i)
    else upcoming.push(i)
  }
  return [
    { key: 'upcoming', label: 'Upcoming', rows: upcoming },
    { key: 'passed', label: 'Pickup date passed, still new', rows: passedNew },
    { key: 'completed', label: 'Completed', rows: completed },
    { key: 'cancelled', label: 'Cancelled', rows: cancelled },
  ].filter((g) => g.rows.length)
})

function openRow(row: any) {
  active.value = { ...row }
  drawerOpen.value = true
}

/** Rough guide only — the admin still types the figure they quote. */
const suggestedQuote = computed(() => {
  if (!active.value) return null
  const vehicle = fleetByKey[active.value.vehicle as FleetKey]
  if (!vehicle) return null

  const start = new Date(active.value.pickup_date)
  const end = active.value.return_date ? new Date(active.value.return_date) : start
  const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1)

  const chauffeur = active.value.driver_option === 'chauffeur' ? 3500 * days : 0
  return { days, total: vehicle.dailyRate * days + chauffeur }
})

/** Update a single request's status — used by both the inline select and the drawer. */
async function updateStatus(id: number, status: string) {
  busyId.value = id
  saving.value = true
  const { error: err } = await supabase.from('vehicle_hire_requests').update({ status }).eq('id', id)
  saving.value = false
  busyId.value = null
  if (err) {
    error.value = err.message
    return
  }
  if (active.value?.id === id) active.value.status = status
  await load()
}

async function saveDetails() {
  if (!active.value) return
  saving.value = true
  const { error: err } = await supabase
    .from('vehicle_hire_requests')
    .update({
      quoted_amount: active.value.quoted_amount === '' ? null : active.value.quoted_amount,
      admin_notes: active.value.admin_notes,
    })
    .eq('id', active.value.id)
  saving.value = false
  if (err) {
    error.value = err.message
    return
  }
  await load()
}

const deleting = ref(false)
async function remove() {
  if (!active.value) return
  deleting.value = true
  const id = active.value.id
  const { data, error: err } = await supabase.from('vehicle_hire_requests').delete().eq('id', id).select('id')
  deleting.value = false
  if (err) { error.value = err.message; return }
  if (!data || data.length === 0) {
    error.value = 'Nothing was deleted — your account may not have permission to delete these requests.'
    return
  }
  items.value = items.value.filter((i) => i.id !== id)
  drawerOpen.value = false
}
</script>

<template>
  <div>
    <h1 class="admin-title !mb-1">Vehicle hire</h1>
    <p class="mt-1 text-sm text-romara-ink-soft">
      <template v-if="counts.new">
        {{ counts.new }} new request{{ counts.new === 1 ? '' : 's' }}.<template v-if="overdue">
        {{ overdue }} {{ overdue === 1 ? 'is' : 'are' }} past their pickup date.</template>
      </template>
      <template v-else-if="counts.all">No new requests waiting.</template>
      <template v-else>No vehicle hire requests yet.</template>
    </p>

    <p v-if="error" class="mt-4 admin-notice">{{ error }}</p>

    <!-- Filter tabs -->
    <div class="mt-6 flex flex-wrap gap-3">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors"
        :class="filter === tab.key
          ? 'bg-romara-ink text-white'
          : 'border border-romara-ink/15 bg-white text-romara-ink hover:border-romara-ink/30'"
        @click="filter = tab.key"
      >
        {{ tab.label }} {{ tab.count }}
      </button>
    </div>

    <p v-if="!filtered.length" class="mt-6 admin-card px-5 py-8 text-center text-sm text-romara-ink-soft">
      No vehicle hire requests in this view.
    </p>

    <div v-else class="mt-6 space-y-7">
      <section v-for="g in groups" :key="g.key" class="admin-card overflow-hidden">
        <!-- Group title -->
        <p class="px-5 py-4 text-lg font-bold text-romara-ink sm:px-6">{{ g.label }}</p>

        <div class="divide-y divide-romara-ink/10 border-t border-romara-ink/10">
          <!-- Column headers (desktop only) -->
          <div class="hidden gap-4 px-5 py-2.5 sm:px-6 lg:grid lg:grid-cols-[1.4fr_1.2fr_1fr_12rem] lg:items-center">
            <p class="text-sm font-semibold text-romara-ink/50">From</p>
            <p class="text-sm font-semibold text-romara-ink/50">Vehicle</p>
            <p class="text-sm font-semibold text-romara-ink/50">Pickup</p>
            <p class="text-sm font-semibold text-romara-ink/50">Status</p>
          </div>

          <button
            v-for="row in g.rows"
            :key="row.id"
            type="button"
            class="grid w-full gap-x-4 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-romara-cream/60 sm:px-6 lg:grid-cols-[1.4fr_1.2fr_1fr_12rem] lg:items-center"
            @click="openRow(row)"
          >
            <div class="min-w-0">
              <p class="mb-0.5 text-xs text-romara-ink-soft lg:hidden">From</p>
              <p class="truncate font-semibold text-romara-ink">{{ row.full_name }}</p>
            </div>
            <div class="min-w-0">
              <p class="mb-0.5 text-xs text-romara-ink-soft lg:hidden">Vehicle</p>
              <p class="truncate text-sm text-romara-ink">{{ row.vehicle_name }}</p>
            </div>
            <div>
              <p class="mb-0.5 text-xs text-romara-ink-soft lg:hidden">Pickup</p>
              <p class="text-sm text-romara-ink">{{ shortDate(row.pickup_date) }}</p>
            </div>
            <div @click.stop>
              <p class="mb-0.5 text-xs text-romara-ink-soft lg:hidden">Status</p>
              <select
                class="w-full rounded-card border border-romara-ink/15 py-2 pl-3 text-sm font-semibold text-romara-ink transition-colors focus:border-romara-amber focus:outline-none disabled:opacity-50"
                :class="statusTint(row.status)"
                :value="row.status"
                :disabled="busyId === row.id"
                @change="updateStatus(row.id, ($event.target as HTMLSelectElement).value)"
              >
                <option value="new">New</option>
                <option value="quoted">Quoted</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </button>
        </div>
      </section>
    </div>

    <SlideOver :open="drawerOpen" title="Vehicle Hire Request" @close="drawerOpen = false">
      <div v-if="active" class="space-y-4">
        <div>
          <p class="admin-eyebrow">Reference</p>
          <p class="font-medium text-romara-ink">{{ active.booking_reference }}</p>
        </div>

        <div>
          <p class="admin-eyebrow">From</p>
          <p class="font-medium text-romara-ink">{{ active.full_name }}</p>
          <a :href="`mailto:${active.email}`" class="block text-romara-amber hover:underline">{{ active.email }}</a>
          <a :href="`tel:${active.phone}`" class="text-romara-amber hover:underline">{{ active.phone }}</a>
        </div>

        <div>
          <p class="admin-eyebrow">Vehicle</p>
          <p class="text-romara-ink">{{ vehicleName(active.vehicle) }}</p>
          <p class="capitalize text-romara-ink">{{ active.driver_option }}</p>
          <p class="text-romara-ink">{{ active.passengers }} passengers</p>
        </div>

        <div>
          <p class="admin-eyebrow">Dates</p>
          <p class="text-romara-ink">
            {{ shortDate(active.pickup_date) }}<span v-if="active.return_date"> → {{ shortDate(active.return_date) }}</span>
          </p>
          <p v-if="suggestedQuote" class="text-sm text-romara-ink/60">
            {{ suggestedQuote.days }} day<span v-if="suggestedQuote.days > 1">s</span>
            · guide price KES {{ suggestedQuote.total.toLocaleString() }}
          </p>
        </div>

        <div>
          <p class="admin-eyebrow">Pickup / drop-off</p>
          <p class="text-romara-ink">{{ active.pickup_location }}</p>
          <p class="text-romara-ink">{{ active.dropoff_location || active.pickup_location }}</p>
        </div>

        <div v-if="active.purpose">
          <p class="admin-eyebrow">Purpose</p>
          <p class="whitespace-pre-wrap text-romara-ink">{{ active.purpose }}</p>
        </div>

        <div v-if="active.additional_requests">
          <p class="admin-eyebrow">Additional requests</p>
          <p class="whitespace-pre-wrap text-romara-ink">{{ active.additional_requests }}</p>
        </div>

        <div class="space-y-3 border-t border-romara-ink/10 pt-3">
          <div>
            <label class="admin-eyebrow mb-1 block" for="quoted-amount">Quoted amount (KES)</label>
            <input id="quoted-amount" v-model="active.quoted_amount" type="number" min="0" class="admin-input" placeholder="e.g. 45000" />
          </div>
          <div>
            <label class="admin-eyebrow mb-1 block" for="admin-notes">Internal notes</label>
            <textarea id="admin-notes" v-model="active.admin_notes" rows="3" class="admin-input" placeholder="Not shown to the customer" />
          </div>
          <button class="admin-btn-ghost w-full" :disabled="saving" @click="saveDetails">
            {{ saving ? 'Saving…' : 'Save quote & notes' }}
          </button>
        </div>

        <div class="grid grid-cols-2 gap-2 border-t border-romara-ink/10 pt-3">
          <button class="admin-btn" :disabled="saving || active.status === 'quoted'" @click="updateStatus(active.id, 'quoted')">Mark quoted</button>
          <button class="admin-btn-confirm" :disabled="saving || active.status === 'confirmed'" @click="updateStatus(active.id, 'confirmed')">Confirm</button>
          <button class="admin-btn-ghost" :disabled="saving || active.status === 'completed'" @click="updateStatus(active.id, 'completed')">Complete</button>
          <button class="admin-btn-ghost" :disabled="saving || active.status === 'cancelled'" @click="updateStatus(active.id, 'cancelled')">Cancel</button>
        </div>

        <div class="border-t border-romara-ink/10 pt-3">
          <ConfirmDeleteButton label="Delete this vehicle hire request" :busy="deleting" @confirm="remove" />
        </div>
      </div>
    </SlideOver>
  </div>
</template>
