'use client'

import { useEffect, useState } from 'react'
import { Analytics } from '@vercel/analytics/next'
import {
  COOKIE_CONSENT_CHANGED_EVENT,
  getCookieConsent,
} from '@/lib/cookie-consent'

export function OptionalTrackingScripts() {
  const [accepted, setAccepted] = useState(false)

  useEffect(() => {
    const updateConsent = () => setAccepted(getCookieConsent() === 'accepted')
    updateConsent()
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, updateConsent)
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, updateConsent)
  }, [])

  return accepted && process.env.NODE_ENV === 'production' ? <Analytics /> : null
}
