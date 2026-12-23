<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/shared/api/supabaseClient'
import ConfirmDeleteButton from '@/admin/components/ConfirmDeleteButton.vue'

const items = ref<any[]>([])
const errorMessage = ref('')
const busyId = ref<number | null>(null)
const deletingId = ref<number | null>(null)

const filter = ref<'all' | 'pending' | 'confirmed' | 'cancelled'>('all')

// Midnight today — so a trip whose last day is today still counts as current.
const today = new Date()
today.setHours(0, 0, 0, 0)

function money(amount: number | null) {
  return `KES ${new Intl.NumberFormat('en-KE').format(Number(amount ?? 0))}`
}

function shortDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function isPast(iso: string | null) {
  return !!iso && new Date(iso) < today
}

function paidPct(b: any) {
  const total = Number(b.total_price ?? 0)
  if (total <= 0) return 0
  return Math.min(100, Math.round((Number(b.amount_paid ?? 0) / total) * 100))
}

async function load() {
  errorMessage.value = ''

  // Columns named explicitly rather than '*'. title belongs to blog_posts, and
  // travel_date / num_travelers were renamed in migration 00010 — PostgREST
  // rejects the whole query for an unknown column, which silently emptied the
  // list in the old version.
  const { data, error } = await supabase
    .from('bookings')
    .select(
      'id, booking_reference, full_name, email, phone, start_date, end_date, ' +
        'number_of_travelers, total_price, amount_paid, payment_status, status, ' +
        'created_at, tour_packages(name)',
    )
    .order('created_at', { ascending: false })

  if (error) {
    errorMessage.value = `Could not load bookings: ${error.message}`
    items.value = []
    return
  }

  items.value = (data || []).map((b: any) => ({
    ...b,
    tour_title: b.tour_packages?.name || '—',
  }))
}
onMounted(load)

const counts = computed(() => ({
  all: items.value.length,
  pending: items.value.filter((b) => b.status === 'pending').length,
  confirmed: items.value.filter((b) => b.status === 'confirmed').length,
  cancelled: items.value.filter((b) => b.status === 'cancelled').length,
}))

const tabs = computed(() => [
  { key: 'all' as const, label: 'All', count: counts.value.all },
  { key: 'pending' as const, label: 'Pending', count: counts.value.pending },
  { key: 'confirmed' as const, label: 'Confirmed', count: counts.value.confirmed },
  { key: 'cancelled' as const, label: 'Cancelled', count: counts.value.cancelled },
])

const filtered = computed(() =>
  filter.value === 'all' ? items.value : items.value.filter((b) => b.status === filter.value),
)

// The ones that need cleaning up (trip gone, never paid) get framed under a
// warning banner; everything else lists plainly below.
const attention = computed(() =>
  filtered.value.filter((b) => isPast(b.end_date) && Number(b.amount_paid ?? 0) === 0),
)
const rest = computed(() =>
  filtered.value.filter((b) => !(isPast(b.end_date) && Number(b.amount_paid ?? 0) === 0)),
)

// Status dropdowns are tinted by state, matching the rest of the admin palette:
// amber for anything still needing action, green for settled, grey for cancelled.
function statusTint(status: string) {
  if (status === 'cancelled') return 'bg-romara-ink/5'
  if (status === 'confirmed') return 'bg-romara-green/10'
  return 'bg-romara-amber/15' // pending
}

async function setStatus(id: number, status: string, current: string) {
  if (status === current) return
  errorMessage.value = ''
  busyId.value = id

  // Cancelling goes through cancel_booking, never a plain status update.
  // book_tour_seats takes seats out of inventory when the booking is made, and
  // only that function puts them back — a direct status = 'cancelled' would
  // shrink the tour's capacity permanently and invisibly.
  const { error } =
    status === 'cancelled'
      ? await supabase.rpc('cancel_booking', { p_booking_id: id })
      : await supabase.from('bookings').update({ status }).eq('id', id)

  busyId.value = null
  if (error) {
    errorMessage.value = `Could not update booking: ${error.message}`
    return
  }
  await load()
}

async function remove(id: number) {
  errorMessage.value = ''
  deletingId.value = id
  const { data, error } = await supabase.from('bookings').delete().eq('id', id).select('id')
  deletingId.value = null
  if (error) {
    errorMessage.value = `Could not delete booking: ${error.message}`
    return
  }
  if (!data || data.length === 0) {
    errorMessage.value = 'Nothing was deleted — your account may not have permission to delete bookings.'
    return
  }
  items.value = items.value.filter((b) => b.id !== id)
}
</script>

<template>
  <div>
    <h1 class="admin-title !mb-1">Bookings</h1>
    <p class="mt-1 text-sm text-romara-ink-soft">
      <template v-if="counts.pending">
        {{ counts.pending }} pending booking{{ counts.pending === 1 ? '' : 's' }}
        {{ counts.pending === 1 ? 'needs' : 'need' }} a decision.
      </template>
      <template v-else-if="counts.all">All bookings are up to date.</template>
      <template v-else>No bookings yet.</template>
    </p>

    <p v-if="errorMessage" class="mt-4 admin-card border-l-4 border-red-500 px-4 py-3 text-sm text-red-700">
      {{ errorMessage }}
    </p>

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
      No bookings in this view.
    </p>

    <div v-else class="mt-6 space-y-5">
      <!-- Overdue & unpaid: framed under a warning banner -->
      <div v-if="attention.length" class="space-y-4 rounded-2xl bg-romara-amber/15 p-3 sm:p-4">
        <p class="px-2 pt-1 text-sm font-bold text-romara-ink">Travel dates have passed and nothing is paid.</p>
        <article v-for="b in attention" :key="b.id" class="admin-card p-5 sm:p-6">
          <div class="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1.2fr_10rem_5rem] lg:items-center">
            <div class="min-w-0">
              <p class="truncate text-base font-bold text-romara-ink">{{ b.full_name }}</p>
              <p class="truncate text-sm text-romara-ink-soft">
                {{ b.tour_title }} · {{ b.number_of_travelers }} traveller{{ b.number_of_travelers === 1 ? '' : 's' }}
              </p>
              <p class="mt-0.5 truncate text-sm text-romara-ink/40">{{ b.booking_reference }}</p>
            </div>
            <div>
              <p class="mb-1 text-xs text-romara-ink-soft">Travel dates</p>
              <p class="text-sm font-semibold text-romara-ink">{{ shortDate(b.start_date) }} – {{ shortDate(b.end_date) }}</p>
            </div>
            <div>
              <p class="mb-1 text-xs text-romara-ink-soft">Paid</p>
              <p class="text-sm font-semibold text-romara-ink">{{ money(b.amount_paid) }} of {{ money(b.total_price) }}</p>
              <div class="mt-2 h-1 overflow-hidden rounded-full bg-romara-ink/10">
                <div class="h-full rounded-full bg-romara-amber transition-all" :style="{ width: `${paidPct(b)}%` }" />
              </div>
            </div>
            <div @click.stop>
              <p class="mb-1 text-xs text-romara-ink-soft">Status</p>
              <select
                class="w-full rounded-card border border-romara-ink/15 py-2 pl-3 text-sm font-semibold text-romara-ink transition-colors focus:border-romara-amber focus:outline-none disabled:opacity-50"
                :class="statusTint(b.status)"
                :value="b.status"
                :disabled="busyId === b.id"
                @change="setStatus(b.id, ($event.target as HTMLSelectElement).value, b.status)"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div class="sm:text-right lg:justify-self-end" @click.stop>
              <ConfirmDeleteButton variant="link" label="Delete" :busy="deletingId === b.id" @confirm="remove(b.id)" />
            </div>
          </div>
        </article>
      </div>

      <!-- Everything else: standalone cards -->
      <article v-for="b in rest" :key="b.id" class="admin-card p-5 sm:p-6">
        <div class="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1.2fr_10rem_5rem] lg:items-center">
          <div class="min-w-0">
            <p class="truncate text-base font-bold text-romara-ink">{{ b.full_name }}</p>
            <p class="truncate text-sm text-romara-ink-soft">
              {{ b.tour_title }} · {{ b.number_of_travelers }} traveller{{ b.number_of_travelers === 1 ? '' : 's' }}
            </p>
            <p class="mt-0.5 truncate text-sm text-romara-ink/40">{{ b.booking_reference }}</p>
          </div>
          <div>
            <p class="mb-1 text-xs text-romara-ink-soft">Travel dates</p>
            <p class="text-sm font-semibold text-romara-ink">{{ shortDate(b.start_date) }} – {{ shortDate(b.end_date) }}</p>
          </div>
          <div>
            <p class="mb-1 text-xs text-romara-ink-soft">Paid</p>
            <p class="text-sm font-semibold text-romara-ink">{{ money(b.amount_paid) }} of {{ money(b.total_price) }}</p>
            <div class="mt-2 h-1 overflow-hidden rounded-full bg-romara-ink/10">
              <div class="h-full rounded-full bg-romara-amber transition-all" :style="{ width: `${paidPct(b)}%` }" />
            </div>
          </div>
          <div @click.stop>
            <p class="mb-1 text-xs text-romara-ink-soft">Status</p>
            <select
              class="w-full rounded-card border border-romara-ink/15 py-1.5 text-sm font-semibold text-romara-ink transition-colors focus:border-romara-amber focus:outline-none disabled:opacity-50"
              :class="statusTint(b.status)"
              :value="b.status"
              :disabled="busyId === b.id"
              @change="setStatus(b.id, ($event.target as HTMLSelectElement).value, b.status)"
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div class="sm:text-right lg:justify-self-end" @click.stop>
            <ConfirmDeleteButton variant="link" label="Delete" :busy="deletingId === b.id" @confirm="remove(b.id)" />
          </div>
        </div>
      </article>
    </div>

    <p class="mt-6 text-xs text-romara-ink-soft">
      Cancelling returns the seats to the tour's availability.
    </p>
  </div>
</template>
