import axios from 'axios'
import { isExpiringSoon } from '../utils/jwt'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
})

let proactiveRefresh = null

async function refreshNow() {
  const jwt = localStorage.getItem('jwt')
  const refreshToken = localStorage.getItem('refreshToken')
  if (!jwt || !refreshToken) return null
  const res = await axios.post(`${BASE_URL}/Account/RefreshToken`, { jwt, refreshToken })
  localStorage.setItem('jwt', res.data.token)
  localStorage.setItem('refreshToken', res.data.refreshToken)
  return res.data.token
}

// Attach JWT to every request. If it's about to expire, refresh first
// (single-flight via `proactiveRefresh`) to avoid racing multiple refreshes.
api.interceptors.request.use(async (config) => {
  // Don't refresh the refresh endpoint itself — would cause infinite loop.
  if (config.url?.includes('/Account/RefreshToken') || config.url?.includes('/Account/Login') || config.url?.includes('/Account/Register')) {
    return config
  }

  let token = localStorage.getItem('jwt')
  if (token && isExpiringSoon(token)) {
    proactiveRefresh ??= refreshNow().catch(() => null).finally(() => { proactiveRefresh = null })
    const newToken = await proactiveRefresh
    if (newToken) token = newToken
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401: try refresh token, retry original request once
let isRefreshing = false
let failedQueue = []

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const jwt = localStorage.getItem('jwt')
      const refreshToken = localStorage.getItem('refreshToken')

      if (!jwt || !refreshToken) {
        isRefreshing = false
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(`${BASE_URL}/Account/RefreshToken`, {
          jwt,
          refreshToken,
        })

        const newJwt = response.data.token
        const newRefresh = response.data.refreshToken

        localStorage.setItem('jwt', newJwt)
        localStorage.setItem('refreshToken', newRefresh)

        originalRequest.headers.Authorization = `Bearer ${newJwt}`

        processQueue(null, newJwt)
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('jwt')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api
