import { create } from 'zustand'
import { api } from '../api/client'

interface User {
  id: string
  name: string
  email: string
  role: string
  farmId: string
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loadFromStorage: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: false,

  loadFromStorage: () => {
    const token = localStorage.getItem('cultiva_token')
    const userStr = localStorage.getItem('cultiva_user')
    if (token && userStr) {
      try {
        set({ token, user: JSON.parse(userStr) })
      } catch {
        localStorage.removeItem('cultiva_token')
        localStorage.removeItem('cultiva_user')
      }
    }
  },

  login: async (email, password) => {
    set({ loading: true })
    try {
      const data = await api.post<{ tokens: { accessToken: string }; user: User }>('/auth/login', { email, password })
      localStorage.setItem('cultiva_token', data.tokens.accessToken)
      localStorage.setItem('cultiva_user', JSON.stringify(data.user))
      set({ token: data.tokens.accessToken, user: data.user, loading: false })
    } catch (err) {
      set({ loading: false })
      throw err
    }
  },

  logout: () => {
    localStorage.removeItem('cultiva_token')
    localStorage.removeItem('cultiva_user')
    set({ user: null, token: null })
  },
}))
