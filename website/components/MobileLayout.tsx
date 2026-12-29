'use client'

import { Box } from '@mui/material'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'

interface MobileLayoutProps {
  children: ReactNode
}

// Routes that should NOT use mobile layout (landing page and any other exceptions)
const excludedRoutes = ['/', '/privacy-policy', '/terms', '/age-verification']

export default function MobileLayout({ children }: MobileLayoutProps) {
  const pathname = usePathname()
  const isExcludedRoute = excludedRoutes.includes(pathname || '')

  // If it's an excluded route (like landing page), render children without mobile layout
  if (isExcludedRoute) {
    return <>{children}</>
  }

  // Apply mobile layout for all other routes
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        bgcolor: '#f5f5f5',
        overflowX: 'hidden', // Prevent horizontal overflow
      }}
    >
      <Box
        data-mobile-layout="true"
        sx={{
          maxWidth: '425px',
          width: '100%',
          minHeight: '100vh',
          position: 'relative',
          overflowX: 'hidden', // Prevent horizontal overflow
          overflowY: 'auto', // Allow vertical scrolling
          // Ensure drawer container works properly
          '& .MuiModal-root': {
            position: 'absolute',
            zIndex: 1300,
          },
          '& .MuiDrawer-root': {
            position: 'absolute',
            zIndex: 1300,
          },
          // Ensure no content overflows
          '& *': {
            boxSizing: 'border-box',
          },
          // Prevent any child from causing overflow
          '& img, & video, & iframe, & svg': {
            maxWidth: '100%',
            height: 'auto',
          },
          // Ensure tables don't overflow
          '& table': {
            width: '100%',
            tableLayout: 'fixed',
          },
          // Ensure containers respect max width
          '& .MuiContainer-root': {
            maxWidth: '100% !important',
            paddingLeft: '16px',
            paddingRight: '16px',
          },
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
