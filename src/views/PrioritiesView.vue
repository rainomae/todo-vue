<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Prioriteedid</h1>
      <button type="button" class="btn-primary" @click="openCreate">+ Lisa prioriteet</button>
    </div>

    <div class="filter-bar">
      <input v-model="search" type="search" placeholder="Otsi prioriteete..." class="search-input" />
    </div>

    <div v-if="store.loading" class="status-block">Laadin...</div>

    <ul v-else class="card-list">
      <li v-for="p in filtered" :key="p.id" class="item-card">
        <div class="card-row">
          <div class="card-main">
            <p class="card-name">{{ p.priorityName }}</p>
            <span class="card-meta-text">Järjestus: {{ p.prioritySort }}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-sm-edit" @click="openEdit(p)">Muuda</button>
            <button type="button" class="btn-sm-delete" @click="handleDelete(p.id)">Kustuta</button>
          </div>
        </div>
      </li>
      <li v-if="!filtered.length" class="status-block muted">
        {{ store.priorities.length ? 'Otsingule vastavaid prioriteete pole.' : 'Prioriteete pole.' }}
      </li>
    </ul>
  </div>

  <Modal v-if="showModal" :title="editing ? 'Muuda prioriteeti' : 'Lisa prioriteet'" @close="close">
    <form @submit.prevent="handleSubmit" class="modal-form" novalidate>
      <FormTextField
        v-model="form.priorityName"
        label="Nimi"
        required
        :maxlength="128"
        :error="errors.priorityName"
        @blur="validateField('priorityName')"
      />
      <div>
        <label class="form-label">Järjestus</label>
        <input v-model.number="form.prioritySort" type="number" class="form-input" />
      </div>

      <p v-if="formError" class="form-error-banner">{{ formError }}</p>

      <div class="form-actions">
        <button type="button" class="btn-cancel" @click="close">Tühista</button>
        <button type="submit" :disabled="saving" class="btn-primary">
          {{ saving ? 'Salvestan...' : (editing ? 'Salvesta' : 'Lisa') }}
        </button>
      </div>
    </form>
  </Modal>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTodosStore } from '../stores/todos'
import { useCrudForm } from '../composables/useCrudForm'
import Modal from '../components/Modal.vue'
import FormTextField from '../components/FormTextField.vue'

const store = useTodosStore()
const search = ref('')

onMounted(() => store.fetchPriorities())

const filtered = computed(() => {
  if (!search.value.trim()) return store.priorities
  const q = search.value.toLowerCase()
  return store.priorities.filter((p) => p.priorityName.toLowerCase().includes(q))
})

const {
  showModal, editing, saving, formError, form, errors,
  validateField, openCreate, openEdit, close, handleSubmit,
} = useCrudForm({
  emptyForm: () => ({ priorityName: '', prioritySort: 0 }),
  toEditForm: (p) => ({ priorityName: p.priorityName, prioritySort: p.prioritySort }),
  validators: {
    priorityName: (value) => {
      const name = (value || '').trim()
      if (!name) return 'Nimi on kohustuslik'
      if (name.length < 2) return 'Vähemalt 2 tähemärki'
      if (store.priorities.some((p) => p.priorityName.toLowerCase() === name.toLowerCase() && p.id !== editing.value))
        return 'Sellise nimega prioriteet on juba olemas'
      return null
    },
  },
  onAdd: (f) => store.addPriority(f),
  onEdit: (id, f) => store.editPriority(id, { id, ...f }),
})

async function handleDelete(id) {
  if (!confirm('Kustuta prioriteet?')) return
  await store.removePriority(id)
}
</script>
