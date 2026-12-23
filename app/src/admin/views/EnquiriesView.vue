<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/shared/api/supabaseClient'
import SlideOver from '@/admin/components/SlideOver.vue'

const items = ref<any[]>([])
const drawerOpen = ref(false)
const active = ref<any>(null)

const replies = ref<any[]>([])
const replyBody = ref('')
const sending = ref(false)
const feedback = ref<{ kind: 'ok' | 'error'; text: string } | null>(null)

const filter = ref<'all' | 'new' | 'responded' | 'closed'>('all')
const search = ref('')

const counts = computed(() => ({
  all: items.value.length,
  new: items.value.filter((i) => i.status === 'new').length,
  responded: items.value.filter((i) => i.status === 'responded').length,
  closed: items.value.filter((i) => i.status === 'closed').length,
}))

const tabs = computed(() => [
  { key: 'all' as const, label: 'All', count: counts.value.all },
  { key: 'new' as const, label: 'New', count: counts.value.new },
  { key: 'responded' as const, label: 'Responded', count: counts.value.responded },
  { key: 'closed' as const, label: 'Closed', count: counts.value.closed },
])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((i) => {
    const matchesTab = filter.value === 'all' || i.status === filter.value
    const matchesSearch = !q || `${i.name ?? ''} ${i.phone ?? ''}`.toLowerCase().includes(q)
    return matchesTab && matchesSearch
  })
})

function waLink(phone: string) {
  let p = (phone || '').replace(/\D/g, '')
  if (p.startsWith('0')) p = `254${p.slice(1)}`
  return `https://wa.me/${p}`
}

function cap(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s
}

// Status pills: solid amber for New (still waiting), soft green for Responded,
// soft grey for Closed — matching the admin palette.
function statusPill(status: string) {
  const base = 'inline-flex items-center rounded-full px-3.5 py-1 text-sm font-semibold'
  if (status === 'new') return `${base} bg-romara-amber text-romara-green-dark`
  if (status === 'responded') return `${base} bg-romara-green/15 text-romara-green`
  return `${base} bg-romara-ink/[0.07] text-romara-ink-soft` // closed
}

const actionBtn =
  'rounded-card border border-romara-ink/15 bg-white px-4 py-2 text-sm font-semibold text-romara-ink transition-colors hover:border-romara-amber hover:text-romara-amber'

const firstName = computed(() => (active.value?.name || '').trim().split(/\s+/)[0] || 'them')

// Status pill tuned for the dark drawer header: light fills so it reads on green.
function headerPill(status: string) {
  if (status === 'new') return 'bg-romara-amber text-romara-green-dark'
  if (status === 'responded') return 'bg-romara-cream text-romara-green'
  return 'bg-white/15 text-romara-cream' // closed
}

async function load() {
  const { data } = await supabase.from('enquiries').select('id, name, email, phone, subject, message, status, created_at').order('created_at', { ascending: false })
  items.value = data || []
}
onMounted(load)

async function loadReplies(enquiryId: number) {
  const { data } = await supabase
    .from('enquiry_replies')
    .select('*')
    .eq('enquiry_id', enquiryId)
    .order('created_at', { ascending: true })
  replies.value = data || []
}

function openRow(row: any) {
  active.value = { ...row }
  replyBody.value = ''
  feedback.value = null
  replies.value = []
  deleteStep.value = 0
  drawerOpen.value = true
  loadReplies(row.id)
}

async function setStatus(status: string) {
  await supabase.from('enquiries').update({ status }).eq('id', active.value.id)
  active.value.status = status
  load()
}

const deleting = ref(false)
const deleteStep = ref(0) // 0 idle · 1 first confirm · 2 final confirm
async function remove() {
  if (!active.value) return
  deleting.value = true
  const id = active.value.id
  // .select() returns the rows actually deleted — so we can tell a real delete
  // from one the database silently refused (no row-level delete permission),
  // which used to look like success and let the row reappear on reload.
  const { data, error } = await supabase.from('enquiries').delete().eq('id', id).select('id')
  deleting.value = false
  if (error) {
    feedback.value = { kind: 'error', text: `Could not delete: ${error.message}` }
    return
  }
  if (!data || data.length === 0) {
    feedback.value = { kind: 'error', text: 'Nothing was deleted — your account may not have permission to delete enquiries.' }
    return
  }
  items.value = items.value.filter((i) => i.id !== id)
  deleteStep.value = 0
  drawerOpen.value = false
}

/**
 * reply_to_enquiry stores the reply, queues the customer email and flips the
 * status to 'responded' in one transaction — so the panel can never show a
 * reply that was never actually sent.
 */
async function sendReply() {
  if (!replyBody.value.trim() || sending.value) return
  sending.value = true
  feedback.value = null

  const { data, error } = await supabase.rpc('reply_to_enquiry', {
    p_enquiry_id: active.value.id,
    p_body: replyBody.value,
  })
  sending.value = false

  if (error) {
    feedback.value = { kind: 'error', text: error.message }
    return
  }
  if (!data?.ok) {
    feedback.value = { kind: 'error', text: data?.message || 'The reply could not be sent.' }
    return
  }

  feedback.value = { kind: 'ok', text: `Reply queued for ${data.sent_to}.` }
  replyBody.value = ''
  active.value.status = 'responded'
  await Promise.all([loadReplies(active.value.id), load()])
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}
</script>

<template>
  <div>
    <h1 class="admin-title !mb-1">Enquiries</h1>
    <p class="mt-1 text-sm text-romara-ink-soft">
      {{ counts.new }} new {{ counts.new === 1 ? 'enquiry is' : 'enquiries are' }} waiting for a reply.
    </p>

    <div class="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap gap-3">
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
      <input
        v-model="search"
        type="search"
        placeholder="Search name or phone"
        class="admin-input w-full sm:w-72"
      />
    </div>

    <div class="mt-5 admin-card overflow-hidden">
      <!-- Desktop / tablet table -->
      <table class="hidden w-full border-collapse sm:table">
        <thead>
          <tr class="border-b border-romara-ink/10">
            <th class="px-6 py-3.5 text-left text-sm font-semibold text-romara-ink/50">From</th>
            <th class="px-6 py-3.5 text-left text-sm font-semibold text-romara-ink/50">Phone</th>
            <th class="px-6 py-3.5 text-left text-sm font-semibold text-romara-ink/50">Status</th>
            <th class="px-6 py-3.5 text-right text-sm font-semibold text-romara-ink/50">Reply</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in filtered"
            :key="row.id"
            class="cursor-pointer border-b border-romara-ink/[0.07] transition-colors hover:bg-romara-cream/50"
            :class="row.status === 'new' && 'bg-romara-amber/[0.08]'"
            @click="openRow(row)"
          >
            <td class="px-6 py-4 font-semibold text-romara-ink">{{ row.name }}</td>
            <td class="px-6 py-4 text-romara-ink">{{ row.phone }}</td>
            <td class="px-6 py-4"><span :class="statusPill(row.status)">{{ cap(row.status) }}</span></td>
            <td class="px-6 py-4">
              <div class="flex items-center justify-end gap-2" @click.stop>
                <a :href="`tel:${row.phone}`" :class="actionBtn">Call</a>
                <a :href="waLink(row.phone)" target="_blank" rel="noopener" :class="actionBtn">WhatsApp</a>
              </div>
            </td>
          </tr>
          <tr v-if="!filtered.length">
            <td colspan="4" class="px-6 py-12 text-center text-sm text-romara-ink-soft">No enquiries found.</td>
          </tr>
        </tbody>
      </table>

      <!-- Mobile stacked -->
      <div class="divide-y divide-romara-ink/[0.07] sm:hidden">
        <div
          v-for="row in filtered"
          :key="row.id"
          class="p-4"
          :class="row.status === 'new' && 'bg-romara-amber/[0.08]'"
        >
          <button class="w-full text-left" @click="openRow(row)">
            <div class="flex items-center justify-between gap-3">
              <p class="font-semibold text-romara-ink">{{ row.name }}</p>
              <span :class="statusPill(row.status)">{{ cap(row.status) }}</span>
            </div>
            <p class="mt-1 text-sm text-romara-ink-soft">{{ row.phone }}</p>
          </button>
          <div class="mt-3 flex gap-2" @click.stop>
            <a :href="`tel:${row.phone}`" :class="actionBtn" class="flex-1 text-center">Call</a>
            <a :href="waLink(row.phone)" target="_blank" rel="noopener" :class="actionBtn" class="flex-1 text-center">WhatsApp</a>
          </div>
        </div>
        <p v-if="!filtered.length" class="py-12 text-center text-sm text-romara-ink-soft">No enquiries found.</p>
      </div>
    </div>

    <SlideOver :open="drawerOpen" @close="drawerOpen = false">
      <!-- Dark hero header: who it's from -->
      <template v-if="active" #header>
        <div class="relative bg-romara-green-dark px-6 py-6 text-romara-cream">
          <button
            aria-label="Close panel"
            class="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-xl leading-none text-romara-cream/70 transition-colors hover:bg-white/10 hover:text-white"
            @click="drawerOpen = false"
          >
            &times;
          </button>
          <h2 class="pr-10 font-heading text-2xl font-bold text-white">{{ active.name }}</h2>
          <a v-if="active.email" :href="`mailto:${active.email}`" class="mt-1.5 block text-sm text-romara-cream/80 hover:text-white">{{ active.email }}</a>
          <a v-if="active.phone" :href="`tel:${active.phone}`" class="block text-sm text-romara-cream/80 hover:text-white">{{ active.phone }}</a>
          <span class="mt-3 inline-flex items-center rounded-full px-3.5 py-1 text-sm font-semibold" :class="headerPill(active.status)">
            {{ cap(active.status) }}
          </span>
        </div>
      </template>

      <!-- Conversation -->
      <div v-if="active">
        <div class="flex flex-wrap gap-2 border-b border-romara-ink/10 px-6 py-4">
          <a v-if="active.email" :href="`mailto:${active.email}`" :class="actionBtn">Email</a>
          <a v-if="active.phone" :href="`tel:${active.phone}`" :class="actionBtn">Call</a>
          <a v-if="active.phone" :href="waLink(active.phone)" target="_blank" rel="noopener" :class="actionBtn">WhatsApp</a>
        </div>

        <div class="space-y-4 px-6 py-5">
          <!-- Customer's original message (left) -->
          <div class="max-w-[85%]">
            <div class="rounded-2xl rounded-tl-md border border-romara-ink/10 bg-white px-4 py-3">
              <p class="whitespace-pre-wrap text-romara-ink">{{ active.message }}</p>
            </div>
            <p class="mt-1 px-1 text-xs text-romara-ink-soft">{{ firstName }}'s message</p>
          </div>

          <!-- Replies sent (right) -->
          <div v-for="r in replies" :key="r.id" class="ml-auto max-w-[85%]">
            <div class="rounded-2xl rounded-tr-md bg-romara-amber/15 px-4 py-3">
              <p class="whitespace-pre-wrap text-romara-ink">{{ r.body }}</p>
            </div>
            <p class="mt-1 px-1 text-right text-xs text-romara-ink-soft">Emailed {{ formatDate(r.created_at) }}</p>
          </div>
        </div>
      </div>

      <!-- Reply composer -->
      <template v-if="active" #footer>
        <div class="space-y-3 border-t border-romara-ink/10 bg-romara-sand px-6 py-4">
          <div>
            <p class="mb-1.5 text-sm font-bold text-romara-ink">Reply by email</p>
            <textarea v-model="replyBody" rows="4" class="admin-input" :placeholder="`Write your reply to ${firstName}`" />
          </div>
          <p v-if="feedback" class="text-sm" :class="feedback.kind === 'ok' ? 'text-romara-green' : 'text-romara-amber-dark'">
            {{ feedback.text }}
          </p>
          <button class="admin-btn w-full" :disabled="sending || !replyBody.trim()" @click="sendReply">
            {{ sending ? 'Sending…' : 'Send reply' }}
          </button>

          <div v-if="deleteStep === 0" class="flex items-center justify-between gap-3">
            <button class="admin-btn-ghost" :disabled="active.status === 'closed'" @click="setStatus('closed')">Close enquiry</button>
            <button class="text-sm font-semibold text-red-600 transition-colors hover:text-red-700 hover:underline" @click="deleteStep = 1">Delete</button>
          </div>
          <div v-else class="rounded-card border border-red-200 bg-red-50 p-3">
            <p class="mb-2 text-sm font-medium text-red-700">
              {{ deleteStep === 1 ? 'Delete this enquiry?' : 'This is permanent and cannot be undone.' }}
            </p>
            <div class="flex gap-2">
              <button class="admin-btn-ghost flex-1" :disabled="deleting" @click="deleteStep = 0">Cancel</button>
              <button
                class="flex-1 rounded-card bg-red-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                :disabled="deleting"
                @click="deleteStep === 1 ? (deleteStep = 2) : remove()"
              >
                {{ deleting ? 'Deleting…' : deleteStep === 1 ? 'Yes, delete' : 'Delete permanently' }}
              </button>
            </div>
          </div>
        </div>
      </template>
    </SlideOver>
  </div>
</template>
