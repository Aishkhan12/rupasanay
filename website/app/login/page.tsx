'use client'

import AuthForm from '@/components/AuthForm'
import { loginConfig } from '@/config/formConfigs'

export default function Login() {
  // AuthForm now handles Redux login automatically when onSubmit is not provided
  // The Redux login will handle the API call and redirect on success
  return <AuthForm config={loginConfig} />
}
