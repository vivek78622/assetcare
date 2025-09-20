'use client'

import { motion } from 'framer-motion'
import { CheckCircle, Clock, AlertTriangle, Calendar, Wrench, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

interface NotificationCardProps {
  notification: any
  onMarkRead: (id: string) => void
  compact?: boolean
}

export function NotificationCard({ notification, onMarkRead, compact = false }: NotificationCardProps) {
  const router = useRouter()

  const getIcon = (type: string, priority: string) => {
    const iconClass = priority === 'critical' ? 'text-red-500' : 
                     priority === 'high' ? 'text-orange-500' : 
                     'text-blue-500'
    
    return {
      task: <CheckCircle className={`h-4 w-4 ${iconClass}`} />,
      schedule: <Calendar className={`h-4 w-4 ${iconClass}`} />,
      urgent: <AlertTriangle className="h-4 w-4 text-red-500" />,
      equipment: <Wrench className={`h-4 w-4 ${iconClass}`} />
    }[type] || <CheckCircle className={`h-4 w-4 ${iconClass}`} />
  }

  const getPriorityColor = (priority: string) => ({
    critical: 'bg-red-500 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-blue-500 text-white',
    low: 'bg-green-500 text-white'
  }[priority] || 'bg-gray-500 text-white')

  const handleClick = () => {
    if (!notification.isRead) {
      onMarkRead(notification.id)
    }
    if (notification.actionUrl) {
      router.push(notification.actionUrl)
    }
  }

  const timeAgo = (() => {
    const now = new Date()
    const time = notification.timestamp?.toDate ? notification.timestamp.toDate() : new Date(notification.timestamp)
    const diffMins = Math.floor((now.getTime() - time.getTime()) / (1000 * 60))
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
    return time.toLocaleDateString()
  })()

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileTap={{ scale: 0.98 }}
      >
        <Card 
          className={`cursor-pointer transition-all hover:shadow-sm ${
            !notification.isRead ? 'bg-blue-50 border-blue-200' : ''
          }`}
          onClick={handleClick}
        >
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              {getIcon(notification.type, notification.priority)}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{notification.title}</p>
                <p className="text-xs text-gray-500">{timeAgo}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={`text-xs ${getPriorityColor(notification.priority)}`}>
                  {notification.priority}
                </Badge>
                {!notification.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card 
        className={`cursor-pointer transition-all hover:shadow-md ${
          !notification.isRead ? 'bg-blue-50 border-blue-200 shadow-sm' : ''
        } ${notification.priority === 'critical' ? 'ring-2 ring-red-200' : ''}`}
        onClick={handleClick}
      >
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="flex-shrink-0 mt-1">
              {getIcon(notification.type, notification.priority)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <h3 className={`font-semibold text-sm ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                  {notification.title}
                </h3>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <Badge className={`text-xs ${getPriorityColor(notification.priority)}`}>
                    {notification.priority}
                  </Badge>
                  {!notification.isRead && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  )}
                </div>
              </div>
              
              <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                {notification.description}
              </p>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">{timeAgo}</span>
                {notification.actionUrl && (
                  <div className="flex items-center gap-1 text-blue-600 text-xs font-medium">
                    <span>View Details</span>
                    <ArrowRight className="h-3 w-3" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}