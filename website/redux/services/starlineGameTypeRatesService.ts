/**
 * Starline Game Type Rates Service
 * GET starline-game-type-rates/mobile (same as app)
 */

import { api } from './api'

export interface StarlineGameTypeRate {
  name?: string
  gameType?: string
  multiplyBy?: number
  type?: string
  id?: string | number
  [key: string]: any
}

export const starlineGameTypeRatesService = {
  getStarlineGameTypeRates: async (): Promise<StarlineGameTypeRate[]> => {
    const response = await api.get<any>('/starline-game-type-rates/mobile')
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch starline game type rates')
    }
    const data = response.data
    if (Array.isArray(data)) return data
    if (data && Array.isArray(data.data)) return data.data
    return []
  },
}
