/**
 * Bank Details Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { bankDetailsService, BankDetailsResponse, BankDetail } from '../services/bankDetailsService'

interface BankDetailsState {
  bankDetails: BankDetail[]
  loading: boolean
  message: string | null
}

const initialState: BankDetailsState = {
  bankDetails: [],
  loading: false,
  message: null,
}

export const getBankDetailsData = createApiAsyncThunk<BankDetailsResponse, void>(
  'bankDetails/getBankDetails',
  bankDetailsService.getBankDetails,
  'Failed to fetch bank details'
)

const bankDetailsSlice = createSlice({
  name: 'bankDetails',
  initialState,
  reducers: {
    clearBankDetailsMessage: (state) => {
      state.message = null
    },
    resetBankDetails: (state) => {
      state.bankDetails = []
      state.message = null
      state.loading = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBankDetailsData.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(
        getBankDetailsData.fulfilled,
        (state, action: PayloadAction<BankDetailsResponse>) => {
          state.loading = false
          const data = action.payload.data
          state.bankDetails = Array.isArray(data) ? data : data ? [data] : []
          state.message = action.payload.message || null
        }
      )
      .addCase(getBankDetailsData.rejected, (state, action) => {
        state.loading = false
        state.message =
          (action.payload as { message?: string })?.message || 'Failed to fetch bank details'
      })
  },
})

export const { clearBankDetailsMessage, resetBankDetails } = bankDetailsSlice.actions
export default bankDetailsSlice.reducer

