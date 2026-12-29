'use client'

import { useEffect, useRef } from 'react'

// Pages the user can legitimately leave and come back to mid-flow (Add Money
// hands off to WhatsApp / a payment app in another tab). Resetting those would
// throw away a deposit the user is in the middle of, so they are left alone.
const SKIP_RESET_PATHS = ['/game-dashboard/add-money', '/upi', '/bank-detail']

// Game screens keep bids in component state. A resume redirect would wipe the
// form and dump the player on Home after a lock screen, call, or tab switch.
const SKIP_RESET_PREFIXES = [
  '/game-dashboard/all-game',
  '/game-dashboard/starline-game-select',
]

const HOME_PATH = '/game-dashboard'

const shouldSkipReset = (path: string) =>
  SKIP_RESET_PATHS.includes(path) ||
  SKIP_RESET_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))

/**
 * Web version of the app's resume reset: when the tab/app is hidden (switched
 * away, phone locked, browser minimised) and later shown again, restart on the
 * dashboard with a full reload. That re-checks auth, refetches the profile,
 * markets and balance, and lands on Home (or Login when the token is gone).
 *
 * Game routes are skipped so a visibility flicker does not cancel an in-progress bid.
 *
 * @param enabled only arm the reset for a logged-in user on a protected page
 * @param pathname current route, checked against SKIP_RESET_PATHS / prefixes
 */
const useAppResumeReset = (enabled: boolean, pathname: string | null) => {
  // Kept in refs so route changes never re-subscribe the listener
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled
  const pathnameRef = useRef(pathname)
  pathnameRef.current = pathname

  // Tracks a real hide, so only a hidden -> visible round trip restarts
  const wasHidden = useRef(false)

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHidden.current = true
        return
      }

      if (document.visibilityState !== 'visible' || !wasHidden.current) {
        return
      }

      wasHidden.current = false

      const path = pathnameRef.current || ''
      if (!enabledRef.current || shouldSkipReset(path)) {
        return
      }

      window.location.replace(HOME_PATH)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])
}

export default useAppResumeReset
