'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import {
  getAuthToken,
  isAuthenticated,
  getUserData,
  setAuthToken as saveAuthToken,
  setUserData as saveUserData,
  clearAuth,
  UserData,
} from '@/utils/auth'

interface AuthContextType {
  isAuthenticated: boolean
  user: UserData | null
  login: (token: string, userData?: UserData) => void
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<{
    isAuthenticated: boolean
    user: UserData | null
    loading: boolean
  }>({
    isAuthenticated: false,
    user: null,
    loading: true,
  })

  useEffect(() => {
    // Check authentication status on mount
    const checkAuth = () => {
      const authenticated = isAuthenticated()
      const user = getUserData()
      setAuthState({
        isAuthenticated: authenticated,
        user: user,
        loading: false,
      })
    }

    checkAuth()
  }, [])

  const login = (token: string, userData?: UserData) => {
    saveAuthToken(token)
    if (userData) {
      saveUserData(userData)
    }
    setAuthState({
      isAuthenticated: true,
      user: userData || getUserData(),
      loading: false,
    })
  }

  const logout = () => {
    clearAuth()
    setAuthState({
      isAuthenticated: false,
      user: null,
      loading: false,
    })
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: authState.isAuthenticated,
        user: authState.user,
        login,
        logout,
        loading: authState.loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
