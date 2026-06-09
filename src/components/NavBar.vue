<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <div class="navbar-left">
        <span class="brand">
          Todo <span class="brand-tag">A4</span>
        </span>
        <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link">
          {{ link.label }}
        </RouterLink>
      </div>
      <div class="navbar-right">
        <span class="user-name">{{ auth.fullName }}</span>
        <button type="button" class="btn-danger-ghost" @click="handleLogout">Logi välja</button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const links = [
  { to: '/dashboard', label: 'Ülevaade' },
  { to: '/todos', label: 'Ülesanded' },
  { to: '/categories', label: 'Kategooriad' },
  { to: '/priorities', label: 'Prioriteedid' },
]

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(245, 246, 248, .88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.navbar-inner {
  max-width: 64rem;
  margin: 0 auto;
  padding: 0 1rem;
  height: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.navbar-left {
  display: flex;
  align-items: center;
  gap: .25rem;
  min-width: 0;
  flex-wrap: wrap;
}
.brand {
  font-size: .875rem;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -.02em;
  margin-right: .75rem;
  white-space: nowrap;
}
.brand-tag {
  display: inline-block;
  font-size: .65rem;
  font-weight: 700;
  background: var(--accent);
  color: #fff;
  padding: .1rem .4rem;
  border-radius: var(--radius-full);
  letter-spacing: .03em;
  vertical-align: middle;
}
.navbar-right {
  display: flex;
  align-items: center;
  gap: .75rem;
  flex-shrink: 0;
}
.user-name {
  font-size: .8125rem;
  color: var(--text-muted);
  white-space: nowrap;
}
@media (max-width: 640px) {
  .user-name { display: none; }
  .navbar-inner { gap: .5rem; }
}
</style>
