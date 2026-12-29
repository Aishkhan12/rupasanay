/**
 * Game Type Rates Service
 */

import { api } from './api'

export interface GameTypeRate {
  gameType: string
  mainMarket?: string
  starline?: string
  multiplyBy?: number
  id?: string | number
  [key: string]: any
}

export const gameTypeRatesService = {
  getGameTypeRates: async (): Promise<GameTypeRate[]> => {
    const response = await api.get<any>('/game-type-rates/mobile')
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch game type rates')
    }
    const data = response.data
    if (Array.isArray(data)) return data
    if (data && Array.isArray(data.data)) return data.data
    return []
  },
}

