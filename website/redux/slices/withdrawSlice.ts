import { createSlice } from '@reduxjs/toolkit'
import { submitWithdrawAsync, WithdrawResponse } from '../services/withdrawService'

interface WithdrawState {
  data: WithdrawResponse['data'] | null
  loading: boolean
  error: string | null
  message: string | null
}

const initialState: WithdrawState = {
  data: null,
  loading: false,
  error: null,
  message: null,
}

const withdrawSlice = createSlice({
  name: 'withdraw',
  initialState,
  reducers: {
    clearWithdrawError: (state) => {
      state.error = null
    },
    clearWithdrawState: (state) => {
      state.data = null
      state.loading = false
      state.error = null
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitWithdrawAsync.pending, (state) => {
        state.loading = true
        state.error = null
        state.message = null
      })
      .addCase(submitWithdrawAsync.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload?.data ?? null
        state.message = action.payload?.message || null
      })
      .addCase(submitWithdrawAsync.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || 'Failed to submit withdraw request'
      })
  },
})

export const { clearWithdrawError, clearWithdrawState } = withdrawSlice.actions
export default withdrawSlice.reducer
