/**
 * Reusable AsyncThunk Creator
 * Simplifies creating AsyncThunk functions for API calls
 */

import { createAsyncThunk, AsyncThunkPayloadCreator } from '@reduxjs/toolkit'

export interface AsyncThunkConfig {
  rejectValue: { message: string }
}

/**
 * Creates a standardized AsyncThunk for API service calls
 * @param type - The action type (e.g., 'gameTypeRates/fetchRates')
 * @param serviceCall - The async service function to call
 * @param errorMessage - Optional custom error message
 */
export function createApiAsyncThunk<TResponse, TRequest = void>(
  type: string,
  serviceCall: (arg: TRequest) => Promise<TResponse>,
  errorMessage?: string
) {
  return createAsyncThunk<TResponse, TRequest, AsyncThunkConfig>(
    type,
    async (arg: TRequest, { rejectWithValue }) => {
      try {
        return await serviceCall(arg)
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : errorMessage || 'An error occurred'
        return rejectWithValue({ message })
      }
    }
  )
}

/**
 * Creates AsyncThunk handlers for common loading/error states
 * Returns handlers for pending, fulfilled, and rejected cases
 */
export function createAsyncThunkHandlers<TState extends { loading: boolean; message: string | null }>(
  stateKey: keyof TState
) {
  return {
    pending: (state: TState) => {
      state.loading = true
      state.message = null
    },
    fulfilled: <TData>(state: TState, action: { payload: TData }) => {
      state.loading = false
      ;(state[stateKey] as any) = action.payload
      state.message = null
    },
    rejected: (state: TState, action: { payload?: { message?: string } }) => {
      state.loading = false
      state.message = action.payload?.message || 'An error occurred'
    },
  }
}

