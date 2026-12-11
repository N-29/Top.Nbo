import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { apiFetch, clearTokens, extractErrorMessage, getTokens, setTokens } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const { access } = getTokens()
    if (!access) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const res = await apiFetch('/auth/me/')
      if (res.ok) {
        const data = await res.json()
        setUser(data)
        setLoading(false)
        return data
      }
      clearTokens()
      setUser(null)
    } catch {
      setUser(null)
    }
    setLoading(false)
    return null
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = async (username, password) => {
    const res = await apiFetch('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Invalid username or password.'))
    }
    const data = await res.json()
    setTokens(data.access, data.refresh)
    return await refreshUser()
  }

  const register = async ({ username, email, password }) => {
    const res = await apiFetch('/auth/register/', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    })
    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Could not create account.'))
    }
    return await login(username, password)
  }

  const logout = () => {
    clearTokens()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
