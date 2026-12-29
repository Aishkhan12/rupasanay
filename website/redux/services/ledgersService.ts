/**
 * Ledgers Service
 */

import { api, ApiResponse } from './api'

export interface LedgerEntry {
  _id?: string
  id?: string
  date?: string
  particulars?: string
  debit?: number
  credit?: number
  balance?: number
  remarks?: string | null
  marketName?: string | null
  gameName?: string | null
  bidId?: string | null
  user?: {
    _id?: string
    name?: string
    number?: string
  } | null
  admin?: {
    _id?: string
    name?: string
  } | null
  [key: string]: any
}

export interface LedgerQuery {
  userId: string
  page?: number
  limit?: number
  particulars?: string
}

export const ledgersService = {
  getUserLedgers: async ({ userId, page = 1, limit = 100, particulars }: LedgerQuery): Promise<LedgerEntry[]> => {
    if (!userId) throw new Error('User ID is required to fetch ledgers')

    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    })
    if (particulars) {
      query.set('particulars', particulars)
    }

    const response = await api.get<ApiResponse<LedgerEntry[]>>(`/users/${userId}/ledgers?${query.toString()}`)

    if (!response?.success || !Array.isArray(response.data)) {
      throw new Error(response?.message || 'Failed to fetch ledgers')
    }

    return response.data
  },
}
