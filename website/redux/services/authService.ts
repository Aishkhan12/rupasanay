/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import { api } from './api'

export interface LoginRequest {
  number: string
  password: string
}

export interface LoginResponse {
  token?: string
  accessToken?: string
  user?: UserData
  message?: string
  [key: string]: any
}

export interface RegisterRequest {
  name: string
  mobile: string
  password: string
}

export interface RegisterResponse {
  message?: string
  user?: UserData
}

export interface UserData {
  id?: string
  mobile: string
  name?: string
  email?: string
  [key: string]: any
}

export interface RequestLoginOtpPayload {
  number: string
}

export interface RequestLoginOtpResponse {
  message?: string
  success?: boolean
}

export interface VerifyLoginOtpPayload {
  number: string
  otp: string
}

export interface VerifyLoginOtpResponse {
  message?: string
  success?: boolean
  token?: string
  access_token?: string
  user?: UserData
}

/**
 * Authentication Service
 */
export const authService = {
  /**
   * Login user with mobile and password
   */
  login: (credentials: LoginRequest) =>
    postAndUnwrap<LoginResponse>('/users/login/password', credentials, 'Login failed'),

  /**
   * Register a new user
   */
  register: (payload: RegisterRequest) =>
    postAndUnwrap<RegisterResponse>(
      '/users/register',
      { name: payload.name, number: payload.mobile, password: payload.password },
      'Registration failed'
    ),

  /**
   * Request OTP for login by mobile number
   */
  requestLoginOtp: (payload: RequestLoginOtpPayload) =>
    postAndUnwrap<RequestLoginOtpResponse>('/users/login/otp/request', payload, 'OTP request failed'),

  /**
   * Verify OTP for login
   */
  verifyLoginOtp: (payload: VerifyLoginOtpPayload) =>
    postAndUnwrap<VerifyLoginOtpResponse>('/users/login/otp/verify', payload, 'OTP verification failed'),
}

// Helpers
const postAndUnwrap = async <T>(
  url: string,
  body: unknown,
  defaultError: string
): Promise<T> => {
  const response = await api.post<T>(url, body)
  if (!response.success) {
    throw new Error(response.message || defaultError)
  }
  return response.data ?? (response as unknown as T)
}
