/**
 * WhatsApp Group Service
 */

import { api } from './api'

export interface WhatsappGroupSettings {
  _id?: string
  groupLink?: string
  groupEnable?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface WhatsappGroupResponse {
  data?: WhatsappGroupSettings
  message?: string
  [key: string]: any
}

export const whatsappGroupService = {
  getWhatsappGroup: async (): Promise<WhatsappGroupResponse> => {
    const response = await api.get<WhatsappGroupSettings>('/whatsapp-group')

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch WhatsApp group settings')
    }

    return {
      data: response.data,
      message: response.message,
      ...response,
    }
  },
}
