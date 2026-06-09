import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as api from '../api/todos'
import { parseError } from '../api/parseError'

export const useTodosStore = defineStore('todos', () => {
  const tasks = ref([])
  const categories = ref([])
  const priorities = ref([])
  const loading = ref(false)
  const error = ref(null)

  const priorityRankById = computed(() => {
    const sorted = [...priorities.value].sort((a, b) => (a.prioritySort ?? 0) - (b.prioritySort ?? 0))
    const n = sorted.length
    const map = {}
    sorted.forEach((p, i) => {
      if (n <= 1)                  map[p.id] = 'medium'
      else if (i === 0)            map[p.id] = 'high'
      else if (i === n - 1)        map[p.id] = 'low'
      else                         map[p.id] = 'medium'
    })
    return map
  })

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      const [tasksRes, catsRes, priorsRes] = await Promise.all([
        api.getTasks(),
        api.getCategories(),
        api.getPriorities(),
      ])
      tasks.value = tasksRes.data
      categories.value = catsRes.data
      priorities.value = priorsRes.data
    } catch (e) {
      error.value = parseError(e, 'Andmete laadimine ebaõnnestus')
    } finally {
      loading.value = false
    }
  }

  async function fetchCategories() {
    const res = await api.getCategories()
    categories.value = res.data
  }

  async function fetchPriorities() {
    const res = await api.getPriorities()
    priorities.value = res.data
  }

  // Tasks
  async function addTask(data) {
    const res = await api.createTask(data)
    tasks.value.push(res.data)
  }

  async function editTask(id, data) {
    await api.updateTask(id, data)
    const idx = tasks.value.findIndex((t) => t.id === id)
    if (idx !== -1) tasks.value[idx] = { ...tasks.value[idx], ...data }
  }

  async function removeTask(id) {
    await api.deleteTask(id)
    tasks.value = tasks.value.filter((t) => t.id !== id)
  }

  // Categories
  async function addCategory(data) {
    const res = await api.createCategory(data)
    categories.value.push(res.data)
  }

  async function editCategory(id, data) {
    await api.updateCategory(id, data)
    const idx = categories.value.findIndex((c) => c.id === id)
    if (idx !== -1) categories.value[idx] = { ...categories.value[idx], ...data }
  }

  async function removeCategory(id) {
    await api.deleteCategory(id)
    categories.value = categories.value.filter((c) => c.id !== id)
  }

  // Priorities
  async function addPriority(data) {
    const res = await api.createPriority(data)
    priorities.value.push(res.data)
  }

  async function editPriority(id, data) {
    await api.updatePriority(id, data)
    const idx = priorities.value.findIndex((p) => p.id === id)
    if (idx !== -1) priorities.value[idx] = { ...priorities.value[idx], ...data }
  }

  async function removePriority(id) {
    await api.deletePriority(id)
    priorities.value = priorities.value.filter((p) => p.id !== id)
  }

  return {
    tasks, categories, priorities, loading, error,
    priorityRankById,
    fetchAll, fetchCategories, fetchPriorities,
    addTask, editTask, removeTask,
    addCategory, editCategory, removeCategory,
    addPriority, editPriority, removePriority,
  }
})
