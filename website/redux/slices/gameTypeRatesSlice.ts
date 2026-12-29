/**
 * Game Type Rates Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { gameTypeRatesService, GameTypeRate } from '../services/gameTypeRatesService'

interface GameTypeRatesState {
  rates: GameTypeRate[]
  loading: boolean
  error: string | null
}

const initialState: GameTypeRatesState = {
  rates: [],
  loading: false,
  error: null,
}

// Async Thunk using reusable helper
export const fetchGameTypeRates = createApiAsyncThunk<GameTypeRate[], void>(
  'gameTypeRates/fetchRates',
  gameTypeRatesService.getGameTypeRates,
  'Failed to fetch game type rates'
)

// Slice
const gameTypeRatesSlice = createSlice({
  name: 'gameTypeRates',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    resetRates: (state) => {
      state.rates = []
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGameTypeRates.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchGameTypeRates.fulfilled, (state, action: PayloadAction<GameTypeRate[]>) => {
        state.loading = false
        state.rates = action.payload
        state.error = null
      })
      .addCase(fetchGameTypeRates.rejected, (state, action) => {
        state.loading = false
        const message =
          (action.payload as { message?: string } | undefined)?.message ||
          (typeof action.payload === 'string' ? action.payload : undefined) ||
          'Failed to fetch game type rates'
        state.error = message
      })
  },
})

export const { clearError, resetRates } = gameTypeRatesSlice.actions
export default gameTypeRatesSlice.reducer

