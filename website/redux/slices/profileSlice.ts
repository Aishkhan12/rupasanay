/**
 * Profile Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { createApiAsyncThunk } from '../utils/createAsyncThunk'
import { profileService, ProfileResponse, UserProfile, UpdateProfilePayload } from '../services/profileService'

interface ProfileState {
  profile: UserProfile | null
  loading: boolean
  message: string | null
}

const initialState: ProfileState = {
  profile: null,
  loading: false,
  message: null,
}

// Async Thunk
export const getUserProfileData = createApiAsyncThunk<ProfileResponse, void>(
  'profile/getProfile',
  profileService.getProfile,
  'Failed to fetch profile'
)

export const updateUserProfileData = createApiAsyncThunk<ProfileResponse, UpdateProfilePayload>(
  'profile/updateProfile',
  profileService.updateProfile,
  'Failed to update profile'
)

// Slice
const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearMessage: (state) => {
      state.message = null
    },
    resetProfile: (state) => {
      state.profile = null
      state.message = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Profile
      .addCase(getUserProfileData.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(getUserProfileData.fulfilled, (state, action: PayloadAction<ProfileResponse>) => {
        state.loading = false
        state.profile = (action.payload.data as UserProfile) || null
        state.message = action.payload.message || null
      })
      .addCase(getUserProfileData.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to fetch profile'
      })

      // Update Profile
      .addCase(updateUserProfileData.pending, (state) => {
        state.loading = true
        state.message = null
      })
      .addCase(updateUserProfileData.fulfilled, (state, action: PayloadAction<ProfileResponse>) => {
        state.loading = false
        state.profile = (action.payload.data as UserProfile) || state.profile
        state.message = action.payload.message || 'Profile updated successfully'
      })
      .addCase(updateUserProfileData.rejected, (state, action) => {
        state.loading = false
        state.message = (action.payload as { message?: string })?.message || 'Failed to update profile'
      })
  },
})

export const { clearMessage, resetProfile } = profileSlice.actions
export default profileSlice.reducer



