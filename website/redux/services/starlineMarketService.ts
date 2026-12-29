/**
 * Starline Markets Service
 * GET starline-markets/mobile (same as app)
 */

import { api, ApiResponse } from './api'

export interface StarlineMarket {
  _id?: string
  name?: string
  openTime?: string
  closeTime?: string
  disableGame?: string
  latestMarketResult?: { numbers?: string; result?: string; [key: string]: any } | null
  [key: string]: any
}

export interface StarlineMarketsResponse {
  data?: StarlineMarket[]
  total?: number
  page?: number
  limit?: number
  message?: string
  [key: string]: any
}

export interface StarlineMarketsRequest {
  page?: number
  limit?: number
}

export const starlineMarketService = {
  getAllStarlineMarkets: async (
    params?: StarlineMarketsRequest
  ): Promise<StarlineMarketsResponse> => {
    const { page = 1, limit = 1000 } = params || {}
    const queryParams = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    })
    const response = await api.get<StarlineMarketsResponse>(
      `/starline-markets/mobile?${queryParams.toString()}`
    )
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch starline markets')
    }
    return {
      ...(response || {}),
      data: (response as any).data ?? [],
      message: response.message,
    }
  },
}
