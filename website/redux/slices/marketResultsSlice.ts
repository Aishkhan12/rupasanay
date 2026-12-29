/**
 * Market Results Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import {
  marketResultsService,
  MarketResultsRequest,
  MarketResultsResponse,
  MarketResult,
} from '../services/marketResultsService'

interface MarketResultsState {
  data: MarketResult[]
  loading: boolean
  message: string | null
}

const initialState: MarketResultsState = {
  data: [],
  loading: false,
  message: null,
}

export const fetchMarketResultsByMarketAndGameType = createApiAsyncThunk<
  MarketResultsResponse,
  MarketResultsRequest
>(
  'marketResults/fetchByMarketAndGameType',
  marketResultsService.getMarketResultsByMarketAndGameType,
  'Failed to fetch market results'
)

const marketResultsSlice = createSlice({
  name: 'marketResults',
  initialState,
  reducers: {
    clearMarketResultsMessage: (state) => {
      state.message = null
    },
    resetMarketResults: (state) => {
      state.data = []
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMarketResultsByMarketAndGameType.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(
        fetchMarketResultsByMarketAndGameType.fulfilled,
        (state, action: PayloadAction<MarketResultsResponse>) => {
          state.loading = false
          state.data = (action.payload.data as MarketResult[]) || []
          state.message = action.payload.message || null
        }
      )
      .addCase(fetchMarketResultsByMarketAndGameType.rejected, (state, action) => {
        state.loading = false
        state.message =
          (action.payload as { message?: string })?.message ||
          'Failed to fetch market results'
      })
  },
})

export const { clearMarketResultsMessage, resetMarketResults } =
  marketResultsSlice.actions
export default marketResultsSlice.reducer


