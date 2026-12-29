'use client'

import { useState, useEffect, useRef, ChangeEvent, FormEvent } from 'react'
import {
  Box,
  Container,
  Button,
  Typography,
  TextField,
  IconButton,
  Link,
} from '@mui/material'
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material'

interface OTPVerificationProps {
  mobileNumber?: string
  onVerify: (otp: string) => Promise<void> | void
  onResend?: () => Promise<void> | void
  onBack?: () => void
  backgroundColor?: string
  primaryColor?: string
  secondaryColor?: string
  brandName?: string
}

export default function OTPVerification({
  mobileNumber = '',
  onVerify,
  onResend,
  onBack,
  backgroundColor = '#6B2C91',
  primaryColor = '#6B2C91',
  secondaryColor = '#FFD700',
  brandName = 'Rupa999',
}: OTPVerificationProps) {
  // Mirror app flow: 6-digit OTP, 20s timer, controlled resend
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [timer, setTimer] = useState(20) // 20 seconds
  const [isResending, setIsResending] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Timer countdown
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [timer])

  // Auto-focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  const handleChange = (index: number) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value

    // Only allow numbers
    if (value && !/^\d+$/.test(value)) {
      return
    }

    // Update OTP array
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1) // Only take the last character
    setOtp(newOtp)

    // Auto-focus next input
    if (value && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus()
    }

    // Auto-submit when all fields are filled
    if (newOtp.every((digit) => digit !== '') && index === otp.length - 1) {
      handleSubmit(newOtp.join(''))
    }
  }

  const handleKeyDown = (index: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').slice(0, otp.length)
    
    if (/^\d+$/.test(pastedData)) {
      const newOtp = pastedData
        .split('')
        .concat(Array(Math.max(otp.length - pastedData.length, 0)).fill(''))
        .slice(0, otp.length)
      setOtp(newOtp)
      
      // Focus the next empty input or the last one
      const nextIndex = Math.min(pastedData.length, otp.length - 1)
      inputRefs.current[nextIndex]?.focus()
    }
  }

  const handleSubmit = async (otpValue?: string) => {
    const otpString = otpValue || otp.join('')
    
    if (otpString.length !== otp.length) {
      return
    }

    setIsVerifying(true)
    try {
      await onVerify(otpString)
    } catch (error) {
      console.error('OTP verification failed:', error)
      // Clear OTP on error
      setOtp(Array(otp.length).fill(''))
      inputRefs.current[0]?.focus()
    } finally {
      setIsVerifying(false)
    }
  }

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault()
    await handleSubmit()
  }

  const handleResend = async () => {
    if (timer > 0 || isResending) {
      return
    }

    setIsResending(true)
    try {
      if (onResend) {
        await onResend()
      }
      setTimer(20) // Reset timer
      setOtp(Array(otp.length).fill('')) // Clear OTP
      inputRefs.current[0]?.focus() // Focus first input
    } catch (error) {
      console.error('Resend failed:', error)
    } finally {
      setIsResending(false)
    }
  }

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: backgroundColor,
        p: 2,
      }}
    >
      <Container
        maxWidth={false}
        sx={{
          maxWidth: '425px',
          width: '100%',
          bgcolor: 'white',
          borderRadius: 2,
          p: 3,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* Decorative circles */}
        <Box
          sx={{
            position: 'absolute',
            top: -30,
            right: -30,
            width: 100,
            height: 100,
            borderRadius: '50%',
            bgcolor: 'rgba(173, 216, 230, 0.3)',
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -20,
            left: -20,
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'rgba(173, 216, 230, 0.2)',
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -15,
            right: -15,
            width: 60,
            height: 60,
            borderRadius: '50%',
            bgcolor: 'rgba(173, 216, 230, 0.25)',
            zIndex: 0,
          }}
        />

        {/* Back Button */}
        {onBack && (
          <IconButton
            onClick={onBack}
            sx={{
              position: 'absolute',
              top: 16,
              left: 16,
              bgcolor: primaryColor,
              color: 'white',
              borderRadius: 1.5,
              width: 40,
              height: 40,
              zIndex: 2,
              '&:hover': {
                bgcolor: primaryColor,
                opacity: 0.9,
              },
            }}
          >
            <ArrowBackIcon />
          </IconButton>
        )}

        {/* OTP Circle Graphic */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mb: 3,
            position: 'relative',
            zIndex: 1,
            mt: onBack ? 4 : 0,
          }}
        >
          <Box
            sx={{
              position: 'relative',
              mb: 2,
            }}
          >
            {/* Outer circle */}
            <Box
              sx={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                bgcolor: 'rgba(107, 44, 145, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {/* Inner circle */}
              <Box
                sx={{
                  width: 90,
                  height: 90,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 4px 20px rgba(107, 44, 145, 0.3)`,
                }}
              >
                <Typography
                  sx={{
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.5rem',
                    letterSpacing: '2px',
                  }}
                >
                  OTP
                </Typography>
              </Box>
            </Box>
          </Box>

        {/* Title */}
        <Typography
          variant="h5"
          sx={{
            color: '#000',
            fontWeight: 'bold',
            fontSize: '1.25rem',
            mb: 1,
            textAlign: 'center',
          }}
        >
          Verify Your Mobile Number
        </Typography>

        {/* Instructions */}
        <Typography
          sx={{
            color: '#9E9E9E',
            fontSize: '0.875rem',
            mb: 1,
            textAlign: 'center',
          }}
        >
          {mobileNumber ? `Enter OTP sent to ${mobileNumber}` : 'Enter your OTP code here'}
        </Typography>
        <Typography
          sx={{
            color: '#9E9E9E',
            fontSize: '0.8rem',
            mb: 3,
            textAlign: 'center',
          }}
        >
          Please enter the 6-digit code
        </Typography>
        </Box>

        {/* OTP Input Fields */}
        <Box
          component="form"
          onSubmit={handleFormSubmit}
          sx={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              mb: 3,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            {otp.map((digit, index) => (
              <TextField
                key={index}
                inputRef={(el) => {
                  inputRefs.current[index] = el
                }}
                value={digit}
                onChange={handleChange(index)}
                onKeyDown={handleKeyDown(index)}
                onPaste={index === 0 ? handlePaste : undefined}
                inputProps={{
                  maxLength: 1,
                  style: {
                    textAlign: 'center',
                    fontSize: '1.35rem',
                    fontWeight: 'bold',
                    padding: '12px',
                  },
                }}
                sx={{
                  width: 54,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    '& fieldset': {
                      borderColor: '#E0E0E0',
                      borderWidth: 2,
                    },
                    '&:hover fieldset': {
                      borderColor: primaryColor,
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: primaryColor,
                      borderWidth: 2,
                    },
                  },
                }}
              />
            ))}
          </Box>

          {/* Timer and Resend */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              mb: 3,
            }}
          >
            <Typography
              sx={{
                color: '#000',
                fontSize: '0.875rem',
              }}
            >
              Code send in {formatTimer(timer)}
            </Typography>
            {timer === 0 && (
              <Link
                component="button"
                type="button"
                onClick={handleResend}
                disabled={isResending}
                sx={{
                  color: primaryColor,
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  cursor: isResending ? 'not-allowed' : 'pointer',
                  opacity: isResending ? 0.6 : 1,
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                Resend code
              </Link>
            )}
          </Box>

          {/* Submit Button */}
          <Button
            type="submit"
            fullWidth
            variant="contained"
              disabled={otp.join('').length !== otp.length || isVerifying}
            sx={{
              py: 1.5,
              bgcolor: primaryColor,
              color: 'white',
              fontSize: '1rem',
              fontWeight: 600,
              borderRadius: 1.5,
              textTransform: 'none',
              maxWidth: '100%',
              '&:hover': {
                bgcolor: primaryColor,
                opacity: 0.9,
              },
              '&:disabled': {
                bgcolor: '#E0E0E0',
                color: '#9E9E9E',
              },
            }}
          >
            {isVerifying ? 'Verifying...' : 'Submit'}
          </Button>
        </Box>
      </Container>
    </Box>
  )
}

