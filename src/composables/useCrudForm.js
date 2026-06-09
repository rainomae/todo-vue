import { ref } from 'vue'
import { parseError } from '../api/parseError'

/**
 * Shared CRUD form state for a list view with an edit modal.
 *
 * Handles the common pattern: open empty form / open edit form / validate /
 * submit via add-or-edit / track saving state + errors.
 *
 * The caller supplies:
 *  - emptyForm():        () => fresh form object
 *  - toEditForm(item):   (item) => form values for an existing item
 *  - validators:         { [field]: (value, form) => errorString | null }
 *  - onAdd(form):        async (form) => void   — create
 *  - onEdit(id, form):   async (id, form) => void — update
 */
export function useCrudForm({ emptyForm, toEditForm, validators = {}, onAdd, onEdit }) {
  const showModal = ref(false)
  const editing = ref(null)
  const saving = ref(false)
  const formError = ref('')
  const form = ref(emptyForm())
  const errors = ref({})

  function validateField(field) {
    const err = validators[field]?.(form.value[field], form.value)
    if (err) errors.value[field] = err
    else delete errors.value[field]
  }

  function validateAll() {
    errors.value = {}
    for (const field of Object.keys(validators)) {
      const err = validators[field](form.value[field], form.value)
      if (err) errors.value[field] = err
    }
    return !Object.keys(errors.value).length
  }

  function openCreate() {
    editing.value = null
    form.value = emptyForm()
    errors.value = {}
    formError.value = ''
    showModal.value = true
  }

  function openEdit(item) {
    editing.value = item.id
    form.value = toEditForm(item)
    errors.value = {}
    formError.value = ''
    showModal.value = true
  }

  function close() {
    showModal.value = false
  }

  async function handleSubmit() {
    if (!validateAll()) return
    formError.value = ''
    saving.value = true
    try {
      if (editing.value) await onEdit(editing.value, form.value)
      else                await onAdd(form.value)
      showModal.value = false
    } catch (e) {
      formError.value = parseError(e)
    } finally {
      saving.value = false
    }
  }

  return {
    showModal, editing, saving, formError, form, errors,
    validateField, validateAll,
    openCreate, openEdit, close, handleSubmit,
  }
}
