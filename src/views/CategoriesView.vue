<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Kategooriad</h1>
      <button type="button" class="btn-primary" @click="openCreate">+ Lisa kategooria</button>
    </div>

    <div class="filter-bar">
      <input v-model="search" type="search" placeholder="Otsi kategooriaid..." class="search-input" />
    </div>

    <div v-if="store.loading" class="status-block">Laadin...</div>

    <ul v-else class="card-list">
      <li v-for="cat in filtered" :key="cat.id" class="item-card">
        <div class="card-row">
          <div class="card-main">
            <p class="card-name">{{ cat.categoryName }}</p>
            <div class="card-meta">
              <span v-if="cat.tag" class="badge badge-subtle">{{ cat.tag }}</span>
              <span class="card-meta-text">Järjestus: {{ cat.categorySort }}</span>
            </div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-sm-edit" @click="openEdit(cat)">Muuda</button>
            <button type="button" class="btn-sm-delete" @click="handleDelete(cat.id)">Kustuta</button>
          </div>
        </div>
      </li>
      <li v-if="!filtered.length" class="status-block muted">
        {{ store.categories.length ? 'Otsingule vastavaid kategooriaid pole.' : 'Kategooriaid pole.' }}
      </li>
    </ul>
  </div>

  <Modal v-if="showModal" :title="editing ? 'Muuda kategooriat' : 'Lisa kategooria'" @close="close">
    <form @submit.prevent="handleSubmit" class="modal-form" novalidate>
      <FormTextField
        v-model="form.categoryName"
        label="Nimi"
        required
        :maxlength="128"
        :error="errors.categoryName"
        @blur="validateField('categoryName')"
      />
      <div>
        <label class="form-label">Järjestus</label>
        <input v-model.number="form.categorySort" type="number" class="form-input" />
      </div>
      <FormTextField
        v-model="form.tag"
        label="Tag"
        :maxlength="50"
      />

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

onMounted(() => store.fetchCategories())

const filtered = computed(() => {
  if (!search.value.trim()) return store.categories
  const q = search.value.toLowerCase()
  return store.categories.filter((c) =>
    c.categoryName.toLowerCase().includes(q) || (c.tag ?? '').toLowerCase().includes(q)
  )
})

const {
  showModal, editing, saving, formError, form, errors,
  validateField, openCreate, openEdit, close, handleSubmit,
} = useCrudForm({
  emptyForm: () => ({ categoryName: '', categorySort: 0, tag: '' }),
  toEditForm: (c) => ({ categoryName: c.categoryName, categorySort: c.categorySort, tag: c.tag ?? '' }),
  validators: {
    categoryName: (value) => {
      const name = (value || '').trim()
      if (!name) return 'Nimi on kohustuslik'
      if (name.length < 2) return 'Vähemalt 2 tähemärki'
      if (store.categories.some((c) => c.categoryName.toLowerCase() === name.toLowerCase() && c.id !== editing.value))
        return 'Sellise nimega kategooria on juba olemas'
      return null
    },
  },
  onAdd: (f) => store.addCategory(f),
  onEdit: (id, f) => store.editCategory(id, { id, ...f }),
})

async function handleDelete(id) {
  if (!confirm('Kustuta kategooria?')) return
  await store.removeCategory(id)
}
</script>
