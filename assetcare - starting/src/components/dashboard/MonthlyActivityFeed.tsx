'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, CheckCircle, Wrench, Calendar, User, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCollection } from '@/hooks/useFirestore'
import { where, orderBy, limit } from 'firebase/firestore'

interface MonthlyActivityFeedProps {
  companyId: string
}

export function MonthlyActivityFeed({ companyId }: MonthlyActivityFeedProps) {
  const [activities, setActivities] = useState<any[]>([])
  
  // Get current month's start date
  const currentMonth = new Date()
  currentMonth.setDate(1)
  currentMonth.setHours(0, 0, 0, 0)

  // Get tasks from current month
  const { data: monthlyTasks, loading: tasksLoading } = useCollection(
    'tasks',
    companyId ? [
      where('companyId', '==', companyId),
      where('updatedAt', '>=', currentMonth),
      orderBy('updatedAt', 'desc'),
      limit(15)
    ] : []
  )

  useEffect(() => {
    if (monthlyTasks?.length) {
      const activityItems = monthlyTasks.map((task, index) => ({
        id: task.id || index,
        type: task.status === 'completed' ? 'task_completed' : 'task_assigned',
        title: task.status === 'completed' ? 'Task Completed' : 'Task Assigned',
        description: `${task.taskName || task.title || 'Task'} ${task.status === 'completed' ? 'completed' : 'assigned to ' + (task.assignedToName || 'worker')}`,
        user: task.status === 'completed' ? (task.assignedToName || 'Worker') : (task.assignedByName || 'Manager'),
        timestamp: task.updatedAt,
        metadata: { equipmentName: task.equipmentName }
      }))
      setActivities(activityItems)
    }
  }, [monthlyTasks])

  const getActivityIcon = (type: string) => {
    return type === 'task_completed' 
      ? <CheckCircle className="h-4 w-4 text-green-600" />
      : <Wrench className="h-4 w-4 text-blue-600" />
  }

  const getActivityColor = (type: string) => {
    return type === 'task_completed' 
      ? 'bg-green-50 border-green-200'
      : 'bg-blue-50 border-blue-200'
  }

  const formatTimeAgo = (timestamp: any) => {
    if (!timestamp) return 'Unknown'
    const now = new Date()
    const time = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    const diffHours = Math.floor((now.getTime() - time.getTime()) / (1000 * 60 * 60))
    return diffHours < 24 ? `${diffHours}h ago` : `${Math.floor(diffHours / 24)}d ago`
  }

  return (
    <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-xl">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-xl">Monthly Activity</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {activities.length} this month
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {activities.length > 0 ? (
            <AnimatePresence>
              {activities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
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
                        {activity.metadata?.equipmentName && (
                          <Badge variant="outline" className="text-xs">
                            {activity.metadata.equipmentName}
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
              <p className="text-lg font-medium mb-2">No Activity This Month</p>
              <p className="text-sm text-center">
                Monthly activity will appear here
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}