/**
 * Base API Configuration
 * API Base URL: https://backend.sanay.online/
 */

import { clearAuth } from '@/utils/auth'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://backend.sanay.online'

export interface ApiResponse<T = any> {
  statusCode: number
  success: boolean
  data?: T
  message?: string
}

export interface ApiError {
  message: string
  statusCode?: number
  data?: any
}

/**
 * Custom API Error class
 */
export class ApiException extends Error {
  statusCode?: number
  data?: any

  constructor(message: string, statusCode?: number, data?: any) {
    super(message)
    this.name = 'ApiException'
    this.statusCode = statusCode
    this.data = data
  }
}

/**
 * Get authentication token from storage
 * Checks access_token first (current standard), then falls back to old keys for compatibility
 */
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('access_token') || 
           localStorage.getItem('accessToken') || 
           localStorage.getItem('auth_token')
  }
  return null
}

/**
 * Create headers with authentication token
 */
const createHeaders = (customHeaders?: Record<string, string>): HeadersInit => {
  const token = getAuthToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...customHeaders,
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return headers
}

/**
 * Handle API response
 */
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    // Token expired / unauthorized - clear auth and force login
    if (response.status === 401 || response.status === 403) {
      if (typeof window !== 'undefined') {
        clearAuth()
        window.location.href = '/login'
      }
    }

    const errorData = await response.json().catch(() => ({}))
    throw new ApiException(
      errorData.message || `HTTP error! status: ${response.status}`,
      response.status,
      errorData
    )
  }

  const data = await response.json()
  return data
}

/**
 * Base API methods
 */
export const api = {
  /**
   * GET request
   */
  get: async <T = any>(endpoint: string, customHeaders?: Record<string, string>): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: createHeaders(customHeaders),
    })

    return handleResponse<ApiResponse<T>>(response)
  },

  /**
   * POST request
   */
  post: async <T = any>(
    endpoint: string,
    data?: any,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: createHeaders(customHeaders),
      body: data ? JSON.stringify(data) : undefined,
    })

    return handleResponse<ApiResponse<T>>(response)
  },

  /**
   * PUT request
   */
  put: async <T = any>(
    endpoint: string,
    data?: any,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: createHeaders(customHeaders),
      body: data ? JSON.stringify(data) : undefined,
    })

    return handleResponse<ApiResponse<T>>(response)
  },

  /**
   * PATCH request
   */
  patch: async <T = any>(
    endpoint: string,
    data?: any,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers: createHeaders(customHeaders),
      body: data ? JSON.stringify(data) : undefined,
    })

    return handleResponse<ApiResponse<T>>(response)
  },

  /**
   * DELETE request
   */
  delete: async <T = any>(
    endpoint: string,
    customHeaders?: Record<string, string>
  ): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: createHeaders(customHeaders),
    })

    return handleResponse<ApiResponse<T>>(response)
  },
}

