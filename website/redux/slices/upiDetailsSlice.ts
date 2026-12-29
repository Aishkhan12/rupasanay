import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import {
  upiDetailsService,
  UpiDetails,
  UpiDetailsResponse,
  SaveUpiDetailsPayload,
} from '../services/upiDetailsService'

interface UpiDetailsState {
  details: UpiDetails | null
  loading: boolean
  saving: boolean
  message: string | null
}

const initialState: UpiDetailsState = {
  details: null,
  loading: false,
  saving: false,
  message: null,
}

export const getUpiDetailsData = createApiAsyncThunk<UpiDetailsResponse, void>(
  'upiDetails/get',
  upiDetailsService.getUpiDetails,
  'Failed to fetch UPI details'
)

export const saveUpiDetailsData = createApiAsyncThunk<
  UpiDetailsResponse,
  SaveUpiDetailsPayload
>(
  'upiDetails/save',
  upiDetailsService.saveUpiDetails,
  'Failed to save UPI details'
)

const upiDetailsSlice = createSlice({
  name: 'upiDetails',
  initialState,
  reducers: {
    clearUpiDetailsMessage: (state) => {
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUpiDetailsData.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(
        getUpiDetailsData.fulfilled,
        (state, action: PayloadAction<UpiDetailsResponse>) => {
          state.loading = false
          state.details = action.payload.data || null
          state.message = action.payload.message || null
        }
      )
      .addCase(getUpiDetailsData.rejected, (state, action) => {
        state.loading = false
        state.details = null
        state.message =
          (action.payload as { message?: string })?.message ||
          'Failed to fetch UPI details'
      })
      .addCase(saveUpiDetailsData.pending, (state) => {
        state.saving = true
        state.message = null
      })
      .addCase(
        saveUpiDetailsData.fulfilled,
        (state, action: PayloadAction<UpiDetailsResponse>) => {
          state.saving = false
          state.details = action.payload.data || state.details
          state.message = action.payload.message || null
        }
      )
      .addCase(saveUpiDetailsData.rejected, (state, action) => {
        state.saving = false
        state.message =
          (action.payload as { message?: string })?.message ||
          'Failed to save UPI details'
      })
  },
})

export const { clearUpiDetailsMessage } = upiDetailsSlice.actions
export default upiDetailsSlice.reducer
