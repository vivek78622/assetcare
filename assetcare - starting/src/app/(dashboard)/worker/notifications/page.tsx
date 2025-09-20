'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Bell, CheckCircle, Clock, AlertTriangle, Calendar, 
  Wrench, User, MapPin, Star, Filter, Search
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useNotifications } from '@/hooks/useNotifications'
import { useRouter } from 'next/navigation'
import { toast } from '@/lib/utils'

export default function WorkerNotificationsPage() {
  const { 
    notifications, loading, unreadCount, criticalCount, todayCount,
    markAsRead, markAllAsRead 
  } = useNotifications()
  
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const router = useRouter()

  const getNotificationIcon = (type: string, priority: string) => {
    const iconClass = priority === 'critical' ? 'text-red-500' : 
                     priority === 'high' ? 'text-orange-500' : 
                     priority === 'medium' ? 'text-blue-500' : 'text-green-500'
    
    return {
      task: <CheckCircle className={`h-5 w-5 ${iconClass}`} />,
      schedule: <Calendar className={`h-5 w-5 ${iconClass}`} />,
      urgent: <AlertTriangle className={`h-5 w-5 text-red-500`} />,
      equipment: <Wrench className={`h-5 w-5 ${iconClass}`} />,
      system: <Bell className={`h-5 w-5 ${iconClass}`} />
    }[type] || <Bell className={`h-5 w-5 ${iconClass}`} />
  }

  const getPriorityBadge = (priority: string) => ({
    critical: 'bg-red-500 text-white animate-pulse',
    high: 'bg-orange-500 text-white',
    medium: 'bg-blue-500 text-white',
    low: 'bg-green-500 text-white'
  }[priority] || 'bg-gray-500 text-white')

  const getTimeAgo = (timestamp: any) => {
    const now = new Date()
    const time = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
    const diffMs = now.getTime() - time.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return time.toLocaleDateString()
  }

  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
                         n.description.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || 
                         (filter === 'unread' && !n.isRead) ||
                         (filter === 'tasks' && n.type === 'task') ||
                         (filter === 'urgent' && (n.priority === 'critical' || n.type === 'urgent'))
    return matchesSearch && matchesFilter
  })

  const handleNotificationClick = async (notification: any) => {
    if (!notification.isRead) {
      await markAsRead(notification.id)
    }
    
    if (notification.actionUrl) {
      router.push(notification.actionUrl)
    }
  }

  const quickFilters = [
    { key: 'all', label: 'All', count: notifications.length },
    { key: 'unread', label: 'Unread', count: unreadCount },
    { key: 'tasks', label: 'Tasks', count: notifications.filter(n => n.type === 'task').length },
    { key: 'urgent', label: 'Urgent', count: criticalCount }
  ]

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Notifications</h1>
            <p className="text-gray-600 text-sm">Stay updated with your work</p>
          </div>
          {unreadCount > 0 && (
            <Button size="sm" onClick={markAllAsRead} className="bg-blue-600">
              Mark All Read
            </Button>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-3 text-center">
              <Bell className="h-5 w-5 mx-auto mb-1" />
              <p className="text-lg font-bold">{unreadCount}</p>
              <p className="text-xs opacity-90">Unread</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white">
            <CardContent className="p-3 text-center">
              <AlertTriangle className="h-5 w-5 mx-auto mb-1" />
              <p className="text-lg font-bold">{criticalCount}</p>
              <p className="text-xs opacity-90">Urgent</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-3 text-center">
              <Calendar className="h-5 w-5 mx-auto mb-1" />
              <p className="text-lg font-bold">{todayCount}</p>
              <p className="text-xs opacity-90">Today</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search notifications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-gray-50"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {quickFilters.map(({ key, label, count }) => (
            <Button
              key={key}
              variant={filter === key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(key)}
              className="flex-shrink-0"
            >
              {label}
              {count > 0 && (
                <Badge className="ml-1 bg-white/20 text-xs">
                  {count}
                </Badge>
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-500">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="font-medium text-gray-600 mb-2">All caught up!</h3>
              <p className="text-sm text-gray-500">Notifications are automatically removed after reading</p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification, index) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  !notification.isRead ? 'bg-blue-50 border-blue-200 shadow-sm' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type, notification.priority)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className={`font-semibold text-sm ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                          {notification.title}
                        </h3>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                          <Badge className={`text-xs px-2 py-1 ${getPriorityBadge(notification.priority)}`}>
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
                      
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{getTimeAgo(notification.timestamp)}</span>
                        {notification.actionUrl && (
                          <span className="text-blue-600 font-medium">Tap to view →</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Bottom spacing for mobile */}
      <div className="h-20"></div>
    </div>
  )
}