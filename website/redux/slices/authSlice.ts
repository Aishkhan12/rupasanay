/**
 * Auth Slice
 * Handles authentication state management with AsyncThunk
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import {
  authService,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  UserData,
  RequestLoginOtpPayload,
  RequestLoginOtpResponse,
  VerifyLoginOtpPayload,
  VerifyLoginOtpResponse,
} from '../services/authService'

interface AuthState {
  user: UserData | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
  registering: boolean
  registerError: string | null
  registerMessage: string | null
  otpRequesting: boolean
  otpRequestError: string | null
  otpRequestMessage: string | null
  otpVerifying: boolean
  otpVerifyError: string | null
  _hydrated: boolean // Flag to track if state has been hydrated from localStorage
}

// Helper functions for localStorage
const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('access_token')
}

const getStoredUserData = (): UserData | null => {
  if (typeof window === 'undefined') return null
  const userDataStr = localStorage.getItem('user_data')
  if (!userDataStr) return null
  try {
    return JSON.parse(userDataStr)
  } catch {
    return null
  }
}

const clearStorage = () => {
  if (typeof window === 'undefined') return
  localStorage.removeItem('access_token')
  localStorage.removeItem('user_data')
}

const saveAuthData = (token: string, user?: UserData) => {
  if (typeof window === 'undefined') return
  localStorage.setItem('access_token', token)
  if (user) {
    localStorage.setItem('user_data', JSON.stringify(user))
  }
}

const applyAuthSuccess = (
  state: AuthState,
  payload: Partial<LoginResponse | VerifyLoginOtpResponse>,
  fallbackMobile?: string
) => {
  const token = (payload as any)?.token || (payload as any)?.access_token
  const user = (payload as any)?.user || { mobile: fallbackMobile || '' }

  state.user = user
  state.token = token || null
  state.isAuthenticated = !!token
  state._hydrated = true

  if (token && typeof window !== 'undefined') {
    saveAuthData(token, user)
  }
}

// Initial state - Don't read from localStorage at module load time (SSR issue)
// State will be hydrated from localStorage on client side
const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  registering: false,
  registerError: null,
  registerMessage: null,
  otpRequesting: false,
  otpRequestError: null,
  otpRequestMessage: null,
  otpVerifying: false,
  otpVerifyError: null,
  _hydrated: false,
}

// Async Thunks
export const loginUser = createAsyncThunk<LoginResponse, LoginRequest, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials)
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
      return rejectWithValue(message)
    }
  }
)

export const registerUser = createAsyncThunk<
  RegisterResponse,
  RegisterRequest,
  { rejectValue: string }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const response = await authService.register(payload)
    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed'
    return rejectWithValue(message)
  }
})

export const requestLoginOtp = createAsyncThunk<
  RequestLoginOtpResponse,
  RequestLoginOtpPayload,
  { rejectValue: string }
>('auth/requestLoginOtp', async (payload, { rejectWithValue }) => {
  try {
    const response = await authService.requestLoginOtp(payload)
    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'OTP request failed'
    return rejectWithValue(message)
  }
})

export const verifyLoginOtp = createAsyncThunk<
  VerifyLoginOtpResponse,
  VerifyLoginOtpPayload,
  { rejectValue: string }
>('auth/verifyLoginOtp', async (payload, { rejectWithValue }) => {
  try {
    const response = await authService.verifyLoginOtp(payload)
    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'OTP verification failed'
    return rejectWithValue(message)
  }
})

// Auth Slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Hydrate auth state from localStorage (call this on client mount)
    hydrateAuth: (state) => {
      if (state._hydrated) return // Only hydrate once
      const token = getStoredToken()
      const user = getStoredUserData()
      state.token = token
      state.user = user
      state.isAuthenticated = !!token
      state._hydrated = true
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = null
      clearStorage()
    },
    clearError: (state) => {
      state.error = null
    },
    clearRegisterStatus: (state) => {
      state.registerError = null
      state.registerMessage = null
    },
    clearOtpStatus: (state) => {
      state.otpRequestError = null
      state.otpRequestMessage = null
      state.otpRequesting = false
      state.otpVerifying = false
      state.otpVerifyError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<LoginResponse>) => {
        state.loading = false
        state.error = null
        applyAuthSuccess(state, action.payload)
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Login failed'
        state.isAuthenticated = false
      })

      // Register user
      .addCase(registerUser.pending, (state) => {
        state.registering = true
        state.registerError = null
        state.registerMessage = null
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<RegisterResponse>) => {
        state.registering = false
        state.registerError = null
        state.registerMessage = action.payload.message || 'Registered successfully'
        if (action.payload.user) {
          state.user = action.payload.user
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registering = false
        state.registerError = action.payload || 'Registration failed'
      })

      // Request OTP
      .addCase(requestLoginOtp.pending, (state) => {
        state.otpRequesting = true
        state.otpRequestError = null
        state.otpRequestMessage = null
      })
      .addCase(requestLoginOtp.fulfilled, (state, action: PayloadAction<RequestLoginOtpResponse>) => {
        state.otpRequesting = false
        state.otpRequestError = null
        state.otpRequestMessage = action.payload.message || 'OTP sent successfully'
      })
      .addCase(requestLoginOtp.rejected, (state, action) => {
        state.otpRequesting = false
        state.otpRequestError = action.payload || 'OTP request failed'
      })

      // Verify OTP
      .addCase(verifyLoginOtp.pending, (state) => {
        state.otpVerifying = true
        state.otpVerifyError = null
      })
      .addCase(verifyLoginOtp.fulfilled, (state, action: PayloadAction<VerifyLoginOtpResponse>) => {
        state.otpVerifying = false
        state.otpVerifyError = null
        const mobile = (action as any)?.meta?.arg?.number
        applyAuthSuccess(state, action.payload, mobile)
      })
      .addCase(verifyLoginOtp.rejected, (state, action) => {
        state.otpVerifying = false
        state.otpVerifyError = action.payload || 'OTP verification failed'
        state.isAuthenticated = false
      })
  },
})

export const {
  logout,
  clearError,
  hydrateAuth,
  clearRegisterStatus,
  clearOtpStatus,
} = authSlice.actions
export default authSlice.reducer
