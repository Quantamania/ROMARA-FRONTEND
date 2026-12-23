<script setup lang="ts">
/**
 * Writes the columns blog_posts actually has. The previous version saved
 * `body` and `cover_image`, neither of which exist, and never set `status` —
 * so a post could never reach the public site, which reads
 * status = 'published'.
 */
import { ref, computed, onMounted, nextTick } from 'vue'
import { supabase } from '@/shared/api/supabaseClient'
import SlideOver from '@/admin/components/SlideOver.vue'
import blogPostsData from '@/data/blogPosts.json'

// The public blog resolves each post's image the same way: an uploaded
// featured_image_url if there is one, otherwise the bundled image that ships
// with that slug/category. Mirroring it here makes the admin cards show exactly
// what the live site shows, rather than an empty "Drop photo" placeholder.
const bundledImageBySlug = new Map(
  (blogPostsData as Array<{ slug: string; image: string }>).map((p) => [p.slug, p.image]),
)
const categoryFallbackImage: Record<string, string> = {
  'safari-tips': '/images/blog/safari-tips-hero.webp',
  destinations: '/images/blog/day-in-nairobi.webp',
  'travel-guides': '/images/blog/top-10.webp',
  wildlife: '/images/blog/bigfive.webp',
  'travel-news': '/images/blog/safari-tips-hero.webp',
  'culture-people': '/images/blog/culture.webp',
}
function postImage(p: any): string {
  return (
    p.featured_image_url ||
    bundledImageBySlug.get(p.slug) ||
    categoryFallbackImage[p.category] ||
    '/images/blog/safari-tips-hero.webp'
  )
}

const items = ref<any[]>([])
const drawerOpen = ref(false)
const active = ref<any>(null)
const saving = ref(false)
const uploading = ref(false)
const error = ref('')

// Must match the filter on the public blog page.
const categories = [
  { value: 'safari-tips', label: 'Safari Tips' },
  { value: 'destinations', label: 'Destinations' },
  { value: 'travel-guides', label: 'Travel Guides' },
  { value: 'wildlife', label: 'Wildlife' },
  { value: 'travel-news', label: 'Travel News' },
  { value: 'culture-people', label: 'Culture & People' },
]

function categoryLabel(value: string) {
  return categories.find((c) => c.value === value)?.label ?? value
}

// First featured post heads the page as a banner; the rest flow into the grid.
const heroPost = computed(() => items.value.find((p) => p.featured) ?? items.value[0] ?? null)
const gridPosts = computed(() => items.value.filter((p) => p !== heroPost.value))

const subtitle = computed(() => {
  const n = items.value.length
  if (!n) return 'No posts yet — write your first.'
  const live = items.value.filter((p) => p.status === 'published').length
  const posts = `${n} post${n === 1 ? '' : 's'}`
  return live === n ? `${posts}, all live on the website` : `${posts}, ${live} live on the website`
})

async function load() {
  const { data, error: err } = await supabase
    .from('blog_posts')
    .select('id, title, slug, category, status, featured, published_at, created_at')
    .order('created_at', { ascending: false })

  if (err) {
    error.value = err.message
    return
  }
  error.value = ''
  items.value = data || []
}
onMounted(load)

function slugify(t: string) {
  return t.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
}

async function openRow(row: any) {
  error.value = ''
  // The list deliberately does not fetch `content` — article bodies would make
  // it the heaviest request in the panel. Pull the full row for editing, or
  // saving would write back an empty body.
  active.value = { ...row }
  drawerOpen.value = true

  const { data, error: err } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', row.id)
    .single()

  if (err) {
    error.value = `Could not load the full post: ${err.message}`
    return
  }
  // Ignore if the admin already closed the drawer or opened a different post.
  if (data && active.value?.id === data.id) active.value = data
}

function openNew() {
  active.value = {
    title: '', slug: '', excerpt: '', content: '', featured_image_url: '',
    category: 'safari-tips', read_time_minutes: 5, featured: false, status: 'draft',
  }
  error.value = ''
  drawerOpen.value = true
}

function onTitleInput() {
  if (!active.value.id) active.value.slug = slugify(active.value.title)
}

const statusSubtitle = computed(() => {
  if (!active.value) return ''
  if (!active.value.id) return 'New post — not saved yet'
  if (active.value.status === 'published') return 'Published, live on the site'
  if (active.value.status === 'archived') return 'Archived, removed from the site'
  return 'Draft, not on the site'
})

// Lightweight markdown toolbar over the plain-text content field.
const contentEl = ref<HTMLTextAreaElement>()
function applyToContent(transform: (sel: string) => string) {
  const el = contentEl.value
  const val = active.value.content || ''
  const start = el ? el.selectionStart : val.length
  const end = el ? el.selectionEnd : val.length
  const replacement = transform(val.slice(start, end))
  active.value.content = val.slice(0, start) + replacement + val.slice(end)
  nextTick(() => {
    if (!el) return
    el.focus()
    const pos = start + replacement.length
    el.setSelectionRange(pos, pos)
  })
}
function wrap(before: string, after = before) {
  applyToContent((sel) => `${before}${sel}${after}`)
}
function prefixLines(prefix: string) {
  applyToContent((sel) => (sel || '').split('\n').map((l) => `${prefix}${l}`).join('\n'))
}
const toolbar = [
  { label: 'Heading', run: () => prefixLines('## ') },
  { label: 'Bold', run: () => wrap('**') },
  { label: 'Italic', run: () => wrap('_') },
  { label: 'Link', run: () => wrap('[', '](https://)') },
  { label: 'List', run: () => prefixLines('- ') },
  { label: 'Image', run: () => applyToContent(() => '![caption](image-url)') },
]

function onCoverDrop(e: DragEvent) {
  const file = e.dataTransfer?.files?.[0]
  if (!file) return
  uploadCover({ target: { files: [file] } } as unknown as Event)
}

async function uploadCover(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  error.value = ''

  const path = `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
  const { error: upErr } = await supabase.storage.from('blog-images').upload(path, file)

  if (upErr) error.value = `Image upload failed: ${upErr.message}`
  else active.value.featured_image_url = supabase.storage.from('blog-images').getPublicUrl(path).data.publicUrl

  uploading.value = false
}

async function save() {
  saving.value = true
  error.value = ''

  const { id, created_at, updated_at, user_id, views, ...rest } = active.value
  if (!rest.slug) rest.slug = slugify(rest.title)

  // published_at drives the ordering and the date on the card.
  if (rest.status === 'published' && !rest.published_at) rest.published_at = new Date().toISOString()
  if (rest.status !== 'published') rest.published_at = null

  const { error: err } = id
    ? await supabase.from('blog_posts').update(rest).eq('id', id)
    : await supabase.from('blog_posts').insert(rest)

  saving.value = false

  if (err) {
    error.value = err.message.includes('blog_posts_slug_key')
      ? 'Another post already uses that URL slug.'
      : err.message
    return
  }
  drawerOpen.value = false
  load()
}

async function remove() {
  if (!active.value.id) return
  if (!confirm('Delete this post? It disappears from the live site immediately.')) return

  const { error: err } = await supabase.from('blog_posts').delete().eq('id', active.value.id)
  if (err) {
    error.value = err.message
    return
  }
  drawerOpen.value = false
  load()
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="admin-title !mb-1">Blog</h1>
        <p class="text-sm text-romara-ink-soft">{{ subtitle }}</p>
      </div>
      <button class="admin-btn shrink-0" @click="openNew">Write post</button>
    </div>

    <p v-if="error && !drawerOpen" class="mt-4 admin-notice">
      {{ error }}
    </p>

    <!-- Featured post -->
    <button
      v-if="heroPost"
      type="button"
      class="group relative mt-6 block min-h-[300px] w-full overflow-hidden rounded-2xl bg-[#3c4b40] text-left sm:min-h-[400px]"
      @click="openRow(heroPost)"
    >
      <img :src="postImage(heroPost)" alt="" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-r from-romara-green-dark/40 to-transparent" />
      <div class="absolute inset-0 flex items-center p-4 sm:p-8">
        <div class="w-full max-w-md rounded-2xl bg-romara-cream p-6 shadow-elevated sm:p-8">
          <p class="text-sm font-semibold text-romara-amber">Featured, {{ categoryLabel(heroPost.category) }}</p>
          <h2 class="mt-2 font-heading text-2xl font-bold leading-tight text-romara-ink sm:text-3xl">{{ heroPost.title }}</h2>
          <span class="mt-4 inline-block text-sm font-semibold text-romara-amber underline underline-offset-2 group-hover:text-romara-amber-dark">Edit post</span>
        </div>
      </div>
    </button>

    <!-- Post grid -->
    <div v-if="gridPosts.length" class="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      <button
        v-for="p in gridPosts"
        :key="p.id"
        type="button"
        class="group block text-left"
        @click="openRow(p)"
      >
        <div class="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#3c4b40]">
          <img :src="postImage(p)" alt="" class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <span
            v-if="p.status !== 'published'"
            class="absolute left-3 top-3 rounded-full bg-romara-ink/80 px-2.5 py-0.5 text-xs font-semibold capitalize text-white"
          >
            {{ p.status || 'draft' }}
          </span>
        </div>
        <p class="mt-3 text-sm font-semibold text-romara-amber">{{ categoryLabel(p.category) }}</p>
        <h3 class="mt-1 font-heading text-xl font-bold leading-snug text-romara-ink">{{ p.title }}</h3>
        <span class="mt-2 inline-block text-sm font-semibold text-romara-amber underline underline-offset-2 group-hover:text-romara-amber-dark">Edit</span>
      </button>
    </div>

    <p v-if="!heroPost" class="mt-6 admin-card px-5 py-12 text-center text-sm text-romara-ink-soft">
      No blog posts yet.
    </p>

    <SlideOver :open="drawerOpen" wide @close="drawerOpen = false">
      <!-- Header -->
      <template v-if="active" #header>
        <div class="flex items-start justify-between gap-4 border-b border-romara-ink/10 bg-white px-6 py-5 sm:px-8">
          <div>
            <h2 class="font-heading text-2xl font-bold text-romara-ink">{{ active.id ? 'Edit post' : 'New post' }}</h2>
            <p class="mt-0.5 text-sm text-romara-ink-soft">{{ statusSubtitle }}</p>
          </div>
          <button
            aria-label="Close panel"
            class="flex h-9 w-9 items-center justify-center rounded-full text-2xl leading-none text-romara-ink/60 transition-colors hover:bg-romara-ink/5 hover:text-romara-ink"
            @click="drawerOpen = false"
          >
            &times;
          </button>
        </div>
      </template>

      <!-- Two-column editor -->
      <div v-if="active" class="flex flex-col lg:min-h-full lg:flex-row">
        <!-- Main column -->
        <div class="flex-1 space-y-6 p-6 sm:p-8">
          <p v-if="error" class="admin-notice">{{ error }}</p>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">Title</label>
            <input
              v-model="active.title"
              required
              class="w-full rounded-card border border-romara-ink/15 bg-white px-4 py-3 font-heading text-2xl font-bold text-romara-ink focus:border-romara-amber focus:outline-none focus:ring-2 focus:ring-romara-amber/25"
              @input="onTitleInput"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">
              Excerpt <span class="font-normal text-romara-ink-soft">(shown on blog cards)</span>
            </label>
            <textarea v-model="active.excerpt" rows="2" class="admin-input" placeholder="A one-line summary for the blog card." />
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">Content</label>
            <div class="overflow-hidden rounded-card border border-romara-ink/15">
              <div class="flex flex-wrap gap-2 border-b border-romara-ink/10 bg-romara-cream px-3 py-2.5">
                <button
                  v-for="t in toolbar"
                  :key="t.label"
                  type="button"
                  class="rounded-card border border-romara-ink/10 bg-white px-3 py-1.5 text-sm font-semibold text-romara-ink transition-colors hover:border-romara-amber hover:text-romara-amber"
                  @click="t.run()"
                >
                  {{ t.label }}
                </button>
              </div>
              <textarea
                ref="contentEl"
                v-model="active.content"
                rows="16"
                class="w-full resize-y border-0 bg-white px-4 py-3 text-sm leading-relaxed text-romara-ink focus:outline-none"
                placeholder="Write the full article. The toolbar inserts Markdown."
              />
            </div>
          </div>
        </div>

        <!-- Sidebar column -->
        <div class="w-full shrink-0 space-y-5 border-t border-romara-ink/10 bg-romara-cream p-6 lg:w-[340px] lg:border-l lg:border-t-0">
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">Cover image</label>
            <div
              class="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-card border border-dashed border-romara-ink/25 bg-[#3c4b40]"
              @dragover.prevent
              @drop.prevent="onCoverDrop"
            >
              <img v-if="active.featured_image_url" :src="active.featured_image_url" alt="Cover" class="absolute inset-0 h-full w-full object-cover" />
              <span v-else class="text-sm text-romara-cream/70">Drop cover photo</span>
            </div>
            <label class="mt-2 block w-full cursor-pointer rounded-card border border-romara-ink/15 bg-white px-4 py-2.5 text-center text-sm font-semibold text-romara-ink transition-colors hover:border-romara-amber hover:text-romara-amber">
              {{ uploading ? 'Uploading…' : active.featured_image_url ? 'Replace image' : 'Upload image' }}
              <input type="file" accept="image/*" class="hidden" :disabled="uploading" @change="uploadCover" />
            </label>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">Category</label>
            <select v-model="active.category" class="admin-input bg-white">
              <option v-for="c in categories" :key="c.value" :value="c.value">{{ c.label }}</option>
            </select>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">Read time (minutes)</label>
            <input v-model.number="active.read_time_minutes" type="number" min="1" class="admin-input bg-white" />
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">URL slug</label>
            <input v-model="active.slug" required class="admin-input bg-white font-mono text-sm" />
          </div>

          <label class="flex items-center gap-2.5">
            <input v-model="active.featured" type="checkbox" class="h-4 w-4 rounded border-romara-ink/25 text-romara-amber focus:ring-romara-amber" />
            <span class="text-sm font-medium text-romara-ink">Show in Featured Stories</span>
          </label>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-romara-ink">Status</label>
            <select v-model="active.status" class="admin-input bg-white">
              <option value="draft">Draft — not on the site</option>
              <option value="published">Published — live on the site</option>
              <option value="archived">Archived — removed from the site</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <template v-if="active" #footer>
        <div class="flex items-center justify-between gap-3 border-t border-romara-ink/10 bg-white px-6 py-4 sm:px-8">
          <button v-if="active.id" type="button" class="text-sm font-semibold text-red-600 transition-colors hover:text-red-700 hover:underline" @click="remove">
            Delete post
          </button>
          <span v-else />
          <div class="flex items-center gap-3">
            <button type="button" class="admin-btn-ghost" @click="drawerOpen = false">Cancel</button>
            <button type="button" class="admin-btn" :disabled="saving" @click="save">
              {{ saving ? 'Saving…' : 'Save post' }}
            </button>
          </div>
        </div>
      </template>
    </SlideOver>
  </div>
</template>
