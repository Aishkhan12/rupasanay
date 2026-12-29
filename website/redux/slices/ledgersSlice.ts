/**
 * Ledgers Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { ledgersService, LedgerEntry, LedgerQuery } from '../services/ledgersService'

interface LedgersState {
  list: LedgerEntry[]
  loading: boolean
  message: string | null
}

const initialState: LedgersState = {
  list: [],
  loading: false,
  message: null,
}

export const getUserLedgers = createApiAsyncThunk<LedgerEntry[], LedgerQuery>(
  'ledgers/getUserLedgers',
  ledgersService.getUserLedgers,
  'Failed to fetch ledgers'
)

const ledgersSlice = createSlice({
  name: 'ledgers',
  initialState,
  reducers: {
    resetLedgers: (state) => {
      state.list = []
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserLedgers.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(getUserLedgers.fulfilled, (state, action: PayloadAction<LedgerEntry[]>) => {
        state.loading = false
        state.list = action.payload || []
      })
      .addCase(getUserLedgers.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch ledgers'
      })
  },
})

export const { resetLedgers } = ledgersSlice.actions
export default ledgersSlice.reducer
