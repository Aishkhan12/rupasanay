/**
 * Profile Service
 * Fetches the authenticated user's profile
 */

import { api } from './api'
import type { ApiResponse } from './api'

export interface UserProfile {
  _id?: string
  number?: string
  name?: string
  email?: string
  whatsappNumber?: string
  balance?: number
  role?: string
  status?: string
  isVerified?: boolean
  isDeleted?: boolean
  walletAmount?: number
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface ProfileResponse {
  data?: UserProfile
  message?: string
  [key: string]: any
}

export interface UpdateProfilePayload {
  name?: string
  whatsappNumber?: string
}

export const profileService = {
  getProfile: async (): Promise<ProfileResponse> => {
    type ProfileApiResponse = ApiResponse<UserProfile> & { user?: UserProfile }
    const response = (await api.get<UserProfile>('/users/profile')) as ProfileApiResponse

    // API may return data in `user` or `data`; support both
    const profileData = response.data || response.user
    const message = response.message

    if (!profileData) {
      throw new Error(message || 'Failed to fetch profile')
    }

    return {
      data: profileData,
      message,
      ...response,
    }
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<ProfileResponse> => {
    type ProfileApiResponse = ApiResponse<UserProfile> & { user?: UserProfile }
    const response = (await api.put<UserProfile>('/users/profile', payload)) as ProfileApiResponse

    const profileData = response.data || response.user
    const message = response.message

    if (!response.success || !profileData) {
      throw new Error(message || 'Failed to update profile')
    }

    return {
      data: profileData,
      message,
      ...response,
    }
  },
}



