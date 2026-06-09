// Seed a demo account with categories, priorities and sample tasks.
// Usage: node scripts/seedDemo.js
// Override defaults with env vars: API_URL, DEMO_EMAIL, DEMO_PASSWORD.

const API_URL = process.env.API_URL || 'http://localhost:3000/api/v1'
const EMAIL = process.env.DEMO_EMAIL || 'demo@example.com'
const PASSWORD = process.env.DEMO_PASSWORD || 'Demo.Pass1'
const FIRST_NAME = 'Demo'
const LAST_NAME = 'User'

async function req(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) {
    const err = new Error(`${method} ${path} → ${res.status}: ${text}`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

async function authenticate() {
  try {
    console.log(`Registering ${EMAIL}...`)
    const data = await req('/Account/Register', {
      method: 'POST',
      body: { email: EMAIL, password: PASSWORD, firstName: FIRST_NAME, lastName: LAST_NAME },
    })
    console.log('Registered.')
    return data.token
  } catch (e) {
    console.log(`Register failed (${e.status}) — trying login.`)
    const data = await req('/Account/Login', {
      method: 'POST',
      body: { email: EMAIL, password: PASSWORD },
    })
    console.log('Logged in.')
    return data.token
  }
}

function daysFromNow(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

async function main() {
  const token = await authenticate()

  const existingCats = await req('/TodoCategories', { token })
  const existingPris = await req('/TodoPriorities', { token })
  const existingTasks = await req('/TodoTasks', { token })

  const catDefs = [
    { categoryName: 'School', categorySort: 1, tag: 'edu' },
    { categoryName: 'Work', categorySort: 2, tag: 'job' },
    { categoryName: 'Home', categorySort: 3, tag: 'life' },
  ]
  const priDefs = [
    { priorityName: 'Kõrge', prioritySort: 1 },
    { priorityName: 'Keskmine', prioritySort: 2 },
    { priorityName: 'Madal', prioritySort: 3 },
  ]

  const categories = {}
  for (const c of catDefs) {
    const found = existingCats.find((x) => x.categoryName.toLowerCase() === c.categoryName.toLowerCase())
    if (found) {
      categories[c.categoryName] = found.id
      console.log(`Category exists: ${c.categoryName}`)
    } else {
      const created = await req('/TodoCategories', { method: 'POST', token, body: c })
      categories[c.categoryName] = created.id
      console.log(`Created category: ${c.categoryName}`)
    }
  }

  const priorities = {}
  for (const p of priDefs) {
    const found = existingPris.find((x) => x.priorityName.toLowerCase() === p.priorityName.toLowerCase())
    if (found) {
      priorities[p.priorityName] = found.id
      console.log(`Priority exists: ${p.priorityName}`)
    } else {
      const created = await req('/TodoPriorities', { method: 'POST', token, body: p })
      priorities[p.priorityName] = created.id
      console.log(`Created priority: ${p.priorityName}`)
    }
  }

  const taskDefs = [
    { taskName: 'Esita matemaatika kodutöö', cat: 'School', pri: 'Kõrge', due: daysFromNow(2) },
    { taskName: 'Valmistu inglise keele testiks', cat: 'School', pri: 'Keskmine', due: daysFromNow(5) },
    { taskName: 'Loe programmeerimise peatükk 4', cat: 'School', pri: 'Madal', due: daysFromNow(10) },
    { taskName: 'Lõpeta sprindi ülesanne', cat: 'Work', pri: 'Kõrge', due: daysFromNow(1) },
    { taskName: 'Code review kolleegile', cat: 'Work', pri: 'Keskmine', due: daysFromNow(3) },
    { taskName: 'Uuenda projekti dokumentatsiooni', cat: 'Work', pri: 'Madal', due: daysFromNow(14) },
    { taskName: 'Osta toidukaubad', cat: 'Home', pri: 'Keskmine', due: daysFromNow(1) },
    { taskName: 'Koli pesu masinasse', cat: 'Home', pri: 'Madal', due: null, completed: true },
    { taskName: 'Maksa üürne', cat: 'Home', pri: 'Kõrge', due: daysFromNow(7) },
  ]

  let taskSort = existingTasks.length
  for (const t of taskDefs) {
    const dup = existingTasks.find((x) => x.taskName.toLowerCase() === t.taskName.toLowerCase())
    if (dup) {
      console.log(`Task exists: ${t.taskName}`)
      continue
    }
    const payload = {
      taskName: t.taskName,
      todoCategoryId: categories[t.cat],
      todoPriorityId: priorities[t.pri],
      dueDt: t.due,
      isCompleted: !!t.completed,
      isArchived: false,
      taskSort: taskSort++,
    }
    await req('/TodoTasks', { method: 'POST', token, body: payload })
    console.log(`Created task: ${t.taskName}`)
  }

  console.log('\nDemo account ready:')
  console.log(`  Email:    ${EMAIL}`)
  console.log(`  Password: ${PASSWORD}`)
}

main().catch((e) => {
  console.error('Seed failed:', e.message)
  if (e.data) console.error(e.data)
  process.exit(1)
})
