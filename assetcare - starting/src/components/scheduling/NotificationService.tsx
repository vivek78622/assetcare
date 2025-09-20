'use client'

import { useEffect } from 'react'
import { useAuth } from '@/context/FirebaseAuthContext'
import { NotificationService as NotifService } from '@/lib/services/notificationService'

export function NotificationService() {
  const { userProfile } = useAuth()

  useEffect(() => {
    if (!userProfile?.uid || !userProfile?.companyId) return

    // Subscribe to notifications for real-time updates
    const unsubscribe = NotifService.subscribeToUserNotifications(
      userProfile.uid,
      userProfile.companyId,
      userProfile.role,
      (notifications) => {
        // Handle new notifications - could show toast, update badge, etc.
        const unreadCount = notifications.filter(n => !n.isRead).length
        
        // Update document title with unread count
        if (unreadCount > 0) {
          document.title = `(${unreadCount}) AssetCare PM`
        } else {
          document.title = 'AssetCare PM'
        }
      }
    )

    return () => unsubscribe()
  }, [userProfile?.uid, userProfile?.companyId, userProfile?.role])

  // This component doesn't render anything visible
  return null
}