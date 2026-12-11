export const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
export const MEDIA_BASE = API.replace(/\/api\/?$/, '')

const ACCESS_KEY = 'topnbo_access'
const REFRESH_KEY = 'topnbo_refresh'

export function getTokens() {
  return {
    access: localStorage.getItem(ACCESS_KEY),
    refresh: localStorage.getItem(REFRESH_KEY),
  }
}

export function setTokens(access, refresh) {
  if (access) localStorage.setItem(ACCESS_KEY, access)
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

async function refreshAccessToken() {
  const { refresh } = getTokens()
  if (!refresh) return null
  try {
    const res = await fetch(`${API}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
    if (!res.ok) {
      clearTokens()
      return null
    }
    const data = await res.json()
    if (data.access) {
      setTokens(data.access, data.refresh || refresh)
      return data.access
    }
  } catch {
    return null
  }
  return null
}

export async function apiFetch(path, options = {}, _retried = false) {
  const { access } = getTokens()
  const headers = new Headers(options.headers || {})

  if (access && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${access}`)
  }

  const isFormData = options.body instanceof FormData
  if (!isFormData && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers,
  })

  if (res.status === 401 && !_retried && getTokens().refresh) {
    const nextToken = await refreshAccessToken()
    if (nextToken) {
      headers.set('Authorization', `Bearer ${nextToken}`)
      return apiFetch(path, { ...options, headers }, true)
    }
  }

  return res
}

export async function extractErrorMessage(res, fallback = 'Request failed.') {
  try {
    const data = await res.json()
    if (typeof data === 'string') return data
    if (data.detail) return data.detail
    const firstKey = Object.keys(data)[0]
    if (firstKey) {
      const val = data[firstKey]
      return Array.isArray(val) ? `${firstKey}: ${val[0]}` : `${firstKey}: ${val}`
    }
  } catch {
    // ignore json parse failures
  }
  return fallback
}
