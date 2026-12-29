/**
 * Starline Markets Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import {
  starlineMarketService,
  StarlineMarketsResponse,
  StarlineMarketsRequest,
  StarlineMarket,
} from '../services/starlineMarketService'

interface StarlineMarketState {
  starlineMarkets: StarlineMarket[]
  loading: boolean
  message: string | null
  error: string | null
}

const initialState: StarlineMarketState = {
  starlineMarkets: [],
  loading: false,
  message: null,
  error: null,
}

export const fetchAllStarlineMarkets = createApiAsyncThunk<
  StarlineMarketsResponse,
  StarlineMarketsRequest | undefined
>(
  'starlineMarket/fetchAllStarlineMarkets',
  (params) => starlineMarketService.getAllStarlineMarkets(params || { page: 1, limit: 1000 }),
  'Failed to fetch starline markets'
)

const starlineMarketSlice = createSlice({
  name: 'starlineMarket',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllStarlineMarkets.pending, (state) => {
        state.loading = true
        state.message = null
        state.error = null
      })
      .addCase(fetchAllStarlineMarkets.fulfilled, (state, action: PayloadAction<StarlineMarketsResponse>) => {
        state.loading = false
        state.starlineMarkets = action.payload?.data ?? []
        state.message = action.payload?.message ?? null
        state.error = null
      })
      .addCase(fetchAllStarlineMarkets.rejected, (state, action) => {
        state.loading = false
        state.error =
          (action.payload as { message?: string })?.message ?? 'Failed to fetch starline markets'
        state.message = null
      })
  },
})

export default starlineMarketSlice.reducer
