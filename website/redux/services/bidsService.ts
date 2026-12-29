import { createAsyncThunk } from '@reduxjs/toolkit'
import { api } from './api'

export interface BidTableEntry {
  digit: string
  bid: number
  gameType?: string
  [key: string]: any
}

export interface CreateBidRequest {
  marketId: string
  gameType: string
  type: string
  bidTable: BidTableEntry[]
  totalBid: number
  totalPoints: number
  [key: string]: any
}

export interface CreateBidResponse {
  data?: any
  message?: string
  [key: string]: any
}

export interface GetUserBidsParams {
  userId: string
  page?: number
  limit?: number
}

export interface GetUserBidsResponse {
  data?: any
  message?: string
  [key: string]: any
}

export const createBidAsync = createAsyncThunk<CreateBidResponse, CreateBidRequest>(
  'bids/create',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post<CreateBidResponse>('/bids', payload)
      if (!response.success) {
        return rejectWithValue(response.message || 'Failed to place bid')
      }
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to place bid')
    }
  }
)

/** Submit bid for Starline markets (POST /bids/starline) - same payload shape as createBid */
export const createStarlineBidAsync = createAsyncThunk<CreateBidResponse, CreateBidRequest>(
  'bids/createStarline',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post<CreateBidResponse>('/bids/starline', payload)
      if (!response.success) {
        return rejectWithValue(response.message || 'Failed to place starline bid')
      }
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to place starline bid')
    }
  }
)

export interface GetBidsParams {
  page?: number
  limit?: number
  marketType?: string
  marketId?: string
  gameType?: string
  status?: string
}

export interface GetWinningBidsParams {
  page?: number
  limit?: number
  marketType?: string
  marketId?: string
  gameType?: string
}

/** Get all bids (optional marketType: 'main' | 'starline') */
export const getBidsAsync = createAsyncThunk<GetUserBidsResponse, GetBidsParams>(
  'bids/getBids',
  async ({ page = 1, limit = 50, marketType = '', marketId = '', gameType = '', status = '' }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      })
      if (marketType) params.set('marketType', marketType)
      if (marketId) params.set('marketId', marketId)
      if (gameType) params.set('gameType', gameType)
      if (status) params.set('status', status)
      const response = await api.get<GetUserBidsResponse>(`/bids?${params.toString()}`)
      if (!response.success) {
        return rejectWithValue(response.message || 'Failed to fetch bids')
      }
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch bids')
    }
  }
)

/** Get winning bids (optional marketType: 'main' | 'starline') */
export const getWinningBidsAsync = createAsyncThunk<GetUserBidsResponse, GetWinningBidsParams>(
  'bids/getWinningBids',
  async ({ page = 1, limit = 50, marketType = '', marketId = '', gameType = '' }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      })
      if (marketType) params.set('marketType', marketType)
      if (marketId) params.set('marketId', marketId)
      if (gameType) params.set('gameType', gameType)
      const response = await api.get<GetUserBidsResponse>(`/bids/winning?${params.toString()}`)
      if (!response.success) {
        return rejectWithValue(response.message || 'Failed to fetch winning bids')
      }
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch winning bids')
    }
  }
)

export const getUserBidsAsync = createAsyncThunk<GetUserBidsResponse, GetUserBidsParams>(
  'bids/getUserBids',
  async ({ userId, page = 1, limit = 100 }, { rejectWithValue }) => {
    try {
      if (!userId) {
        return rejectWithValue('User ID is required to fetch bids')
      }

      const query = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      })

      const response = await api.get<GetUserBidsResponse>(`/users/${userId}/bids?${query.toString()}`)

      if (!response.success) {
        return rejectWithValue(response.message || 'Failed to fetch bids')
      }

      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch bids')
    }
  }
)