/**
 * Thin client for the Spring Boot API. Vite proxies /api to http://localhost:8080
 * (see vite.config.js), so the browser only ever talks to one origin.
 */
const TOKEN_KEY = 'popubec-token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

export class ApiError extends Error {
  constructor(status, message, errors = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

// AuthContext registers a callback here so an expired session logs the user out.
let onSessionExpired = () => {}
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler
}

async function request(method, path, body) {
  const token = getToken()
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?')
  }

  // Void endpoints (logout, delete) answer with an empty body.
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && token) onSessionExpired()
    throw new ApiError(response.status, data?.error ?? 'Something went wrong.', data?.errors ?? {})
  }
  return data
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body = {}) => request('POST', path, body),
  put: (path, body = {}) => request('PUT', path, body),
  patch: (path, body = {}) => request('PATCH', path, body),
  del: (path) => request('DELETE', path),
}

/**
 * Run an API call and return { ok: true, data } or { ok: false, error, errors } instead of
 * throwing, so the screens can keep their simple `if (!result.ok)` handling.
 */
export async function attempt(call) {
  try {
    return { ok: true, data: await call() }
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, error: error.message, errors: error.errors }
    throw error
  }
}
