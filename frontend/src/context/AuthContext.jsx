import { createContext, useContext, useEffect, useState } from 'react'
import { ApiError, api, attempt, getToken, setSessionExpiredHandler, setToken } from '../lib/api'

const Ctx = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // With a saved token we must ask the server who it belongs to before rendering anything.
  const [ready, setReady] = useState(() => !getToken())
  const role = user?.role ?? 'Visitor'

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setToken(null)
      setUser(null)
    })
    if (!getToken()) return
    api
      .get('/auth/me')
      .then(setUser)
      .catch((error) => {
        // Only a rejected token ends the session. If the server is down, keep it for later.
        if (error instanceof ApiError && error.status === 401) setToken(null)
      })
      .finally(() => setReady(true))
  }, [])

  const open = (result) => {
    if (!result.ok) return result
    setToken(result.data.token)
    setUser(result.data.user)
    return { ok: true, user: result.data.user }
  }

  const login = async (email, password) =>
    open(await attempt(() => api.post('/auth/login', { email, password })))

  const register = async ({ name, email, password, role: wanted }) =>
    open(await attempt(() => api.post('/auth/register', { name, email, password, role: wanted })))

  /** Change the signed-in user's own name and profile picture. */
  const updateAccount = async (draft) => {
    const result = await attempt(() => api.put('/auth/me', draft))
    if (!result.ok) return result
    setUser(result.data)
    return { ok: true, user: result.data }
  }

  const logout = () => {
    api.post('/auth/logout').catch(() => {})
    setToken(null)
    setUser(null)
  }

  if (!ready) return null
  return (
    <Ctx.Provider
      value={{ user, role, login, register, logout, updateAccount, setCurrentUser: setUser }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
