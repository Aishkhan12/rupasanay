/**
 * FAQs Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { faqsService, FaqsResponse, Faq } from '../services/faqsService'

interface FaqsState {
  faqList: Faq[]
  loading: boolean
  message: string | null
}

const initialState: FaqsState = {
  faqList: [],
  loading: false,
  message: null,
}

// Async Thunk
export const fetchFaqList = createApiAsyncThunk<FaqsResponse, void>(
  'faqs/fetchFaqList',
  faqsService.getFaqs,
  'Failed to fetch FAQs'
)

// Slice
const faqsSlice = createSlice({
  name: 'faqs',
  initialState,
  reducers: {
    clearMessage: (state) => {
      state.message = null
    },
    resetFaqs: (state) => {
      state.faqList = []
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFaqList.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(fetchFaqList.fulfilled, (state, action: PayloadAction<FaqsResponse>) => {
        state.loading = false
        state.faqList = (action.payload.data as Faq[]) || []
        state.message = action.payload.message || null
      })
      .addCase(fetchFaqList.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch FAQs'
      })
  },
})

export const { clearMessage, resetFaqs } = faqsSlice.actions
export default faqsSlice.reducer


