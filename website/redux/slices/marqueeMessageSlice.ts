/**
 * Marquee Message Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { marqueeMessageService, MarqueeMessageResponse, MarqueeMessageItem } from '../services/marqueeMessageService'

interface MarqueeMessageState {
  marqueeMessage: MarqueeMessageItem | null
  loading: boolean
  message: string | null
}

const initialState: MarqueeMessageState = {
  marqueeMessage: null,
  loading: false,
  message: null,
}

// Async Thunk
export const fetchMarqueeMessage = createApiAsyncThunk<MarqueeMessageResponse, void>(
  'marqueeMessage/fetchMarqueeMessage',
  marqueeMessageService.getMarqueeMessage,
  'Failed to fetch marquee message'
)

// Slice
const marqueeMessageSlice = createSlice({
  name: 'marqueeMessage',
  initialState,
  reducers: {
    clearMessage: (state) => {
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMarqueeMessage.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(fetchMarqueeMessage.fulfilled, (state, action: PayloadAction<MarqueeMessageResponse>) => {
        state.loading = false
        state.marqueeMessage = action.payload.data || null
        state.message = null
      })
      .addCase(fetchMarqueeMessage.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch marquee message'
      })
  },
})

export const { clearMessage } = marqueeMessageSlice.actions
export default marqueeMessageSlice.reducer
