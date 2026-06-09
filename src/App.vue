<template>
  <div class="app-shell">
    <NavBar v-if="auth.isAuthenticated" />
    <RouterView />
  </div>
</template>

<script setup>
import { useAuthStore } from './stores/auth'
import NavBar from './components/NavBar.vue'

const auth = useAuthStore()
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: var(--bg-body);
}
</style>
