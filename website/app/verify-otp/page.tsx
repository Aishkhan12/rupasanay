'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import OTPVerification from '@/components/OTPVerification'
import { useAuth } from '@/contexts/AuthContext'

function VerifyOTPContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [mobileNumber, setMobileNumber] = useState('')
  const { login } = useAuth()

  useEffect(() => {
    // Get mobile number from URL params
    const mobile = searchParams.get('mobile')
    if (mobile) {
      setMobileNumber(mobile)
    }
  }, [searchParams])

  const handleVerify = async (otp: string) => {
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))
    
    // Example: Check if OTP is valid (replace with actual validation)
    if (otp === '1234') {
      // OTP is valid, set auth token and redirect to dashboard
      // TODO: Replace with actual token from API response
      const mockToken = 'mock_auth_token_' + Date.now()
      const mockUserData = {
        mobile: mobileNumber,
      }
      
      login(mockToken, mockUserData)
      router.push('/game-dashboard')
    } else {
      throw new Error('Invalid OTP. Please try again.')
    }
  }

  const handleResend = async () => {
    // TODO: Replace with your actual API call
    console.log('Resending OTP to:', mobileNumber)
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    
    console.log('OTP resent successfully!')
    alert(`OTP has been resent to ${mobileNumber}`)
  }

  const handleBack = () => {
    router.back()
  }

  return (
    <OTPVerification
      mobileNumber={mobileNumber}
      onVerify={handleVerify}
      onResend={handleResend}
      onBack={handleBack}
    />
  )
}

export default function VerifyOTPPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyOTPContent />
    </Suspense>
  )
}

