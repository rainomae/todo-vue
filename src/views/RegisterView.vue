<template>
  <div class="auth-wrapper">
    <div class="auth-card">
      <h1 class="auth-title">Loo konto</h1>
      <p class="auth-subtitle">Registreeru tasuta</p>

      <form @submit.prevent="handleRegister" class="auth-form" novalidate>
        <div class="name-row">
          <div>
            <label class="form-label">Eesnimi</label>
            <input v-model="firstName" type="text" required autocomplete="given-name" class="form-input" />
          </div>
          <div>
            <label class="form-label">Perekonnanimi</label>
            <input v-model="lastName" type="text" required autocomplete="family-name" class="form-input" />
          </div>
        </div>
        <div>
          <label class="form-label">E-post</label>
          <input v-model="email" type="email" required autocomplete="email" class="form-input" />
        </div>
        <div>
          <label class="form-label">Parool</label>
          <input v-model="password" type="password" required autocomplete="new-password" class="form-input" />
        </div>

        <p v-if="error" class="form-error-banner">{{ error }}</p>

        <button type="submit" :disabled="loading" class="btn-primary auth-submit">
          {{ loading ? 'Laadin...' : 'Registreeru' }}
        </button>
      </form>

      <p class="auth-footer">
        On juba konto?
        <RouterLink to="/login" class="auth-link">Logi sisse</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { parseError } from '../api/parseError'

const firstName = ref('')
const lastName = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const auth = useAuthStore()
const router = useRouter()

async function handleRegister() {
  error.value = ''
  loading.value = true
  try {
    await auth.register(email.value, password.value, firstName.value, lastName.value)
    router.push('/dashboard')
  } catch (e) {
    error.value = parseError(e, 'Registreerimine ebaõnnestus')
  } finally {
    loading.value = false
  }
}
</script>

