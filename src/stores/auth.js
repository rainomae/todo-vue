import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister } from '../api/auth'
import { createCategory, createPriority } from '../api/todos'

const DEFAULT_CATEGORIES = [
  { categoryName: 'School', categorySort: 1, tag: '' },
  { categoryName: 'Work', categorySort: 2, tag: '' },
  { categoryName: 'Home', categorySort: 3, tag: '' },
]

const DEFAULT_PRIORITIES = [
  { priorityName: 'Kõrge', prioritySort: 1 },
  { priorityName: 'Keskmine', prioritySort: 2 },
  { priorityName: 'Madal', prioritySort: 3 },
]

async function seedDefaults() {
  try {
    await Promise.all([
      ...DEFAULT_CATEGORIES.map((c) => createCategory(c)),
      ...DEFAULT_PRIORITIES.map((p) => createPriority(p)),
    ])
  } catch {
    // best effort — user can still create them manually
  }
}

export const useAuthStore = defineStore('auth', () => {
  const jwt = ref(localStorage.getItem('jwt') || null)
  const refreshToken = ref(localStorage.getItem('refreshToken') || null)
  const firstName = ref(localStorage.getItem('firstName') || '')
  const lastName = ref(localStorage.getItem('lastName') || '')

  const isAuthenticated = computed(() => !!jwt.value)
  const fullName = computed(() => `${firstName.value} ${lastName.value}`.trim())

  function setAuth(data) {
    jwt.value = data.token
    refreshToken.value = data.refreshToken
    firstName.value = data.firstName
    lastName.value = data.lastName

    localStorage.setItem('jwt', data.token)
    localStorage.setItem('refreshToken', data.refreshToken)
    localStorage.setItem('firstName', data.firstName)
    localStorage.setItem('lastName', data.lastName)
  }

  async function login(email, password) {
    const response = await apiLogin(email, password)
    setAuth(response.data)
  }

  async function register(email, password, fName, lName) {
    const response = await apiRegister(email, password, fName, lName)
    setAuth(response.data)
    await seedDefaults()
  }

  function logout() {
    jwt.value = null
    refreshToken.value = null
    firstName.value = ''
    lastName.value = ''

    localStorage.removeItem('jwt')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('firstName')
    localStorage.removeItem('lastName')
  }

  // Sync auth state across browser tabs — if user logs out in one tab,
  // other tabs see `jwt` removed and follow.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === 'jwt') {
        if (!e.newValue) {
          jwt.value = null
          refreshToken.value = null
          firstName.value = ''
          lastName.value = ''
        } else if (e.newValue !== jwt.value) {
          jwt.value = e.newValue
          refreshToken.value = localStorage.getItem('refreshToken')
          firstName.value = localStorage.getItem('firstName') || ''
          lastName.value = localStorage.getItem('lastName') || ''
        }
      }
    })
  }

  return { jwt, refreshToken, firstName, lastName, isAuthenticated, fullName, login, register, logout, setAuth }
})
