'use client'

import AuthForm from '@/components/AuthForm'
import { forgotPasswordConfig } from '@/config/formConfigs'

export default function ForgotPassword() {
  return <AuthForm config={forgotPasswordConfig} />
}

