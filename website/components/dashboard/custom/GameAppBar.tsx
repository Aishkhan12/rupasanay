'use client'

import React, { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Box,
  AppBar,
  IconButton,
  Typography,
} from '@mui/material'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import moment from 'moment'
import Rupa999Logo from "@/assets/logo/drawerlogo.png";
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { fetchMarketById } from '@/redux/slices/marketsSlice'
import { formatTimeLeft } from '@/utils/timeUtils'
import { useFirebaseBalance } from '@/hooks/useFirebaseBalance'


interface GameAppBarProps {
  title?: string
  onBack?: () => void
  showDate?: boolean
  showTimeLeft?: boolean
  showBalance?: boolean
  balance?: number
  showLogo?: boolean
  logoText?: string
  backgroundColor?: string
  bidType?: 'open' | 'close'
  titleFontSize?: {
    xs?: string
    sm?: string
    md?: string
    lg?: string
  }
  subtitleFontSize?: {
    xs?: string
    sm?: string
    md?: string
    lg?: string
  }
  layout?: 'fixed' | 'sticky'
  frameMaxWidth?: number | string
}

const PRIMARY = '#6B2C91'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const getCurrentDate = () => {
  const today = new Date()
  return `${today.getDate()} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`
}

export default function GameAppBar({
  title: propTitle,
  onBack,
  showDate = false,
  showTimeLeft = false,
  showBalance = false,
  balance: propBalance,
  bidType = 'open',
  layout = 'fixed',
  frameMaxWidth = 425,
}: GameAppBarProps) {
  const router = useRouter()
  const dispatch = useAppDispatch()

  const searchParams = useSearchParams();
  const marketNameFromParams = searchParams.get('marketName')
  const marketId = searchParams.get('marketId')
  
  // Use prop title if provided, otherwise fall back to marketName from params
  const marketName = propTitle || marketNameFromParams

  const { currentMarket } = useAppSelector((state) => state.markets)
  const [timeLeftString, setTimeLeftString] = React.useState('00:00:00')

  // Use reusable Firebase balance hook
  const { balance } = useFirebaseBalance({
    propBalance,
    autoGetUserId: true,
  })

  useEffect(() => {
    if (marketId) {
      dispatch(fetchMarketById(marketId))
    }
  }, [marketId, dispatch])

  useEffect(() => {
    if (currentMarket) {
      console.log('Fetched Market Data:', currentMarket)
      
      // Select time based on bidType
      let timeToUse: string | undefined
      
      if (bidType === 'close') {
        timeToUse = (currentMarket as any)?.closeTime || (currentMarket as any)?.closingTime
      } else {
        // For open bids, use openTime
        timeToUse = (currentMarket as any)?.openTime || (currentMarket as any)?.openingTime
      }
      
      if (timeToUse) {
        // Initial calculation
        setTimeLeftString(formatTimeLeft(timeToUse))
        
        // Update every second
        const interval = setInterval(() => {
          setTimeLeftString(formatTimeLeft(timeToUse))
        }, 1000)
        
        return () => clearInterval(interval)
      }
    }
  }, [currentMarket, bidType])

  const showMetaRow = showDate || showTimeLeft

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      router.back()
    }
  }

  const metaTextSx = {
    color: PRIMARY,
    fontWeight: 600,
    fontSize: 'clamp(0.68rem, 3.1vw, 0.9rem)',
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  } as const

  return (
    <Box
      sx={{
        position: layout === 'sticky' ? 'sticky' : 'fixed',
        top: 0,
        left: layout === 'sticky' ? 'auto' : 0,
        right: layout === 'sticky' ? 'auto' : 0,
        zIndex: 1100,
        maxWidth: layout === 'sticky' ? '100%' : frameMaxWidth,
        mx: 'auto',
        width: '100%',
        bgcolor: '#fff',
      }}
    >
      <AppBar
        position="static"
        sx={{
          bgcolor: '#fff',
          color: PRIMARY,
          boxShadow: 'none',
          borderBottom: '1px solid #efe8f5',
        }}
      >
        <Box
          sx={{
            px: 'clamp(10px, 3.2vw, 14px)',
            pt: 'calc(clamp(8px, 2.4vw, 12px) + env(safe-area-inset-top, 0px))',
            pb: showMetaRow ? 'clamp(8px, 2.4vw, 12px)' : 'clamp(6px, 2vw, 10px)',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(4px, 1.6vw, 8px)',
              minHeight: 'clamp(36px, 10vw, 44px)',
              minWidth: 0,
            }}
          >
            <IconButton
              aria-label="back"
              onClick={handleBack}
              sx={{
                bgcolor: PRIMARY,
                color: '#fff',
                width: 'clamp(22px, 6vw, 24px)',
                height: 'clamp(22px, 6vw, 24px)',
                borderRadius: '50%',
                flexShrink: 0,
                p: 0,
                '&:hover': {
                  bgcolor: '#5a2479',
                },
              }}
            >
              <Icon icon="mdi:arrow-left" width={18} height={18} />
            </IconButton>

            <Typography
              sx={{
                flex: '1 1 auto',
                minWidth: 0,
                color: PRIMARY,
                fontWeight: 700,
                fontSize: 'clamp(0.92rem, 4.4vw, 1.15rem)',
                lineHeight: 1.15,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {marketName}
            </Typography>

            {showBalance && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'clamp(2px, 1vw, 6px)',
                  flex: '0 1 auto',
                  minWidth: 0,
                }}
              >
                <Icon icon="mdi:wallet" width={18} height={18} color={PRIMARY} />
                <Typography
                  sx={{
                    color: PRIMARY,
                    fontWeight: 700,
                    fontSize: 'clamp(0.68rem, 3.2vw, 0.95rem)',
                    lineHeight: 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  ₹{Number(balance || 0).toFixed(2)}
                </Typography>
              </Box>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <Image
                src={Rupa999Logo}
                alt="Rupa999"
                width={46}
                height={46}
                style={{
                  objectFit: 'contain',
                  width: 'clamp(34px, 10vw, 46px)',
                  height: 'clamp(34px, 10vw, 46px)',
                }}
              />
            </Box>
          </Box>

          {showMetaRow && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                mt: '2px',
              }}
            >
              {showDate ? (
                <Typography sx={metaTextSx}>{getCurrentDate()}</Typography>
              ) : (
                <Box />
              )}
              {showTimeLeft && (
                <Typography sx={metaTextSx}>Time left: {timeLeftString}</Typography>
              )}
            </Box>
          )}
        </Box>
      </AppBar>
    </Box>
  )
}

