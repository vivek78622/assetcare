'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Bell, Search, CheckCircle, Pin, Trash2, 
  AlertTriangle, Calendar, Settings, Award, Info,
  Check, Archive, Star
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useNotifications } from '@/hooks/useNotifications'
import { toast } from '@/lib/utils'

export default function NotificationsPage() {
  const { 
    notifications, loading, unreadCount, criticalCount, todayCount,
    markAsRead, markAllAsRead, togglePin, deleteNotification, clearAll 
  } = useNotifications()

  const [filters, setFilters] = useState({
    search: '', type: 'all', priority: 'all', status: 'all'
  })

  const getIcon = (type: string) => ({
    task: <CheckCircle className="h-4 w-4 text-blue-500" />,
    schedule: <Calendar className="h-4 w-4 text-green-500" />,
    urgent: <AlertTriangle className="h-4 w-4 text-red-500" />,
    system: <Settings className="h-4 w-4 text-gray-500" />,
    achievement: <Award className="h-4 w-4 text-yellow-500" />
  }[type] || <Info className="h-4 w-4 text-blue-500" />)

  const getPriorityColor = (priority: string) => ({
    critical: 'bg-red-100 text-red-700',
    high: 'bg-orange-100 text-orange-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-green-100 text-green-700'
  }[priority] || 'bg-gray-100 text-gray-700')

  const filteredNotifications = notifications.filter(n => {
    const search = filters.search.toLowerCase()
    const matchesSearch = n.title.toLowerCase().includes(search) || n.description.toLowerCase().includes(search)
    const matchesType = filters.type === 'all' || n.type === filters.type
    const matchesPriority = filters.priority === 'all' || n.priority === filters.priority
    const matchesStatus = filters.status === 'all' || 
      (filters.status === 'unread' && !n.isRead) ||
      (filters.status === 'read' && n.isRead) ||
      (filters.status === 'pinned' && n.isPinned)
    return matchesSearch && matchesType && matchesPriority && matchesStatus
  })

  const handleAction = async (action: () => Promise<any>, successMsg: string) => {
    try {
      await action()
      toast.success(successMsg)
    } catch {
      toast.error('Action failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-gray-600">Stay updated with your tasks and alerts</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={markAllAsRead} disabled={!unreadCount}>
            <Check className="h-4 w-4 mr-1" />
            Mark All Read
          </Button>
          <Button variant="outline" onClick={() => handleAction(clearAll, 'All cleared')} className="text-red-600">
            <Archive className="h-4 w-4 mr-1" />
            Clear All
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { icon: Bell, label: 'Total', value: notifications.length, color: 'blue' },
          { icon: AlertTriangle, label: 'Unread', value: unreadCount, color: 'red' },
          { icon: Star, label: 'Critical', value: criticalCount, color: 'orange' },
          { icon: Calendar, label: 'Today', value: todayCount, color: 'green' }
        ].map(({ icon: Icon, label, value }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Icon className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-sm text-gray-600">{label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search notifications..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>
            {['type', 'priority', 'status'].map(filter => (
              <Select key={filter} value={filters[filter]} onValueChange={(value) => setFilters(prev => ({ ...prev, [filter]: value }))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {filter === 'type' && ['task', 'urgent', 'system', 'schedule'].map(t => 
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  )}
                  {filter === 'priority' && ['critical', 'high', 'medium', 'low'].map(p => 
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  )}
                  {filter === 'status' && ['unread', 'read', 'pinned'].map(s => 
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  )}
                </SelectContent>
              </Select>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-2"></div>
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : !filteredNotifications.length ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No notifications</h3>
              <p className="text-gray-500">You're all caught up!</p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification, i) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <Card className={`transition-all hover:shadow-md ${!notification.isRead ? 'bg-blue-50 border-blue-200' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <h3 className={`font-semibold ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                            {notification.title}
                          </h3>
                          {notification.isPinned && <Pin className="h-4 w-4 text-yellow-500" />}
                          <Badge className={`text-xs ${getPriorityColor(notification.priority)}`}>
                            {notification.priority}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {notification.timestamp?.toDate?.()?.toLocaleString()}
                          </span>
                          {!notification.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{notification.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          {!notification.isRead && (
                            <Button size="sm" variant="outline" onClick={() => handleAction(() => markAsRead(notification.id!), 'Marked as read')}>
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Read
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => handleAction(() => togglePin(notification.id!, !notification.isPinned), notification.isPinned ? 'Unpinned' : 'Pinned')}>
                            <Pin className="h-3 w-3 mr-1" />
                            {notification.isPinned ? 'Unpin' : 'Pin'}
                          </Button>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => handleAction(() => deleteNotification(notification.id!), 'Deleted')} className="text-red-600 hover:bg-red-50">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}