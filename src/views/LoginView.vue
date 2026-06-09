<template>
  <div class="auth-wrapper">
    <div class="auth-card">
      <h1 class="auth-title">Tere tulemast</h1>
      <p class="auth-subtitle">Logi sisse oma kontoga</p>

      <form @submit.prevent="handleLogin" class="auth-form" novalidate>
        <div>
          <label class="form-label">E-post</label>
          <input v-model="email" type="email" required autocomplete="email" placeholder="user@example.com" class="form-input" />
        </div>
        <div>
          <label class="form-label">Parool</label>
          <input v-model="password" type="password" required autocomplete="current-password" placeholder="••••••••" class="form-input" />
        </div>

        <p v-if="error" class="form-error-banner">{{ error }}</p>

        <button type="submit" :disabled="loading" class="btn-primary auth-submit">
          {{ loading ? 'Laadin...' : 'Logi sisse' }}
        </button>
      </form>

      <p class="auth-footer">
        Pole kontot?
        <RouterLink to="/register" class="auth-link">Registreeru</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { parseError } from '../api/parseError'

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const auth = useAuthStore()
const router = useRouter()

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    router.push('/dashboard')
  } catch (e) {
    error.value = parseError(e, 'Sisselogimine ebaõnnestus')
  } finally {
    loading.value = false
  }
}
</script>

