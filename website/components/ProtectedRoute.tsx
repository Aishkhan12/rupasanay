'use client'

import { useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Box, CircularProgress } from '@mui/material'
import { useAppSelector, useAppDispatch } from '@/redux/hooks'
import { hydrateAuth, logout } from '@/redux/slices/authSlice'
import type { RootState } from '@/redux/store'
import { clearAuth, getAuthToken } from '@/utils/auth'
import useAppResumeReset from '@/hooks/useAppResumeReset'

interface ProtectedRouteProps {
  children: React.ReactNode
}

// Routes that don't require authentication
const publicRoutes = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/verify-otp',
  '/privacy-policy',
  '/terms',
  '/age-verification',
]

const publicPrefixes = ['/chart']

const isPublicPath = (pathname: string | null) => {
  const path = pathname || ''
  if (publicRoutes.includes(path)) return true
  return publicPrefixes.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  )
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const dispatch = useAppDispatch()
  // Use Redux auth state instead of AuthContext
  const { isAuthenticated, loading, _hydrated } = useAppSelector((state: RootState) => state.auth)
  const router = useRouter()
  const pathname = usePathname()
  const hasPatchedFetch = useRef(false)

  // Coming back to the tab after leaving it restarts on the dashboard
  useAppResumeReset(_hydrated && isAuthenticated && !isPublicPath(pathname), pathname)
  
  // Hydrate auth state from localStorage on client mount
  useEffect(() => {
    if (!_hydrated && typeof window !== 'undefined') {
      dispatch(hydrateAuth())
    }
  }, [dispatch, _hydrated])

  // Patch global fetch to catch 401/403 anywhere and force logout/redirect
  useEffect(() => {
    if (hasPatchedFetch.current || typeof window === 'undefined') return
    const originalFetch = window.fetch.bind(window)
    window.fetch = async (...args) => {
      const res = await originalFetch(...args)
      if (res.status === 401 || res.status === 403) {
        clearAuth()
        dispatch(logout())
        router.replace('/login')
      }
      return res
    }
    hasPatchedFetch.current = true
    return () => {
      window.fetch = originalFetch
    }
  }, [dispatch, router])

  useEffect(() => {
    // Only check auth after hydration
    if (!_hydrated) return
    
    // Check if route is public
    const isPublicRoute = isPublicPath(pathname)

    // If not loading and not authenticated and trying to access protected route
    if (!loading && !isAuthenticated && !isPublicRoute) {
      router.push('/login')
    }
  }, [isAuthenticated, loading, pathname, router, _hydrated])

  // If token missing/cleared while state still authenticated, force logout
  useEffect(() => {
    if (!_hydrated || loading) return
    const isPublicRoute = isPublicPath(pathname)
    const token = getAuthToken()
    if (!token && isAuthenticated && !isPublicRoute) {
      clearAuth()
      dispatch(logout())
      router.replace('/login')
    }
  }, [dispatch, isAuthenticated, loading, pathname, router, _hydrated])

  // Show loading spinner while hydrating or checking authentication
  if (!_hydrated || loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  // If not authenticated and trying to access protected route, show loading while redirecting
  const isPublicRoute = isPublicPath(pathname)
  if (!isAuthenticated && !isPublicRoute) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  return <>{children}</>
}
