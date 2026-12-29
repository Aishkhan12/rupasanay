'use client'

import AuthForm from '@/components/AuthForm'
import { profileUpdateConfig } from '@/config/formConfigs'

export default function Profile() {
  return <AuthForm config={profileUpdateConfig} />
}

