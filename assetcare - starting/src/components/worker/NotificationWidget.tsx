'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, ChevronRight, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useNotifications } from '@/hooks/useNotifications'
import { NotificationCard } from './NotificationCard'
import { useRouter } from 'next/navigation'

interface NotificationWidgetProps {
  showAll?: boolean
  maxItems?: number
}

export function NotificationWidget({ showAll = false, maxItems = 3 }: NotificationWidgetProps) {
  const { notifications, unreadCount, markAsRead } = useNotifications()
  const [expanded, setExpanded] = useState(false)
  const router = useRouter()

  const recentNotifications = showAll ? notifications : notifications.slice(0, maxItems)
  const hasMore = notifications.length > maxItems

  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Bell className="h-8 w-8 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No notifications</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bell className="h-5 w-5 text-blue-600" />
            Notifications
            {unreadCount > 0 && (
              <Badge className="bg-red-500 text-white text-xs">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          {!showAll && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/worker/notifications')}
              className="text-blue-600 hover:text-blue-700"
            >
              View All
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {recentNotifications.map((notification, index) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkRead={markAsRead}
              compact={!showAll}
            />
          ))}
          
          {hasMore && !showAll && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center pt-2"
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/worker/notifications')}
                className="w-full"
              >
                View {notifications.length - maxItems} more notifications
              </Button>
            </motion.div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}