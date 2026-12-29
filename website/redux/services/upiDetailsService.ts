import { api, ApiResponse } from './api'

export type PaymentMethod = 'gpay' | 'phonepe' | 'paytm'

export interface UpiDetails {
  _id?: string
  userId?: string
  upiName?: string
  upiId?: string
  paymentMethod?: PaymentMethod | string | null
  createdAt?: string
  updatedAt?: string
}

export interface SaveUpiDetailsPayload {
  upiName: string
  upiId: string
  paymentMethod: PaymentMethod
}

export type UpiDetailsResponse = ApiResponse<UpiDetails | null>

export const upiDetailsService = {
  getUpiDetails: async (): Promise<UpiDetailsResponse> => {
    return api.get<UpiDetails | null>('/users/upi-details')
  },

  saveUpiDetails: async (
    payload: SaveUpiDetailsPayload
  ): Promise<UpiDetailsResponse> => {
    return api.post<UpiDetails>('/users/upi-details', payload)
  },
}
