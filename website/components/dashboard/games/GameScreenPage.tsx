'use client'

import React, { useEffect, useState } from 'react'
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

interface GameOption {
  id: string
  label: string
  icon: React.ReactNode
  path: string
  gameType: string
}

const gameOptions: GameOption[] = [
  {
    id: 'single-digits',
    label: 'Single Digit',
    gameType: 'single_digit',
    icon: <Icon icon="mdi:dice-1" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/single-digits',
  },
  {
    id: 'single-digit-bulk',
    label: 'Single Digit Bulk',
    gameType: 'single_digit',
    icon: <Icon icon="game-icons:rolling-dices" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/single-digit-bulk',
  },
  {
    id: 'jodi-digit',
    label: 'Jodi',
    gameType: 'jodi_digit',
    icon: <Icon icon="mdi:dice-2" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/jodi-digit',
  },
  {
    id: 'jodi-digit-bulk',
    label: 'Jodi Bulk',
    gameType: 'jodi_digit',
    icon: <Icon icon="game-icons:rolling-dices" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/jodi-digit-bulk',
  },
  {
    id: 'single-pana',
    label: 'Single Pana',
    gameType: 'single_pana',
    icon: <Icon icon="mdi:cards-playing-spade" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/single-pana',
  },
  {
    id: 'single-pana-bulk',
    label: 'Single Pana Bulk',
    gameType: 'single_pana',
    icon: <Icon icon="mdi:cards-playing-spade-multiple" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/single-pana-bulk',
  },
  {
    id: 'double-pana',
    label: 'Double Pana',
    gameType: 'double_pana',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/double-pana',
  },
  {
    id: 'double-pana-bulk',
    label: 'Double Pana Bulk',
    gameType: 'double_pana',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/double-pana-bulk',
  },
  {
    id: 'triple-pana',
    label: 'Triple Pana',
    gameType: 'triple_pana',
    icon: <Icon icon="streamline-cyber:cards-2" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/triple-pana',
  },
  {
    id: 'sp-dp-tp',
    label: 'SP DP TP',
    gameType: 'sp_dp_tp',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/sp-dp-tp',
  },
  {
    id: 'sp-motor',
    label: 'SP Motor',
    gameType: 'sp_motor',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/sp-motor',
  },
  {
    id: 'dp-motor',
    label: 'DP Motor',
    gameType: 'dp_motor',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/dp-motor',
  },
  {
    id: 'half-sangam',
    label: 'Half Sangam',
    gameType: 'half_sangam',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/half-sangam',
  },
  {
    id: 'full-sangam',
    label: 'Full Sangam',
    gameType: 'full_sangam',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/full-sangam',
  },
  {
    id: 'jodi-family',
    label: 'Jodi Family',
    gameType: 'group_jodi',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/jodi-family',
  },
  {
    id: 'pana-family',
    label: 'Pana Family',
    gameType: 'group_pana',
    icon: <Icon icon="mdi:heart" color='#4B0082' width={60} height={60} />,
    path: '/game-dashboard/all-game/panna-family',
  },
]

export default function GameScreenPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const marketId = searchParams.get('marketId')
  const marketName = searchParams.get('marketName')

  const handleBack = () => {
    router.back()
  }

  const handleGameOptionClick = (optionId: string) => {
    // Handle game option click - can navigate to specific game page
    const selectedOption = gameOptions.find((option) => option.id === optionId)
    if (selectedOption) {
      const params = new URLSearchParams()
      if (marketName) params.set('marketName', marketName)
      if (marketId) params.set('marketId', marketId)
          if (selectedOption.gameType) params.set('gameType', selectedOption.gameType)

      const pathWithParams =
        params.toString().length > 0
          ? `${selectedOption.path}?${params.toString()}`
          : selectedOption.path

      router.push(pathWithParams)
    } else {
      console.error('Game option not found for id:', optionId)
    }
  }

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: '100vh',
        bgcolor: '#f5f5f5',
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          maxWidth: 425,
          width: "100%",
          minHeight: '100vh',
          bgcolor: '#f5f5f5',
          pt: { xs: 7, sm: 8 }, // Space for fixed GameAppBar
        }}
      >
        {/* Header Bar */}
        <GameAppBar
          title={marketName ?? ""}
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo={true}
          backgroundColor="#6B2C91"
        />

      {/* Main Content Area */}
      <Container maxWidth={false} sx={{ px: 2, py: 3 }}>
        <Grid container spacing={2}>
          {gameOptions.map((option) => (
            <Grid item xs={6} key={option.id}>
              <Card
                onClick={() => handleGameOptionClick(option.id)}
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
                <CardContent
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    py: 3,
                    px: 2,
                  }}
                >
                  {/* Icon Circle */}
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
                    {option.icon}
                  </Box>

                  {/* Label */}
                  <Typography
                    variant="body1"
                    sx={{
                      color: '#6B2C91',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      textAlign: 'center',
                    }}
                  >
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

