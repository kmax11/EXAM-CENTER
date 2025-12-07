import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      
      login: async (email, password, role = 'student') => {
        // TODO: Replace with actual API call
        // For now, simulate API call
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Mock authentication
        const mockUser = {
          id: '1',
          email,
          name: email.split('@')[0],
          role,
        }
        
        const mockToken = 'mock-token-' + Date.now()
        
        set({
          user: mockUser,
          token: mockToken,
          isAuthenticated: true,
        })
      },
      
      signup: async (email, password, name) => {
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const mockUser = {
          id: '1',
          email,
          name,
          role: 'student',
        }
        
        const mockToken = 'mock-token-' + Date.now()
        
        set({
          user: mockUser,
          token: mockToken,
          isAuthenticated: true,
        })
      },
      
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)

