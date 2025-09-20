'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Activity, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  User, 
  Wrench,
  Calendar,
  Loader2,
  RefreshCw
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCollection } from '@/hooks/useFirestore'
import { where, orderBy, limit } from 'firebase/firestore'
import { MonthlyActivityFeed } from './MonthlyActivityFeed'

interface LiveActivityFeedProps {
  companyId: string
}

interface ActivityItem {
  id: string
  type: 'task_completed' | 'task_assigned' | 'reschedule_request' | 'equipment_assigned' | 'worker_joined'
  title: string
  description: string
  user: string
  timestamp: any
  metadata?: any
}

export function LiveActivityFeed({ companyId }: LiveActivityFeedProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Get recent tasks for activity feed
  const { data: recentTasks, loading: tasksLoading } = useCollection(
    'tasks',
    companyId ? [
      where('companyId', '==', companyId),
      orderBy('updatedAt', 'desc'),
      limit(20)
    ] : []
  )

  // Get recent reschedule requests
  const { data: rescheduleRequests, loading: rescheduleLoading } = useCollection(
    'rescheduleRequests',
    companyId ? [
      where('companyId', '==', companyId),
      orderBy('createdAt', 'desc'),
      limit(10)
    ] : []
  )

  // Get recent workers
  const { data: workers, loading: workersLoading } = useCollection(
    'users',
    companyId ? [
      where('companyId', '==', companyId),
      where('role', '==', 'worker'),
      orderBy('createdAt', 'desc'),
      limit(5)
    ] : []
  )

  useEffect(() => {
    const activityItems: ActivityItem[] = []

    // Process tasks
    if (recentTasks?.length) {
      recentTasks.forEach(task => {
        if (task.status === 'completed') {
          activityItems.push({
            id: `task-${task.id}`,
            type: 'task_completed',
            title: 'Task Completed',
            description: `${task.taskName || task.title || 'Maintenance task'} completed`,
            user: task.assignedToName || task.assignedTo || 'Worker',
            timestamp: task.updatedAt || task.completedAt,
            metadata: { taskId: task.id, equipment: task.equipmentName }
          })
        } else if (task.createdAt && task.assignedTo) {
          activityItems.push({
            id: `task-assigned-${task.id}`,
            type: 'task_assigned',
            title: 'Task Assigned',
            description: `${task.taskName || task.title || 'New task'} assigned to ${task.assignedToName || 'worker'}`,
            user: task.assignedByName || 'Manager',
            timestamp: task.createdAt,
            metadata: { taskId: task.id, assignedTo: task.assignedToName }
          })
        }
      })
    }

    // Process reschedule requests
    if (rescheduleRequests?.length) {
      rescheduleRequests.forEach(request => {
        activityItems.push({
          id: `reschedule-${request.id}`,
          type: 'reschedule_request',
          title: 'Reschedule Request',
          description: `${request.workerName || 'Worker'} requested to reschedule ${request.taskName || 'task'}`,
          user: request.workerName || 'Worker',
          timestamp: request.createdAt,
          metadata: { requestId: request.id, reason: request.reason }
        })
      })
    }

    // Process new workers
    if (workers?.length) {
      workers.forEach(worker => {
        const joinedRecently = worker.createdAt && 
          (new Date().getTime() - worker.createdAt.toDate().getTime()) < (7 * 24 * 60 * 60 * 1000) // 7 days
        
        if (joinedRecently) {
          activityItems.push({
            id: `worker-${worker.id}`,
            type: 'worker_joined',
            title: 'New Worker Joined',
            description: `${worker.firstName || worker.name || 'New worker'} joined the team`,
            user: 'System',
            timestamp: worker.createdAt,
            metadata: { workerId: worker.id, workerName: worker.firstName || worker.name }
          })
        }
      })
    }

    // Sort by timestamp and take latest 15
    const sortedActivities = activityItems
      .sort((a, b) => {
        const timeA = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : new Date(a.timestamp).getTime()
        const timeB = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : new Date(b.timestamp).getTime()
        return timeB - timeA
      })
      .slice(0, 15)

    setActivities(sortedActivities)
  }, [recentTasks, rescheduleRequests, workers])

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'task_completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'task_assigned':
        return <Wrench className="h-4 w-4 text-blue-600" />
      case 'reschedule_request':
        return <Calendar className="h-4 w-4 text-orange-600" />
      case 'equipment_assigned':
        return <Wrench className="h-4 w-4 text-purple-600" />
      case 'worker_joined':
        return <User className="h-4 w-4 text-indigo-600" />
      default:
        return <Activity className="h-4 w-4 text-gray-600" />
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'task_completed':
        return 'bg-green-50 border-green-200'
      case 'task_assigned':
        return 'bg-blue-50 border-blue-200'
      case 'reschedule_request':
        return 'bg-orange-50 border-orange-200'
      case 'equipment_assigned':
        return 'bg-purple-50 border-purple-200'
      case 'worker_joined':
        return 'bg-indigo-50 border-indigo-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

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
    if (diffDays < 7) return `${diffDays}d ago`
    return time.toLocaleDateString()
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simulate refresh delay
    setTimeout(() => {
      setIsRefreshing(false)
    }, 1000)
  }

  const isLoading = tasksLoading || rescheduleLoading || workersLoading

  return (
    <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-xl">Live Activity Feed</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {activities.length} recent
            </Badge>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="text-slate-500 hover:text-slate-700"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
          ) : activities.length > 0 ? (
            <AnimatePresence>
              {activities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${getActivityColor(activity.type)}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-semibold text-gray-900 truncate">
                          {activity.title}
                        </h4>
                        <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {formatTimeAgo(activity.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {activity.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          by {activity.user}
                        </span>
                        {activity.metadata?.equipment && (
                          <Badge variant="outline" className="text-xs">
                            {activity.metadata.equipment}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <Activity className="h-16 w-16 mb-4 text-slate-300" />
              <p className="text-lg font-medium mb-2">No Recent Activity</p>
              <p className="text-sm text-center mb-4">
                Activity will appear here as your team completes tasks and makes updates
              </p>
              <Button 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => window.location.href = '/manager/scheduling'}
              >
                Create First Task
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}