/**
 * Markets Service
 */

import { api, ApiResponse } from './api'

export interface Market {
  _id?: string
  id?: string | number
  name?: string
  openTime?: string
  closeTime?: string
  activeDays?: string[]
  disableGame?: string
  hideOpen?: string
  latestMarketResult?: {
    numbers?: string
    result?: string
    [key: string]: any
  } | null
  status?: string
  [key: string]: any
}

export interface MarketsResponse {
  data?: Market[] | any
  total?: number
  page?: number
  limit?: number
  message?: string
  [key: string]: any
}

export interface MarketsRequest {
  page?: number
  limit?: number
}

export const marketsService = {
  getMarkets: async (params?: MarketsRequest): Promise<MarketsResponse> => {
    const { page = 1, limit = 100 } = params || {}
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })
    
    const response = await api.get<MarketsResponse>(`/markets/mobile?${queryParams.toString()}`)
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch markets')
    }

    return {
      ...(response || {}),
      message: response.message,
    }
  },

  // get markets list with time
  getMarketsList: async (): Promise<MarketsResponse> => {
    const response = await api.get<MarketsResponse>('/markets/list')

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch markets list')
    }

    return {
      ...(response || {}),
      message: response.message,
    }
  },

  // get single market by ID
  getMarketById: async (marketId: string): Promise<ApiResponse<Market>> => {
    const response = await api.get<ApiResponse<Market>>(`/markets/${marketId}`)

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch market')
    }

    return response
  },
}

