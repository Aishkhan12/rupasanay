/**
 * Help & Support Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { helpSupportService, HelpSupportResponse, HelpSupportItem } from '../services/helpSupportService'

interface HelpSupportState {
  helpSupportList: HelpSupportItem
  loading: boolean
  message: string | null
}

const initialState: HelpSupportState = {
  helpSupportList: {},
  loading: false,
  message: null,
}

// Async Thunk
export const fetchHelpSupportList = createApiAsyncThunk<HelpSupportResponse, void>(
  'helpSupport/fetchHelpSupportList',
  helpSupportService.getHelpSupport,
  'Failed to fetch help & support content'
)

// Slice
const helpSupportSlice = createSlice({
  name: 'helpSupport',
  initialState,
  reducers: {
    clearMessage: (state) => {
      state.message = null
    },
    resetHelpSupport: (state) => {
      state.helpSupportList = {}
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHelpSupportList.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(fetchHelpSupportList.fulfilled, (state, action: PayloadAction<HelpSupportResponse>) => {
        state.loading = false
        state.helpSupportList = (action.payload.data as HelpSupportItem) || {}
        state.message = action.payload.message || null
      })
      .addCase(fetchHelpSupportList.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch help & support content'
      })
  },
})

export const { clearMessage, resetHelpSupport } = helpSupportSlice.actions
export default helpSupportSlice.reducer


