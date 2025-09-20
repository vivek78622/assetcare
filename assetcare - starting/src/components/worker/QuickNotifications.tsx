'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, Clock, Calendar } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useNotifications } from '@/hooks/useNotifications'
import { useRouter } from 'next/navigation'

export function QuickNotifications() {
  const { notifications, unreadCount, criticalCount } = useNotifications()
  const router = useRouter()

  const urgentNotifications = notifications.filter(n => 
    n.priority === 'critical' || n.type === 'urgent'
  ).slice(0, 2)

  const taskNotifications = notifications.filter(n => 
    n.type === 'task' && !n.isRead
  ).slice(0, 2)

  if (unreadCount === 0) return null

  return (
    <div className="space-y-3">
      {/* Critical Alerts */}
      {criticalCount > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <h3 className="font-semibold text-red-800">Urgent Alerts</h3>
                <Badge className="bg-red-600 text-white text-xs">
                  {criticalCount}
                </Badge>
              </div>
              <div className="space-y-2">
                {urgentNotifications.map(notification => (
                  <div
                    key={notification.id}
                    className="p-2 bg-white/70 rounded cursor-pointer hover:bg-white/90 transition-colors"
                    onClick={() => {
                      if (notification.actionUrl) {
                        router.push(notification.actionUrl)
                      }
                    }}
                  >
                    <p className="font-medium text-sm text-red-800">{notification.title}</p>
                    <p className="text-xs text-red-600">{notification.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Task Updates */}
      {taskNotifications.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-blue-800">Task Updates</h3>
                <Badge className="bg-blue-600 text-white text-xs">
                  {taskNotifications.length}
                </Badge>
              </div>
              <div className="space-y-2">
                {taskNotifications.map(notification => (
                  <div
                    key={notification.id}
                    className="p-2 bg-white/70 rounded cursor-pointer hover:bg-white/90 transition-colors"
                    onClick={() => {
                      if (notification.actionUrl) {
                        router.push(notification.actionUrl)
                      }
                    }}
                  >
                    <p className="font-medium text-sm text-blue-800">{notification.title}</p>
                    <p className="text-xs text-blue-600">{notification.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Action */}
      {unreadCount > 4 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card 
            className="bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => router.push('/worker/notifications')}
          >
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-2">
                <Clock className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  {unreadCount - 4} more notifications
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Tap to view all</p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}