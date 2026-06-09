<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Ülevaade</h1>
    </div>

    <div v-if="store.loading" class="status-block">Laadin...</div>

    <div v-else class="dashboard-grid">
      <div class="stat-grid">
        <div v-for="stat in stats" :key="stat.label" class="stat-item" :class="{ 'stat-warn': stat.warn }">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
      </div>

      <div class="panel">
        <div class="progress-header">
          <span>Progress</span>
          <span class="progress-pct">{{ progressPct }}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: progressPct + '%' }" />
        </div>
      </div>

      <div class="panel-row">
        <div class="panel">
          <h2 class="panel-title">Kategooriate kaupa</h2>
          <p v-if="!byCategory.length && !noCategoryCount" class="empty-text">Andmed puuduvad</p>
          <ul class="mini-list">
            <li v-for="cat in byCategory" :key="cat.id">
              <span class="mini-name">{{ cat.name }}</span>
              <div class="mini-track"><div class="mini-fill accent" :style="{ width: (cat.completed / (cat.total || 1) * 100) + '%' }" /></div>
              <span class="mini-count">{{ cat.completed }}/{{ cat.total }}</span>
            </li>
            <li v-if="noCategoryCount">
              <span class="mini-name muted">Ilma kategooriata</span>
              <span class="mini-count">{{ noCategoryCount }}</span>
            </li>
          </ul>
        </div>

        <div class="panel">
          <h2 class="panel-title">Prioriteetide kaupa</h2>
          <p v-if="!byPriority.length" class="empty-text">Andmed puuduvad</p>
          <ul class="mini-list">
            <li v-for="p in byPriority" :key="p.id">
              <span class="mini-name">{{ p.name }}</span>
              <div class="mini-track"><div class="mini-fill violet" :style="{ width: (p.completed / (p.total || 1) * 100) + '%' }" /></div>
              <span class="mini-count">{{ p.completed }}/{{ p.total }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="panel">
        <h2 class="panel-title">Lähimad tähtajad</h2>
        <p v-if="!upcoming.length" class="empty-text">Tähtajaga ülesandeid pole</p>
        <ul class="upcoming-list">
          <li v-for="t in upcoming" :key="t.id">
            <span class="upcoming-name">{{ t.taskName }}</span>
            <span class="upcoming-date" :class="{ overdue: isPast(t.dueDt) }">{{ formatDate(t.dueDt) }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useTodosStore } from '../stores/todos'
import { formatDate, isPast } from '../utils/date'

const store = useTodosStore()
onMounted(() => store.fetchAll())

const total     = computed(() => store.tasks.length)
const completed = computed(() => store.tasks.filter((t) => t.isCompleted).length)
const pending   = computed(() => store.tasks.filter((t) => !t.isCompleted).length)
const overdue   = computed(() => store.tasks.filter((t) => !t.isCompleted && t.dueDt && isPast(t.dueDt)).length)
const progressPct = computed(() => total.value ? Math.round((completed.value / total.value) * 100) : 0)

const stats = computed(() => [
  { label: 'Kokku',    value: total.value,     warn: false },
  { label: 'Lõpetatud', value: completed.value, warn: false },
  { label: 'Pooleli',   value: pending.value,   warn: false },
  { label: 'Tähtaeg',   value: overdue.value,   warn: overdue.value > 0 },
])

const byCategory = computed(() =>
  store.categories.map((c) => {
    const tasks = store.tasks.filter((t) => t.todoCategoryId === c.id)
    return { id: c.id, name: c.categoryName, total: tasks.length, completed: tasks.filter((t) => t.isCompleted).length }
  }).filter((c) => c.total > 0)
)

const byPriority = computed(() =>
  store.priorities.map((p) => {
    const tasks = store.tasks.filter((t) => t.todoPriorityId === p.id)
    return { id: p.id, name: p.priorityName, total: tasks.length, completed: tasks.filter((t) => t.isCompleted).length }
  }).filter((p) => p.total > 0)
)

const noCategoryCount = computed(() => store.tasks.filter((t) => !t.todoCategoryId).length)

const upcoming = computed(() =>
  store.tasks
    .filter((t) => t.dueDt && !t.isCompleted)
    .sort((a, b) => new Date(a.dueDt) - new Date(b.dueDt))
    .slice(0, 5)
)
</script>

<style scoped>
.dashboard-grid {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  font-size: .75rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: .5rem;
}
.progress-pct { color: var(--accent); }

.progress-track {
  width: 100%;
  height: .625rem;
  border-radius: var(--radius-full);
  background: var(--bg-sunken);
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: var(--success);
  border-radius: var(--radius-full);
  transition: width .5s var(--ease);
}

.panel-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
@media (max-width: 640px) {
  .panel-row { grid-template-columns: 1fr; }
}

.empty-text {
  font-size: .8125rem;
  color: var(--text-muted);
}

.mini-list {
  display: flex;
  flex-direction: column;
  gap: .55rem;
  list-style: none;
  padding: 0;
  margin: 0;
}
.mini-list li {
  display: flex;
  align-items: center;
  gap: .5rem;
  font-size: .8125rem;
}
.mini-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
  color: var(--text-primary);
}
.mini-name.muted { color: var(--text-muted); font-style: italic; }
.mini-track {
  width: 5rem;
  height: .375rem;
  border-radius: var(--radius-full);
  background: var(--bg-sunken);
  flex-shrink: 0;
  overflow: hidden;
}
.mini-fill {
  height: 100%;
  border-radius: var(--radius-full);
}
.mini-fill.accent { background: var(--accent); }
.mini-fill.violet { background: #8b5cf6; }
.mini-count {
  font-size: .7rem;
  width: 2.75rem;
  text-align: right;
  color: var(--text-muted);
  flex-shrink: 0;
}

.upcoming-list {
  display: flex;
  flex-direction: column;
  gap: .55rem;
  list-style: none;
  padding: 0;
  margin: 0;
}
.upcoming-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: .75rem;
  font-size: .8125rem;
}
.upcoming-name {
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.upcoming-date {
  font-size: .7rem;
  font-weight: 600;
  color: var(--text-muted);
  flex-shrink: 0;
}
.upcoming-date.overdue { color: var(--danger); }
</style>
