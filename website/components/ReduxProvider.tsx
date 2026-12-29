'use client'

/**
 * Redux Provider Component
 * Wraps the application with Redux store provider
 * Required for Next.js 13+ App Router
 */

import { Provider } from 'react-redux'
import { store } from '@/redux/store'

interface ReduxProviderProps {
  children: React.ReactNode
}

export default function ReduxProvider({ children }: ReduxProviderProps) {
  return <Provider store={store}>{children}</Provider>
}

