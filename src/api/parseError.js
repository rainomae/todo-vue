/**
 * Parses an axios error into a human-readable Estonian message.
 * Handles multiple backend error response formats including raw .NET messages.
 */
export function parseError(e, fallback = 'Salvestamine ebaõnnestus') {
  const data = e?.response?.data
  const status = e?.response?.status

  if (!data) {
    if (e?.message) return `Võrgu viga: ${e.message}`
    return fallback
  }

  // Format: { errors: ["msg1", "msg2"] }  or  { errors: [{ code, description }] }  (Identity)
  if (Array.isArray(data.errors) && data.errors.length) {
    return data.errors.map(extractMessage).map(cleanDotnetMessage).join(' ')
  }

  // Format: { messages: ["msg1", ...] }  (ASP.NET backend)
  if (Array.isArray(data.messages) && data.messages.length) {
    return data.messages.map(extractMessage).map(cleanDotnetMessage).join(' ')
  }

  // Format: { errors: { Field: ["msg1"] } }  (ASP.NET validation object)
  if (data.errors && typeof data.errors === 'object') {
    const messages = Object.entries(data.errors)
      .map(([field, msgs]) => {
        const label = fieldLabel(field)
        const raw = Array.isArray(msgs) ? msgs.join(', ') : String(msgs)
        const msg = cleanDotnetMessage(raw)
        return label ? `${label}: ${msg}` : msg
      })
    if (messages.length) return messages.join(' | ')
  }

  // Format: { title: "...", detail: "..." }  (RFC 7807 Problem Details)
  if (data.title) {
    const detail = data.detail ? cleanDotnetMessage(data.detail) : null
    return detail ? `${data.title}: ${detail}` : data.title
  }

  // Format: { message: "..." }  or  { error: "..." }
  if (data.message) return cleanDotnetMessage(data.message)
  if (data.error && typeof data.error === 'string') return cleanDotnetMessage(data.error)

  // Plain string response
  if (typeof data === 'string' && data.trim()) return cleanDotnetMessage(data)

  // HTTP status fallback
  if (status === 400) {
    try {
      const serialized = typeof data === 'object' ? JSON.stringify(data) : String(data)
      if (serialized && serialized !== '{}') return `Vigased andmed: ${cleanDotnetMessage(serialized)}`
    } catch { /* ignore */ }
    return 'Vigased andmed — kontrolli välju'
  }
  if (status === 401) return 'Seanss aegus — logi uuesti sisse'
  if (status === 403) return 'Puudub õigus seda toimingut teha'
  if (status === 404) return 'Kirjet ei leitud'
  if (status === 409) return 'Konflikt — selline kirje on juba olemas'
  if (status >= 500) return 'Serveri viga — proovi hiljem uuesti'

  return fallback
}

/**
 * Unwraps an error item to a string. Handles Identity's { code, description }.
 */
function extractMessage(item) {
  if (item == null) return ''
  if (typeof item === 'string') return item
  if (typeof item === 'object') {
    return item.description ?? item.Description ?? item.message ?? item.Message
      ?? item.error ?? item.title ?? item.code ?? item.Code ?? JSON.stringify(item)
  }
  return String(item)
}

/**
 * Strips noisy .NET internals from error strings and maps known patterns to
 * user-friendly Estonian messages.
 */
function cleanDotnetMessage(msg) {
  if (!msg) return msg

  // Known .NET patterns → friendly messages
  if (/could not be converted to System\.Guid/i.test(msg)) return 'Vigane ID väärtus'
  if (/field is required/i.test(msg)) {
    const field = msg.match(/The (\w+) field/)?.[1]
    const label = field ? fieldLabel(field) : null
    return label ? `${label} on kohustuslik` : 'Kohustuslik väli puudub'
  }
  if (/JSON value could not be converted/i.test(msg)) return 'Vigane välja väärtus'

  // ASP.NET Identity — registration / password errors
  if (/Passwords must be at least (\d+)/i.test(msg)) {
    const n = msg.match(/at least (\d+)/i)?.[1]
    return `Parool peab olema vähemalt ${n} märki pikk`
  }
  if (/Passwords must have at least one non alphanumeric/i.test(msg)) return 'Parool peab sisaldama vähemalt ühte erimärki'
  if (/Passwords must have at least one digit/i.test(msg)) return 'Parool peab sisaldama vähemalt ühte numbrit'
  if (/Passwords must have at least one lowercase/i.test(msg)) return 'Parool peab sisaldama vähemalt ühte väiketähte'
  if (/Passwords must have at least one uppercase/i.test(msg)) return 'Parool peab sisaldama vähemalt ühte suurtähte'
  if (/Passwords must use at least (\d+) different/i.test(msg)) {
    const n = msg.match(/at least (\d+)/i)?.[1]
    return `Parool peab sisaldama vähemalt ${n} erinevat märki`
  }
  if (/is already taken/i.test(msg) || /DuplicateUserName/i.test(msg) || /DuplicateEmail/i.test(msg) || /User already registered/i.test(msg)) {
    return 'Selle e-postiga kasutaja on juba olemas'
  }
  if (/User not found/i.test(msg)) return 'Kasutajat ei leitud'
  if (/Wrong password/i.test(msg)) return 'Vale parool'
  if (/Invalid email|Email.*invalid/i.test(msg)) return 'Vigane e-posti aadress'
  if (/User name .* is invalid/i.test(msg)) return 'Vigane kasutajanimi'
  if (/User registration failed/i.test(msg)) return 'Registreerimine ebaõnnestus'
  if (/Bad user\/password|Invalid login|incorrect password/i.test(msg)) return 'Vale e-post või parool'

  if (/is not valid/i.test(msg)) return 'Vigane väärtus'

  // Strip .NET path/line metadata:  " Path: $.foo | LineNumber: 0 | BytePositionInLine: 38."
  return msg.replace(/\s*Path:[^|]+(\|[^|]+)*/g, '').replace(/\.$/, '').trim()
}

function fieldLabel(field) {
  const map = {
    todoTask: 'Ülesanne',
    TaskName: 'Nimi', CategoryName: 'Nimi', PriorityName: 'Nimi',
    DueDt: 'Tähtaeg', TaskSort: 'Järjestus',
    TodoCategoryId: 'Kategooria', TodoPriorityId: 'Prioriteet',
    Email: 'E-post', Password: 'Parool',
    FirstName: 'Eesnimi', LastName: 'Perekonnanimi',
  }
  return map[field] ?? ''
}
