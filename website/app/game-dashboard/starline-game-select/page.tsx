'use client'

import React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
} from '@mui/material'
import { Icon } from '@iconify/react'
import GameAppBar from '@/components/dashboard/custom/GameAppBar'
import { useGuardPlayableMarket } from '@/hooks/useGuardPlayableMarket'

const STARLINE_GAME_OPTIONS = [
  { id: 'single-digits', label: 'Single Digit', gameType: 'single_digit', path: '/game-dashboard/all-game/single-digits', icon: 'mdi:dice-1' },
  { id: 'single-pana', label: 'Single Pana', gameType: 'single_pana', path: '/game-dashboard/all-game/single-pana', icon: 'mdi:cards-playing-spade' },
  { id: 'double-pana', label: 'Double Pana', gameType: 'double_pana', path: '/game-dashboard/all-game/double-pana', icon: 'mdi:heart' },
  { id: 'triple-pana', label: 'Triple Pana', gameType: 'triple_pana', path: '/game-dashboard/all-game/triple-pana', icon: 'streamline-cyber:cards-2' },
]

export default function StarlineGameSelectPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const marketId = searchParams.get('marketId') || ''
  const marketName = searchParams.get('marketName') || ''
  useGuardPlayableMarket()

  const handleBack = () => router.back()

  const handleGameClick = (path: string, gameType: string) => {
    const params = new URLSearchParams()
    params.set('isStarline', '1')
    if (marketId) params.set('marketId', marketId)
    if (marketName) params.set('marketName', marketName)
    params.set('gameType', gameType)
    router.push(`${path}?${params.toString()}`)
  }

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: '#f5f5f5', display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ maxWidth: 425, width: '100%', minHeight: '100vh', bgcolor: '#f5f5f5', pt: { xs: 7, sm: 8 } }}>
        <GameAppBar
          title={decodeURIComponent(marketName || 'STARLINE')}
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo={true}
          backgroundColor="#6B2C91"
        />
        <Container maxWidth={false} sx={{ px: 2, py: 3 }}>
          <Grid container spacing={2}>
            {STARLINE_GAME_OPTIONS.map((option) => (
              <Grid item xs={6} key={option.id}>
                <Card
                  onClick={() => handleGameClick(option.path, option.gameType)}
                  sx={{
                    borderRadius: 3,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    bgcolor: '#fff',
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    },
                  }}
                >
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3, px: 2 }}>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        bgcolor: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      }}
                    >
                      <Icon icon={option.icon} color="#4B0082" width={60} height={60} />
                    </Box>
                    <Typography variant="body1" sx={{ color: '#6B2C91', fontWeight: 600, fontSize: '0.9rem', textAlign: 'center' }}>
                      {option.label}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  )
}
