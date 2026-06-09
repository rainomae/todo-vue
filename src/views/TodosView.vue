<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Ülesanded</h1>
      <button type="button" class="btn-primary" @click="openCreate">+ Lisa ülesanne</button>
    </div>

    <div class="filter-bar">
      <input v-model="search" type="search" placeholder="Otsi ülesandeid..." class="search-input" />
      <select v-model="filterCategory" class="app-select">
        <option value="">Kõik kategooriad</option>
        <option v-for="c in store.categories" :key="c.id" :value="c.id">{{ c.categoryName }}</option>
      </select>
      <select v-model="filterPriority" class="app-select">
        <option value="">Kõik prioriteedid</option>
        <option v-for="p in store.priorities" :key="p.id" :value="p.id">{{ p.priorityName }}</option>
      </select>
      <select v-model="filterStatus" class="app-select">
        <option value="">Kõik staatused</option>
        <option value="pending">Pooleli</option>
        <option value="completed">Lõpetatud</option>
      </select>
      <select v-model="sortBy" class="app-select">
        <option value="order">Järjestus</option>
        <option value="name">Nimi</option>
        <option value="due">Tähtaeg</option>
        <option value="created">Loomise aeg</option>
      </select>
      <label class="filter-checkbox">
        <input v-model="showArchived" type="checkbox" />
        Arhiveeritud
      </label>
    </div>

    <div v-if="store.loading" class="status-block">Laadin...</div>
    <div v-else-if="store.error" class="status-block error">{{ store.error }}</div>

    <ul v-else class="task-list">
      <li
        v-for="task in filteredTasks"
        :key="task.id"
        draggable="true"
        @dragstart="onDragStart($event, task)"
        @dragover.prevent="onDragOver($event, task)"
        @drop.stop="onDrop($event, task)"
        @dragend="onDragEnd"
        class="task-card"
        :class="[`priority-${store.priorityRankById[task.todoPriorityId] || 'medium'}`, {
          'task-done': task.isCompleted,
          'task-archived': task.isArchived,
          dragging: draggedId === task.id,
          'drag-over': dragOverId === task.id && draggedId !== task.id,
        }]"
      >
        <div class="task-row">
          <svg v-if="sortBy === 'order'" class="drag-handle" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <circle cx="7" cy="4" r="1.5"/><circle cx="13" cy="4" r="1.5"/>
            <circle cx="7" cy="10" r="1.5"/><circle cx="13" cy="10" r="1.5"/>
            <circle cx="7" cy="16" r="1.5"/><circle cx="13" cy="16" r="1.5"/>
          </svg>

          <input
            type="checkbox"
            :checked="task.isCompleted"
            @change="toggleComplete(task)"
            class="task-check"
          />

          <div class="task-body">
            <div class="task-title-row">
              <p class="task-name" :class="{ done: task.isCompleted }">{{ task.taskName }}</p>
              <span v-if="task.isCompleted" class="badge badge-success">Lõpetatud</span>
              <span v-if="task.isArchived" class="badge badge-muted">Arhiveeritud</span>
            </div>
            <div class="task-meta">
              <span v-if="categoryName(task.todoCategoryId)" class="badge badge-subtle">{{ categoryName(task.todoCategoryId) }}</span>
              <span v-if="priorityName(task.todoPriorityId)" class="badge" :class="`badge-${store.priorityRankById[task.todoPriorityId] || 'medium'}`">
                {{ priorityName(task.todoPriorityId) }}
              </span>
              <span v-if="task.dueDt" class="task-due" :class="{ overdue: isOverdue(task) }">
                {{ isOverdue(task) ? '⚠ ' : '' }}{{ formatDate(task.dueDt) }}
              </span>
            </div>
          </div>

          <div class="card-actions">
            <button type="button" class="btn-sm-edit" @click="openEdit(task)">Muuda</button>
            <button type="button" class="btn-sm-delete" @click="handleDelete(task.id)">Kustuta</button>
          </div>
        </div>
      </li>

      <li v-if="!filteredTasks.length" class="status-block muted">
        {{ store.tasks.length ? 'Filtrile vastavaid ülesandeid pole.' : 'Ülesandeid pole. Lisa esimene!' }}
      </li>
    </ul>
  </div>

  <Modal v-if="showModal" :title="editing ? 'Muuda ülesannet' : 'Lisa ülesanne'" @close="close">
    <form @submit.prevent="handleSubmit" class="modal-form" novalidate>
      <FormTextField
        v-model="form.taskName"
        label="Nimi"
        required
        :maxlength="128"
        :error="errors.taskName"
        @blur="validateField('taskName')"
      />
      <div class="form-row-2">
        <div>
          <label class="form-label">Kategooria *</label>
          <select
            v-model="form.todoCategoryId"
            class="form-input"
            :class="{ 'input-error': errors.todoCategoryId }"
            @change="validateField('todoCategoryId')"
          >
            <option :value="null">— vali —</option>
            <option v-for="c in store.categories" :key="c.id" :value="c.id">{{ c.categoryName }}</option>
          </select>
          <p v-if="errors.todoCategoryId" class="form-error">{{ errors.todoCategoryId }}</p>
        </div>
        <div>
          <label class="form-label">Prioriteet *</label>
          <select
            v-model="form.todoPriorityId"
            class="form-input"
            :class="{ 'input-error': errors.todoPriorityId }"
            @change="validateField('todoPriorityId')"
          >
            <option :value="null">— vali —</option>
            <option v-for="p in store.priorities" :key="p.id" :value="p.id">{{ p.priorityName }}</option>
          </select>
          <p v-if="errors.todoPriorityId" class="form-error">{{ errors.todoPriorityId }}</p>
        </div>
      </div>
      <div>
        <label class="form-label">Tähtaeg</label>
        <input
          v-model="form.dueDt"
          type="datetime-local"
          class="form-input"
          :class="{ 'input-error': errors.dueDt }"
          @blur="validateField('dueDt')"
        />
        <p v-if="errors.dueDt" class="form-error">{{ errors.dueDt }}</p>
      </div>
      <div class="check-row">
        <label class="filter-checkbox">
          <input v-model="form.isCompleted" type="checkbox" />
          Lõpetatud
        </label>
        <label class="filter-checkbox">
          <input v-model="form.isArchived" type="checkbox" />
          Arhiveeritud
        </label>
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
import { parseError } from '../api/parseError'
import { formatDate, toLocalInputValue, fromLocalInputValue } from '../utils/date'

const store = useTodosStore()
onMounted(() => store.fetchAll())

const search = ref('')
const filterCategory = ref('')
const filterPriority = ref('')
const filterStatus = ref('')
const sortBy = ref('order')
const showArchived = ref(false)

const filteredTasks = computed(() => {
  let tasks = [...store.tasks]
  if (!showArchived.value) tasks = tasks.filter((t) => !t.isArchived)

  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    tasks = tasks.filter((t) => t.taskName.toLowerCase().includes(q))
  }
  if (filterCategory.value) tasks = tasks.filter((t) => t.todoCategoryId === filterCategory.value)
  if (filterPriority.value) tasks = tasks.filter((t) => t.todoPriorityId === filterPriority.value)
  if (filterStatus.value === 'pending')   tasks = tasks.filter((t) => !t.isCompleted)
  else if (filterStatus.value === 'completed') tasks = tasks.filter((t) => t.isCompleted)

  if (sortBy.value === 'name')    tasks.sort((a, b) => a.taskName.localeCompare(b.taskName))
  else if (sortBy.value === 'due') {
    tasks.sort((a, b) => {
      if (!a.dueDt) return 1
      if (!b.dueDt) return -1
      return new Date(a.dueDt) - new Date(b.dueDt)
    })
  }
  else if (sortBy.value === 'created') tasks.sort((a, b) => new Date(a.createdDt || 0) - new Date(b.createdDt || 0))
  else tasks.sort((a, b) => (a.taskSort ?? 0) - (b.taskSort ?? 0))

  return tasks
})

// Drag-drop — reorder visible list, persist new taskSort for changed rows.
const draggedId = ref(null)
const dragOverId = ref(null)

function onDragStart(e, task) { draggedId.value = task.id; e.dataTransfer.effectAllowed = 'move' }
function onDragOver(_e, task) { dragOverId.value = task.id }
function onDragEnd() { draggedId.value = null; dragOverId.value = null }

async function onDrop(_e, targetTask) {
  if (!draggedId.value || draggedId.value === targetTask?.id) {
    draggedId.value = null
    dragOverId.value = null
    return
  }

  const ordered = [...store.tasks].sort((a, b) => (a.taskSort ?? 0) - (b.taskSort ?? 0))
  const fromIdx = ordered.findIndex((t) => t.id === draggedId.value)
  const toIdx = targetTask ? ordered.findIndex((t) => t.id === targetTask.id) : ordered.length - 1
  if (fromIdx === -1 || toIdx === -1) return

  const [moved] = ordered.splice(fromIdx, 1)
  ordered.splice(toIdx, 0, moved)

  const updates = ordered.map((t, i) => ({ ...t, taskSort: i }))
  const changed = updates.filter((t, i) => (store.tasks.find((x) => x.id === t.id)?.taskSort ?? 0) !== i)
  store.tasks.splice(0, store.tasks.length, ...updates)

  draggedId.value = null
  dragOverId.value = null

  try {
    await Promise.all(changed.map((t) =>
      store.editTask(t.id, {
        id: t.id,
        taskName: t.taskName,
        todoCategoryId: t.todoCategoryId,
        todoPriorityId: t.todoPriorityId,
        dueDt: t.dueDt,
        isCompleted: t.isCompleted,
        isArchived: t.isArchived,
        taskSort: t.taskSort,
      })
    ))
  } catch (err) {
    store.error = parseError(err, 'Järjestuse salvestamine ebaõnnestus')
    await store.fetchAll()
  }
}

// Form
// `originalDueDt` lets us skip the "not in past" check when the user is editing
// an existing overdue task without touching the date.
const originalDueDt = ref(null)

const {
  showModal, editing, saving, formError, form, errors,
  validateField, openCreate: _openCreate, openEdit, close, handleSubmit,
} = useCrudForm({
  emptyForm: () => ({
    taskName: '',
    todoCategoryId: null,
    todoPriorityId: null,
    dueDt: null,
    isCompleted: false,
    isArchived: false,
    taskSort: 0,
  }),
  toEditForm: (task) => {
    const localDue = toLocalInputValue(task.dueDt)
    originalDueDt.value = localDue
    return {
      taskName: task.taskName,
      todoCategoryId: task.todoCategoryId ?? null,
      todoPriorityId: task.todoPriorityId ?? null,
      dueDt: localDue,
      isCompleted: task.isCompleted,
      isArchived: task.isArchived,
      taskSort: task.taskSort ?? 0,
    }
  },
  validators: {
    taskName: (v) => {
      const name = (v || '').trim()
      if (!name) return 'Nimi on kohustuslik'
      if (name.length < 2) return 'Vähemalt 2 tähemärki'
      if (name.length > 128) return 'Max 128 tähemärki'
      return null
    },
    todoCategoryId: (v) => v ? null : 'Kategooria on kohustuslik',
    todoPriorityId: (v) => v ? null : 'Prioriteet on kohustuslik',
    dueDt: (v) => {
      if (!v) return null
      if (v === originalDueDt.value) return null
      if (new Date(v) < new Date()) return 'Tähtaeg ei saa olla minevikus'
      return null
    },
  },
  onAdd: async (f) => {
    const payload = { ...f, dueDt: fromLocalInputValue(f.dueDt), taskSort: store.tasks.length }
    if (!payload.todoCategoryId) delete payload.todoCategoryId
    if (!payload.todoPriorityId) delete payload.todoPriorityId
    await store.addTask(payload)
  },
  onEdit: async (id, f) => {
    const payload = { id, ...f, dueDt: fromLocalInputValue(f.dueDt) }
    if (!payload.todoCategoryId) delete payload.todoCategoryId
    if (!payload.todoPriorityId) delete payload.todoPriorityId
    await store.editTask(id, payload)
  },
})

function openCreate() {
  originalDueDt.value = null
  _openCreate()
}

async function toggleComplete(task) {
  try {
    await store.editTask(task.id, {
      id: task.id,
      taskName: task.taskName,
      todoCategoryId: task.todoCategoryId,
      todoPriorityId: task.todoPriorityId,
      dueDt: task.dueDt,
      isCompleted: !task.isCompleted,
      isArchived: task.isArchived,
      taskSort: task.taskSort ?? 0,
    })
  } catch (e) {
    store.error = parseError(e, 'Staatuse muutmine ebaõnnestus')
    await store.fetchAll()
  }
}

async function handleDelete(id) {
  if (!confirm('Kustuta ülesanne?')) return
  try {
    await store.removeTask(id)
  } catch (e) {
    store.error = parseError(e, 'Kustutamine ebaõnnestus')
  }
}

function categoryName(id) { return store.categories.find((c) => c.id === id)?.categoryName ?? '' }
function priorityName(id) { return store.priorities.find((p) => p.id === id)?.priorityName ?? '' }
function isOverdue(task)  { return !task.isCompleted && task.dueDt && new Date(task.dueDt) < new Date() }
</script>

<style scoped>
.task-list {
  display: flex;
  flex-direction: column;
  gap: .625rem;
  list-style: none;
  padding: 0;
  margin: 0;
}

.task-row {
  display: flex;
  align-items: flex-start;
  gap: .65rem;
}

.task-check {
  width: 16px;
  height: 16px;
  accent-color: var(--accent);
  cursor: pointer;
  margin-top: .15rem;
  flex-shrink: 0;
}

.task-body {
  flex: 1;
  min-width: 0;
}

.task-title-row {
  display: flex;
  align-items: center;
  gap: .5rem;
  flex-wrap: wrap;
  margin-bottom: .15rem;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: .5rem;
  flex-wrap: wrap;
}

.task-due {
  font-size: .7rem;
  color: var(--text-muted);
}
.task-due.overdue {
  color: var(--danger);
  font-weight: 600;
}

.check-row {
  display: flex;
  gap: 1rem;
}
</style>
