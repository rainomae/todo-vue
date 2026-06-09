# todo-vue — Todo Client (Vue 3)

Vue 3 (Composition API) rakendus, mis kasutab **todo-api-express** backendi ToDo
entiteete. Üks kahest vahetatavast kliendist sama API peal.

> **Part of a 3-repo Todo system** — one backend, two interchangeable front ends:
>
> | Repo | Role |
> |---|---|
> | **todo-api-express** | REST API backend — Express.js + TypeScript, SQLite, JWT |
> | **todo-nextjs** | Client — Next.js 15 + React 19 + TypeScript |
> | **todo-vue** (this repo) | Client — Vue 3 + Pinia |

## Tehnoloogiad

- **Vue 3** (Composition API)
- **Vite** — build tööriist
- **Pinia** — olekuhaldus
- **Vue Router 4** — marsruutimine
- **Axios** — HTTP klient auto refresh token interceptoriga
- **CSS muutujad** — stiilid (globaalne `style.css` + scoped `<style>` komponentides)

## Funktsioonid

- JWT + refresh token autentimine (automaatne token uuendus 401 korral)
- Kaitstud marsruudid (router guard)
- Registreerimine ja sisselogimine
- Dashboard — kokkuvõttevaade statistikaga
- TodoTasks CRUD + filtreerimine, sorteerimine, otsing, drag-drop järjestus
- TodoCategories CRUD
- TodoPriorities CRUD
- Vormide valideerimine

## Arendus

```bash
npm install
npm run dev
```

## Docker deploy

```bash
# Ehita ja käivita
docker compose -p jsa4 up --build --remove-orphans --detach

# Peata
docker compose -p jsa4 down
```

App on saadaval pordil **83**.
