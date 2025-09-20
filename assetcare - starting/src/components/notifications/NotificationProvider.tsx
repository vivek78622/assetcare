'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { NotificationService, Notification } from '@/lib/services/notificationService'
import { useAuth } from '@/context/FirebaseAuthContext'
import { toast } from 'react-hot-toast'

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  clearAll: () => void
  loading: boolean
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  unreadCount: 0,
  markAsRead: () => {},
  markAllAsRead: () => {},
  clearAll: () => {},
  loading: true
})

export const useNotificationContext = () => useContext(NotificationContext)

interface NotificationProviderProps {
  children: ReactNode
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const { userProfile } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userProfile?.uid || !userProfile?.companyId) {
      setLoading(false)
      return
    }

    const unsubscribe = NotificationService.subscribeToUserNotifications(
      userProfile.uid,
      userProfile.companyId,
      (newNotifications) => {
        // Show toast for new critical notifications
        const newCritical = newNotifications.filter(n => 
          !n.isRead && 
          n.priority === 'critical' && 
          !notifications.find(existing => existing.id === n.id)
        )
        
        newCritical.forEach(notification => {
          toast.error(notification.title, {
            duration: 5000,
            position: 'top-right'
          })
        })

        setNotifications(newNotifications)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [userProfile?.uid, userProfile?.companyId])

  const markAsRead = async (id: string) => {
    await NotificationService.markAsRead(id)
  }

  const markAllAsRead = async () => {
    if (!userProfile) return
    await NotificationService.markAllAsRead(userProfile.uid, userProfile.companyId)
  }

  const clearAll = async () => {
    if (!userProfile) return
    await NotificationService.clearAllNotifications(userProfile.uid, userProfile.companyId)
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      clearAll,
      loading
    }}>
      {children}
    </NotificationContext.Provider>
  )
}