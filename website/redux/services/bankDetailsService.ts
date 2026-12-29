/**
 * Bank Details Service
 * Fetches the authenticated user's bank details
 */

import { api } from './api'
import type { ApiResponse } from './api'

export interface BankDetail {
  _id?: string
  bankName?: string
  accountHolderName?: string
  accountNumber?: string
  confirmAccountNumber?: string
  ifsc?: string
  userId?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface BankDetailsResponse extends ApiResponse<BankDetail[] | BankDetail | undefined> {}

export const bankDetailsService = {
  getBankDetails: async (): Promise<BankDetailsResponse> => {
    const response = await api.get<BankDetail[] | BankDetail>('/users/bank-details')

    const rawData = response.data
    const normalizedData = Array.isArray(rawData)
      ? rawData
      : rawData
      ? [rawData]
      : []

    return {
      ...response,
      data: normalizedData,
    }
  },
}

