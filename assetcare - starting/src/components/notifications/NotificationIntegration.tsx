'use client'

import { useEffect } from 'react'
import { useNotificationTriggers } from '@/hooks/useNotificationTriggers'

// Integration component to add to pages that need notifications
export function NotificationIntegration() {
  const triggers = useNotificationTriggers()

  // Expose triggers globally for easy access
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).notificationTriggers = triggers
    }
  }, [triggers])

  return null
}

// Helper functions for common notification patterns
export const notifySuccess = (title: string, description: string) => {
  if (typeof window !== 'undefined' && (window as any).notificationTriggers) {
    // Could add success notification logic here
  }
}

export const notifyError = (title: string, description: string) => {
  if (typeof window !== 'undefined' && (window as any).notificationTriggers) {
    // Could add error notification logic here
  }
}