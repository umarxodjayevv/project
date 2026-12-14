const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const KEY = 'token'

export const getToken = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export const setToken = (t) => {
  try {
    if (t) localStorage.setItem(KEY, t)
    else localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (auth) {
    const t = getToken()
    if (t) headers.Authorization = `Bearer ${t}`
  }

  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    const err = new Error('network')
    err.status = 0
    throw err
  }

  if (!res.ok) {
    const err = new Error('request failed')
    err.status = res.status
    throw err
  }
  return res.json()
}

export const register = (email, password) =>
  request('/auth/register', { method: 'POST', body: { email, password } })

export const login = (email, password) =>
  request('/auth/login', { method: 'POST', body: { email, password } })

export const listCycles = () => request('/cycles', { auth: true })

export const addCycle = (c) =>
  request('/cycles', { method: 'POST', body: c, auth: true })

export const deleteAccount = () =>
  request('/account', { method: 'DELETE', auth: true })
