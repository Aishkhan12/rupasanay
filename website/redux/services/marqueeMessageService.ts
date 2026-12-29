/**
 * Marquee Message Service
 */

import { api } from './api'

export interface MarqueeMessageItem {
  _id?: string
  message?: string
  fontColor?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface MarqueeMessageResponse {
  data?: MarqueeMessageItem
  message?: string
  [key: string]: any
}

export const marqueeMessageService = {
  getMarqueeMessage: async (): Promise<MarqueeMessageResponse> => {
    const response = await api.get<MarqueeMessageItem>('/marquee-message')

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch marquee message')
    }

    return {
      data: response.data,
      message: response.message,
      ...response,
    }
  },
}
