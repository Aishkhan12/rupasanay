/**
 * FAQs Service
 */

import { api } from './api'

export interface Faq {
  _id?: string
  question?: string
  answer?: string
  order?: number
  status?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface FaqsResponse {
  data?: Faq[]
  message?: string
  [key: string]: any
}

export const faqsService = {
  getFaqs: async (): Promise<FaqsResponse> => {
    const response = await api.get<Faq[]>('/faqs/mobile')

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch FAQs')
    }

    return {
      data: response.data,
      message: response.message,
      ...response,
    }
  },
}


