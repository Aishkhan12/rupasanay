// Auth utility functions for token management

const AUTH_TOKEN_KEY = 'rupa999_auth_token'
const USER_DATA_KEY = 'rupa999_user_data'
// New Redux system keys
const ACCESS_TOKEN_KEY = 'access_token' // primary token key used by Redux/auth slice
const LEGACY_ACCESS_TOKEN_KEY = 'accessToken' // keep for backward compatibility
const REDUX_USER_DATA_KEY = 'UserData'

export interface UserData {
  mobile?: string
  name?: string
  [key: string]: any
}

/**
 * Get auth token from localStorage
 * Checks both old and new token keys for compatibility
 */
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null
  // Prefer new key, then legacy/back-compat keys
  return (
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
    localStorage.getItem(LEGACY_ACCESS_TOKEN_KEY) ||
    localStorage.getItem('auth_token') ||
    localStorage.getItem(AUTH_TOKEN_KEY)
  )
}

/**
 * Set auth token in localStorage
 */
export const setAuthToken = (token: string): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
  localStorage.setItem(AUTH_TOKEN_KEY, token) // keep old key in sync for compatibility
}

/**
 * Remove auth token and related auth data from localStorage
 */
export const removeAuthToken = (): void => {
  if (typeof window === 'undefined') return
  // Old keys
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(USER_DATA_KEY)
  // Newer keys used by Redux/auth slice
  localStorage.removeItem(ACCESS_TOKEN_KEY) // access_token
  localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY) // accessToken
  localStorage.removeItem('user_data')
}

/**
 * Check if user is authenticated
 * Checks for accessToken or other token keys
 */
export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false
  // Check for any token key (Redux system or old system)
  return !!(
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
    localStorage.getItem('auth_token') ||
    localStorage.getItem(AUTH_TOKEN_KEY)
  )
}

/**
 * Set user data in localStorage
 */
export const setUserData = (userData: UserData): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData))
}

/**
 * Get user data from localStorage
 * Checks both old and new user data keys
 */
export const getUserData = (): UserData | null => {
  if (typeof window === 'undefined') return null
  // Check new Redux key first, then fallback to old key
  const userDataStr = localStorage.getItem(REDUX_USER_DATA_KEY) || localStorage.getItem(USER_DATA_KEY)
  if (!userDataStr) return null
  try {
    return JSON.parse(userDataStr)
  } catch {
    return null
  }
}

/**
 * Clear all auth data
 */
export const clearAuth = (): void => {
  removeAuthToken()
}
