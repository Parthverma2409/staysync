import { create } from 'zustand'
import type { User } from '@supabase/supabase-js'
import type { UserRole } from '@staysync/shared'

interface AuthState {
  user: User | null
  role: UserRole | null
  setUser: (user: User, role: UserRole) => void
  clearUser: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: null,
  setUser: (user, role) => set({ user, role }),
  clearUser: () => set({ user: null, role: null }),
}))
