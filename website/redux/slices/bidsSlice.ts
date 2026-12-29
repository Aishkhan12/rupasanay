/**
 * Bids Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import {
  createBidAsync,
  createStarlineBidAsync,
  getUserBidsAsync,
  getBidsAsync,
  getWinningBidsAsync,
  CreateBidResponse,
  GetUserBidsResponse,
} from '../services/bidsService'

interface BidsState {
  lastBid: CreateBidResponse['data'] | null
  userBids: GetUserBidsResponse['data'] | null
  bidsList: any[] | null // for getBids (e.g. starline bid history)
  winningBidsList: any[] | null // for getWinningBids (e.g. starline win history)
  loading: boolean // for create bid
  listLoading: boolean // for fetch user bids / getBids
  winningListLoading: boolean // for getWinningBids
  message: string | null
  error: string | null
}

const initialState: BidsState = {
  lastBid: null,
  userBids: null,
  bidsList: null,
  winningBidsList: null,
  loading: false,
  listLoading: false,
  winningListLoading: false,
  message: null,
  error: null,
}

const bidsSlice = createSlice({
  name: 'bids',
  initialState,
  reducers: {
    clearBidMessage: (state) => {
      state.message = null
      state.error = null
    },
    resetBids: (state) => {
      state.lastBid = null
      state.userBids = null
      state.bidsList = null
      state.winningBidsList = null
      state.message = null
      state.loading = false
      state.listLoading = false
      state.winningListLoading = false
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBidAsync.pending, (state) => {
        state.loading = true
        state.message = null
        state.error = null
      })
      .addCase(createBidAsync.fulfilled, (state, action: PayloadAction<CreateBidResponse>) => {
        state.loading = false
        state.lastBid = action.payload?.data ?? null
        state.message = action.payload?.message || 'Bid placed successfully'
      })
      .addCase(createBidAsync.rejected, (state, action) => {
        state.loading = false
        state.error =
          (action.payload as string) || (action.payload as { message?: string })?.message || 'Failed to place bid'
        state.message = null
      })

      .addCase(createStarlineBidAsync.pending, (state) => {
        state.loading = true
        state.message = null
        state.error = null
      })
      .addCase(createStarlineBidAsync.fulfilled, (state, action: PayloadAction<CreateBidResponse>) => {
        state.loading = false
        state.lastBid = action.payload?.data ?? null
        state.message = action.payload?.message || 'Starline bid placed successfully'
      })
      .addCase(createStarlineBidAsync.rejected, (state, action) => {
        state.loading = false
        state.error =
          (action.payload as string) || (action.payload as { message?: string })?.message || 'Failed to place starline bid'
        state.message = null
      })

      .addCase(getUserBidsAsync.pending, (state) => {
        state.listLoading = true
        state.message = null
        state.error = null
      })
      .addCase(getUserBidsAsync.fulfilled, (state, action: PayloadAction<GetUserBidsResponse>) => {
        state.listLoading = false
        state.userBids = action.payload?.data ?? null
        state.message = action.payload?.message || null
      })
      .addCase(getUserBidsAsync.rejected, (state, action) => {
        state.listLoading = false
        state.error =
          (action.payload as string) ||
          (action.payload as { message?: string })?.message ||
          'Failed to fetch user bids'
        state.message = null
      })

      .addCase(getBidsAsync.pending, (state) => {
        state.listLoading = true
        state.error = null
      })
      .addCase(getBidsAsync.fulfilled, (state, action: PayloadAction<GetUserBidsResponse>) => {
        state.listLoading = false
        state.bidsList = Array.isArray(action.payload?.data) ? action.payload.data : (action.payload?.data as any) ?? null
      })
      .addCase(getBidsAsync.rejected, (state, action) => {
        state.listLoading = false
        state.bidsList = null
        state.error = (action.payload as string) || (action.payload as { message?: string })?.message || 'Failed to fetch bids'
      })

      .addCase(getWinningBidsAsync.pending, (state) => {
        state.winningListLoading = true
        state.error = null
      })
      .addCase(getWinningBidsAsync.fulfilled, (state, action: PayloadAction<GetUserBidsResponse>) => {
        state.winningListLoading = false
        state.winningBidsList = Array.isArray(action.payload?.data) ? action.payload.data : (action.payload?.data as any) ?? null
      })
      .addCase(getWinningBidsAsync.rejected, (state, action) => {
        state.winningListLoading = false
        state.winningBidsList = null
        state.error = (action.payload as string) || (action.payload as { message?: string })?.message || 'Failed to fetch winning bids'
      })
  },
})

export const { clearBidMessage, resetBids } = bidsSlice.actions
export default bidsSlice.reducer

