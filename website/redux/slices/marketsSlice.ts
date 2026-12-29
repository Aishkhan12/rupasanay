/**
 * Markets Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { marketsService, MarketsResponse, MarketsRequest, Market } from '../services/marketsService'

interface MarketsState {
  allMarketList: Market[]
  marketsList: Market[]
  currentMarket: Market | null
  loading: boolean
  message: string | null
  pagination: {
    page: number
    limit: number
    total?: number
  }
}

const initialState: MarketsState = {
  allMarketList: [],
  marketsList: [],
  currentMarket: null,
  loading: false,
  message: null,
  pagination: {
    page: 1,
    limit: 100,
  },
}

// Async Thunk
export const fetchAllMarkets = createApiAsyncThunk<MarketsResponse, MarketsRequest | undefined>(
  'markets/fetchAllMarkets',
  marketsService.getMarkets,
  'Failed to fetch markets'
)

export const fetchMarketsList = createApiAsyncThunk<MarketsResponse, void>(
  'markets/fetchMarketsList',
  marketsService.getMarketsList,
  'Failed to fetch markets'
)

export const fetchMarketById = createApiAsyncThunk<{ data: Market; message?: string }, string>(
  'markets/fetchMarketById',
  async (marketId: string) => {
    const response = await marketsService.getMarketById(marketId)
    return {
      data: response.data as Market,
      message: response.message,
    }
  },
  'Failed to fetch market'
)

// Slice
const marketsSlice = createSlice({
  name: 'markets',
  initialState,
  reducers: {
    clearError: (state) => {
      state.message = null
    },
    resetMarkets: (state) => {
      state.allMarketList = []
      state.message = null
      state.pagination = { page: 1, limit: 100 }
    },
    setPagination: (state, action: PayloadAction<{ page: number; limit: number }>) => {
      state.pagination = { ...state.pagination, ...action.payload }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllMarkets.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(fetchAllMarkets.fulfilled, (state, action: PayloadAction<MarketsResponse>) => {
        state.loading = false
        state.allMarketList = (action.payload.data as Market[]) || []
        state.pagination = {
          ...state.pagination,
          ...(action.payload.page && { page: action.payload.page }),
          ...(action.payload.limit && { limit: action.payload.limit }),
          ...(action.payload.total !== undefined && { total: action.payload.total }),
        }
        state.message = action.payload.message || null
      })
      .addCase(fetchAllMarkets.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch markets'
      })

      // get markets list with time
      .addCase(fetchMarketsList.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(fetchMarketsList.fulfilled, (state, action: PayloadAction<MarketsResponse>) => {
        state.loading = false
        state.marketsList = (action.payload.data as Market[]) || []
        state.message = action.payload.message || null
      })
      .addCase(fetchMarketsList.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch markets'
      })

      // get market by ID
      .addCase(fetchMarketById.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(fetchMarketById.fulfilled, (state, action: PayloadAction<{ data: Market; message?: string }>) => {
        state.loading = false
        state.currentMarket = action.payload.data
        state.message = action.payload.message || null
      })
      .addCase(fetchMarketById.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch market'
        state.currentMarket = null
      })
  },
})

export const { clearError, resetMarkets, setPagination } = marketsSlice.actions
export default marketsSlice.reducer

