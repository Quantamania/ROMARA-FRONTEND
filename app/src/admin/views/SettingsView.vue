<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/shared/api/supabaseClient'
import { useAdminAuth } from '@/admin/composables/useAdminAuth'

const { checkAdminStatus } = useAdminAuth()

const userId = ref<string | null>(null)
const email = ref('')
const fullName = ref('')
const avatarUrl = ref('')
const role = ref('')

const loading = ref(true)

// Profile form state
const savingProfile = ref(false)
const uploading = ref(false)
const profileMsg = ref('')
const profileErr = ref('')

// Password form state
const newPassword = ref('')
const confirmPassword = ref('')
const showPasswords = ref(false)
const savingPassword = ref(false)
const passwordMsg = ref('')
const passwordErr = ref('')

const initials = computed(() => {
  const source = fullName.value || email.value || 'A'
  return source
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
})

onMounted(async () => {
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user) {
    loading.value = false
    return
  }
  userId.value = user.id
  email.value = user.email ?? ''

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, avatar_url, role')
    .eq('id', user.id)
    .maybeSingle()

  fullName.value = profile?.full_name ?? ''
  avatarUrl.value = profile?.avatar_url ?? ''
  role.value = profile?.role ?? ''
  loading.value = false
})

async function handleAvatarUpload(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file || !userId.value) return
  uploading.value = true
  profileMsg.value = ''
  profileErr.value = ''

  const ext = file.name.split('.').pop() ?? 'jpg'
  const path = `${userId.value}/${Date.now()}.${ext}`
  const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })

  if (upErr) {
    profileErr.value = `Photo upload failed: ${upErr.message}`
  } else {
    avatarUrl.value = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
  }
  uploading.value = false
}

async function saveProfile() {
  if (!userId.value) return
  savingProfile.value = true
  profileMsg.value = ''
  profileErr.value = ''

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: fullName.value.trim(), avatar_url: avatarUrl.value || null })
    .eq('id', userId.value)

  if (error) {
    profileErr.value = error.message
  } else {
    profileMsg.value = 'Profile saved.'
    await checkAdminStatus(true)
  }
  savingProfile.value = false
}

async function changePassword() {
  passwordMsg.value = ''
  passwordErr.value = ''
  if (newPassword.value.length < 8) {
    passwordErr.value = 'Password must be at least 8 characters.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordErr.value = 'The two passwords do not match.'
    return
  }
  savingPassword.value = true
  const { error } = await supabase.auth.updateUser({ password: newPassword.value })
  if (error) {
    passwordErr.value = error.message
  } else {
    passwordMsg.value = 'Password changed successfully.'
    newPassword.value = ''
    confirmPassword.value = ''
  }
  savingPassword.value = false
}
</script>

<template>
  <div>
    <h1 class="admin-title">My profile</h1>

    <p v-if="loading" class="mt-6 text-sm text-romara-ink-soft">Loading your profile…</p>

    <div v-else class="mt-6 space-y-6">
      <!-- Your details -->
      <section class="admin-card p-6 sm:p-8">
        <form class="grid gap-8 md:grid-cols-[minmax(0,15rem)_1fr]" @submit.prevent="saveProfile">
          <div>
            <h2 class="text-xl font-bold text-romara-ink">Your details</h2>
            <p class="mt-2 text-sm text-romara-ink-soft">How your name and photo appear in the content manager.</p>
          </div>

          <div class="space-y-5">
            <!-- Avatar -->
            <div class="flex flex-wrap items-center gap-4">
              <span class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-romara-green-dark text-lg font-bold text-romara-cream">
                <img v-if="avatarUrl" :src="avatarUrl" alt="Profile photo" class="h-full w-full object-cover" />
                <span v-else>{{ initials }}</span>
              </span>
              <label class="admin-btn-ghost cursor-pointer">
                {{ uploading ? 'Uploading…' : 'Change photo' }}
                <input type="file" accept="image/*" class="hidden" :disabled="uploading" @change="handleAvatarUpload" />
              </label>
              <p class="text-sm text-romara-ink-soft">JPG or PNG, square works best</p>
            </div>

            <div>
              <label for="full-name" class="mb-1.5 block text-sm font-semibold text-romara-ink">Full name</label>
              <input id="full-name" v-model="fullName" type="text" class="admin-input" placeholder="Your name" />
            </div>

            <div>
              <label for="email" class="mb-1.5 block text-sm font-semibold text-romara-ink">Sign-in email</label>
              <input id="email" :value="email" type="email" class="admin-input !bg-romara-sand/70 text-romara-ink-soft" disabled />
              <p class="mt-1.5 text-sm text-romara-ink-soft">Contact an owner to change it.</p>
            </div>

            <p v-if="profileErr" class="admin-notice" role="alert">{{ profileErr }}</p>
            <p v-if="profileMsg" class="text-sm font-medium text-romara-green">{{ profileMsg }}</p>

            <button type="submit" class="admin-btn" :disabled="savingProfile || uploading">
              {{ savingProfile ? 'Saving…' : 'Save changes' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Password -->
      <section class="admin-card p-6 sm:p-8">
        <form class="grid gap-8 md:grid-cols-[minmax(0,15rem)_1fr]" @submit.prevent="changePassword">
          <div>
            <h2 class="text-xl font-bold text-romara-ink">Password</h2>
            <p class="mt-2 text-sm text-romara-ink-soft">Change the password you sign in with.</p>
          </div>

          <div class="space-y-5">
            <div>
              <label for="new-password" class="mb-1.5 block text-sm font-semibold text-romara-ink">New password</label>
              <input
                id="new-password"
                v-model="newPassword"
                :type="showPasswords ? 'text' : 'password'"
                autocomplete="new-password"
                class="admin-input"
              />
              <p class="mt-1.5 text-sm text-romara-ink-soft">At least 8 characters</p>
            </div>

            <div>
              <label for="confirm-password" class="mb-1.5 block text-sm font-semibold text-romara-ink">Confirm new password</label>
              <input
                id="confirm-password"
                v-model="confirmPassword"
                :type="showPasswords ? 'text' : 'password'"
                autocomplete="new-password"
                class="admin-input"
              />
            </div>

            <label class="flex items-center gap-2.5 text-sm text-romara-ink">
              <input v-model="showPasswords" type="checkbox" class="h-4 w-4 rounded border-romara-ink/25 text-romara-amber focus:ring-romara-amber" />
              Show passwords
            </label>

            <p v-if="passwordErr" class="admin-notice" role="alert">{{ passwordErr }}</p>
            <p v-if="passwordMsg" class="text-sm font-medium text-romara-green">{{ passwordMsg }}</p>

            <button type="submit" class="admin-btn-ghost" :disabled="savingPassword">
              {{ savingPassword ? 'Updating…' : 'Update password' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>
