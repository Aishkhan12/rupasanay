/**
 * WhatsApp Group Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import {
  whatsappGroupService,
  WhatsappGroupResponse,
  WhatsappGroupSettings,
} from '../services/whatsappGroupService'

interface WhatsappGroupState {
  whatsappGroup: WhatsappGroupSettings
  loading: boolean
  message: string | null
}

const initialState: WhatsappGroupState = {
  whatsappGroup: {
    groupLink: '',
    groupEnable: 'Enable',
  },
  loading: false,
  message: null,
}

// Async Thunk
export const fetchWhatsappGroup = createApiAsyncThunk<WhatsappGroupResponse, void>(
  'whatsappGroup/fetchWhatsappGroup',
  whatsappGroupService.getWhatsappGroup,
  'Failed to fetch WhatsApp group settings'
)

// Slice
const whatsappGroupSlice = createSlice({
  name: 'whatsappGroup',
  initialState,
  reducers: {
    clearMessage: (state) => {
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWhatsappGroup.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(fetchWhatsappGroup.fulfilled, (state, action: PayloadAction<WhatsappGroupResponse>) => {
        state.loading = false
        state.whatsappGroup = action.payload.data || {}
        state.message = action.payload.message || null
      })
      .addCase(fetchWhatsappGroup.rejected, (state, action) => {
        state.loading = false
        state.message =
          (action.payload as { message?: string })?.message ||
          'Failed to fetch WhatsApp group settings'
      })
  },
})

export const { clearMessage } = whatsappGroupSlice.actions
export default whatsappGroupSlice.reducer
