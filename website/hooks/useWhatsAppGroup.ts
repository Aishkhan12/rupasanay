'use client'

import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { fetchWhatsappGroup } from '@/redux/slices/whatsappGroupSlice'
import { DEFAULT_WHATSAPP_GROUP_LINK } from '@/constants/features'
import { toastWarn } from '@/utils/toast'

// The WhatsApp group link that replaced Starline across the site.
// The link itself is set by the admin under Settings > WhatsApp Group, so it is
// fetched from the whatsapp-group endpoint and shared through redux.
export const useWhatsAppGroup = () => {
  const dispatch = useAppDispatch()
  const { whatsappGroup } = useAppSelector((state) => state.whatsappGroup)

  useEffect(() => {
    if (!whatsappGroup?.groupLink) {
      dispatch(fetchWhatsappGroup())
    }
    // Only needs to run until the settings land in the store
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch])

  const link = (whatsappGroup?.groupLink || DEFAULT_WHATSAPP_GROUP_LINK).trim()

  // Shown unless the admin explicitly disabled it. A missing link is not a
  // reason to hide the button — the admin may not have saved one yet, and the
  // click handler explains that instead of the button silently disappearing.
  const isEnabled = whatsappGroup?.groupEnable !== 'Disable'

  const openGroup = useCallback(() => {
    if (!link) {
      toastWarn('WhatsApp group link is not available right now.')
      return
    }

    window.open(link, '_blank', 'noopener,noreferrer')
  }, [link])

  return { link, isEnabled, openGroup }
}

export default useWhatsAppGroup
