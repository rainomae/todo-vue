const pad = (n) => String(n).padStart(2, '0')

export function formatDate(dt) {
  if (!dt) return ''
  const d = new Date(dt)
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`
}

export function toLocalInputValue(dt) {
  if (!dt) return null
  const d = new Date(dt)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function fromLocalInputValue(value) {
  if (!value) return null
  return new Date(value).toISOString()
}

export function isPast(dt) {
  return !!dt && new Date(dt) < new Date()
}
