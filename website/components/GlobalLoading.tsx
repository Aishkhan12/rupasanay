'use client'

import { Box, CircularProgress } from '@mui/material'
import { useAppSelector } from '@/redux/hooks'
import type { RootState } from '@/redux/store'

export default function GlobalLoading() {
  // Check loading states from Redux (exclude auth loading since that's handled by button)
  // Only show global loading for API calls that affect the entire page
  const ratesLoading = useAppSelector((state: RootState) => state.gameTypeRates.loading)

  // Show loading screen only for non-auth API calls
  // Auth loading is handled by the LoadingButton component
  const isLoading = ratesLoading

  if (!isLoading) {
    return null
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        bgcolor: 'rgba(255, 255, 255, 0.9)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
        backdropFilter: 'blur(4px)',
      }}
    >
      <CircularProgress size={60} thickness={4} />
    </Box>
  )
}

