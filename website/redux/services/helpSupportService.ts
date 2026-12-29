/**
 * Help & Support Service
 */

import { api } from './api'

export interface HelpSupportItem {
  _id?: string
  supportNumber?: string
  supportTime?: string
  whatsappNumber?: string
  whatsappEnable?: string
  telegramLink?: string
  telegramEnable?: string
  maintainanceModeEnable?: string
  phoneNumber?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface HelpSupportResponse {
  data?: HelpSupportItem
  message?: string
  [key: string]: any
}

export const helpSupportService = {
  getHelpSupport: async (): Promise<HelpSupportResponse> => {
    const response = await api.get<HelpSupportItem>('/help-support')

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch help & support content')
    }

    return {
      data: response.data,
      message: response.message,
      ...response,
    }
  },
}


