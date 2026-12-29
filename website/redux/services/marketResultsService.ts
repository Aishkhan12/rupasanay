/**
 * Market Results Service
 */

import { api } from './api'

export interface MarketResultsRequest {
  marketsId: string
  gameType: string
}

export interface MarketResult {
  _id?: string
  market?: string
  session?: string
  resultDate?: string
  result?: string
  openPana?: string | number | null
  openDigit?: string | number | null
  closePana?: string | number | null
  closeDigit?: string | number | null
  percentage?: number
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface MarketResultsResponse {
  data?: MarketResult[]
  message?: string
  [key: string]: any
}

export const marketResultsService = {
  getMarketResultsByMarketAndGameType: async (
    params: MarketResultsRequest
  ): Promise<MarketResultsResponse> => {
    const { marketsId, gameType } = params
    const query = new URLSearchParams({
      marketsId,
      gameType,
    })

    const response = await api.get<MarketResult[]>(
      `/market-results/byMarketAndGameType?${query.toString()}`
    )

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch market results')
    }

    return {
      data: response.data,
      message: response.message,
      ...response,
    }
  },
}


