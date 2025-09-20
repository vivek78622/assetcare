'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Filter, Search, Trash2, Check, AlertTriangle, CheckCircle, Calendar, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useNotificationContext } from '@/components/notifications/NotificationProvider'

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, clearAll, loading } = useNotificationContext()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'task': return <CheckCircle className="h-5 w-5 text-blue-500" />
      case 'schedule': return <Calendar className="h-5 w-5 text-green-500" />
      case 'urgent': return <AlertTriangle className="h-5 w-5 text-red-500" />
      case 'system': return <Settings className="h-5 w-5 text-gray-500" />
      default: return <Bell className="h-5 w-5 text-blue-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'border-l-red-500 bg-red-50'
      case 'high': return 'border-l-orange-500 bg-orange-50'
      case 'medium': return 'border-l-blue-500 bg-blue-50'
      default: return 'border-l-gray-500 bg-gray-50'
    }
  }

  const filteredNotifications = notifications.filter(notification => {
    const matchesFilter = filter === 'all' || 
      (filter === 'unread' && !notification.isRead) ||
      (filter === 'critical' && notification.priority === 'critical') ||
      notification.type === filter

    const matchesSearch = search === '' || 
      notification.title.toLowerCase().includes(search.toLowerCase()) ||
      notification.description.toLowerCase().includes(search.toLowerCase())

    return matchesFilter && matchesSearch
  })

  const formatTimeAgo = (timestamp: any) => {
    if (!timestamp) return 'Unknown'
    const now = new Date()
    const time = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    const diffMs = now.getTime() - time.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600">Stay updated with all system activities</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={markAllAsRead} variant="outline" size="sm">
            <Check className="h-4 w-4 mr-2" />
            Mark All Read
          </Button>
          <Button onClick={clearAll} variant="outline" size="sm" className="text-red-600">
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search notifications..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Notifications</SelectItem>
              <SelectItem value="unread">Unread Only</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="task">Tasks</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="schedule">Schedule</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-xl font-medium text-gray-600 mb-2">No notifications found</p>
            <p className="text-gray-500">
              {search ? 'Try adjusting your search terms' : 'You\'re all caught up!'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification, index) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card 
                className={`p-4 cursor-pointer hover:shadow-md transition-all border-l-4 ${
                  getPriorityColor(notification.priority)
                } ${!notification.isRead ? 'bg-blue-50/30' : ''}`}
                onClick={() => {
                  markAsRead(notification.id)
                  if (notification.actionUrl) {
                    window.location.href = notification.actionUrl
                  }
                }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {notification.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant="outline" 
                          className={`${
                            notification.priority === 'critical' ? 'border-red-300 text-red-700' :
                            notification.priority === 'high' ? 'border-orange-300 text-orange-700' :
                            'border-gray-300 text-gray-700'
                          }`}
                        >
                          {notification.priority}
                        </Badge>
                        {!notification.isRead && (
                          <div className="w-3 h-3 bg-blue-500 rounded-full" />
                        )}
                      </div>
                    </div>
                    <p className="text-gray-600 mb-3">{notification.description}</p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{formatTimeAgo(notification.timestamp)}</span>
                      <Badge variant="secondary" className="capitalize">
                        {notification.type}
                      </Badge>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}