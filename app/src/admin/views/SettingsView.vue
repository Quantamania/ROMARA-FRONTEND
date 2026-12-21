<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/shared/api/supabaseClient'
import { useAdminAuth } from '@/admin/composables/useAdminAuth'
import IconEye from '@/components/icons/IconEye.vue'
import IconEyeOff from '@/components/icons/IconEyeOff.vue'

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
const showNew = ref(false)
const showConfirm = ref(false)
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
    <div>
      <p class="admin-eyebrow">Settings</p>
      <h1 class="admin-title">My Profile</h1>
    </div>

    <p v-if="loading" class="mt-6 text-sm text-romara-ink-soft">Loading your profile…</p>

    <div v-else class="mt-6 grid gap-6 lg:grid-cols-2">
      <!-- Profile: photo + name -->
      <form class="admin-card p-6 space-y-5" @submit.prevent="saveProfile">
        <div>
          <p class="admin-eyebrow">Profile</p>
          <h2 class="font-heading text-lg font-semibold text-romara-green">Photo &amp; name</h2>
        </div>

        <!-- Avatar -->
        <div class="flex items-center gap-4">
          <span class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-romara-green/10 text-lg font-bold text-romara-green">
            <img v-if="avatarUrl" :src="avatarUrl" alt="Profile photo" class="h-full w-full object-cover" />
            <span v-else>{{ initials }}</span>
          </span>
          <div>
            <label class="admin-btn cursor-pointer !px-4 !py-2 text-xs">
              {{ uploading ? 'Uploading…' : 'Change photo' }}
              <input type="file" accept="image/*" class="hidden" :disabled="uploading" @change="handleAvatarUpload" />
            </label>
            <p class="mt-1.5 text-xs text-romara-ink-soft">JPG or PNG, square works best.</p>
          </div>
        </div>

        <div>
          <label for="full-name" class="admin-label">Full name</label>
          <input id="full-name" v-model="fullName" type="text" class="admin-input" placeholder="Your name" />
        </div>

        <div>
          <label for="email" class="admin-label">Email</label>
          <input id="email" :value="email" type="email" class="admin-input" disabled />
          <p class="mt-1 text-xs text-romara-ink-soft">Email is your sign-in — contact an owner to change it.</p>
        </div>

        <p v-if="profileErr" class="admin-notice" role="alert">{{ profileErr }}</p>
        <p v-if="profileMsg" class="text-sm font-medium text-romara-green">{{ profileMsg }}</p>

        <button type="submit" class="admin-btn" :disabled="savingProfile || uploading">
          {{ savingProfile ? 'Saving…' : 'Save changes' }}
        </button>
      </form>

      <!-- Password -->
      <form class="admin-card p-6 space-y-5" @submit.prevent="changePassword">
        <div>
          <p class="admin-eyebrow">Security</p>
          <h2 class="font-heading text-lg font-semibold text-romara-green">Change password</h2>
        </div>

        <div>
          <label for="new-password" class="admin-label">New password</label>
          <div class="relative">
            <input id="new-password" v-model="newPassword" :type="showNew ? 'text' : 'password'" autocomplete="new-password" class="admin-input pr-11" placeholder="At least 8 characters" />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-romara-ink-soft transition-colors hover:text-romara-green"
              :aria-label="showNew ? 'Hide password' : 'Show password'"
              @click="showNew = !showNew"
            >
              <component :is="showNew ? IconEyeOff : IconEye" class="h-4 w-4" />
            </button>
          </div>
        </div>

        <div>
          <label for="confirm-password" class="admin-label">Confirm new password</label>
          <div class="relative">
            <input id="confirm-password" v-model="confirmPassword" :type="showConfirm ? 'text' : 'password'" autocomplete="new-password" class="admin-input pr-11" placeholder="Re-type the new password" />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-romara-ink-soft transition-colors hover:text-romara-green"
              :aria-label="showConfirm ? 'Hide password' : 'Show password'"
              @click="showConfirm = !showConfirm"
            >
              <component :is="showConfirm ? IconEyeOff : IconEye" class="h-4 w-4" />
            </button>
          </div>
        </div>

        <p v-if="passwordErr" class="admin-notice" role="alert">{{ passwordErr }}</p>
        <p v-if="passwordMsg" class="text-sm font-medium text-romara-green">{{ passwordMsg }}</p>

        <button type="submit" class="admin-btn" :disabled="savingPassword">
          {{ savingPassword ? 'Updating…' : 'Update password' }}
        </button>
      </form>
    </div>
  </div>
</template>
