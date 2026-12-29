import { createAsyncThunk } from '@reduxjs/toolkit'
import { api, ApiResponse } from './api'

export interface WithdrawRequest {
  amount: number
  method: string
}

export type WithdrawResponse = ApiResponse<any>

// Simple thunk-style service similar to admin panel
export const submitWithdrawAsync = createAsyncThunk<
  WithdrawResponse,
  WithdrawRequest,
  { rejectValue: string }
>('withdraw/submit', async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<WithdrawResponse>('/users/withdraw', payload)
    if (!response?.success) {
      return rejectWithValue(response?.message || 'Failed to submit withdraw request')
    }
    return response
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to submit withdraw request')
  }
})
