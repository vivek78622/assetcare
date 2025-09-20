'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, Clock, AlertTriangle, Calendar, Badge } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCollection } from '@/hooks/useFirestore'
import { where } from 'firebase/firestore'

interface RecentTasksProps {
  companyId: string
}

export function RecentTasks({ companyId }: RecentTasksProps) {
  // Get tasks from last 7 days
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const { data: allTasks, loading } = useCollection(
    'tasks',
    companyId ? [where('companyId', '==', companyId)] : []
  )

  // Filter tasks from last 7 days
  const recentTasks = allTasks?.filter(task => {
    const taskDate = task.updatedAt?.toDate ? task.updatedAt.toDate() : new Date(task.updatedAt)
    return taskDate >= sevenDaysAgo
  }) || []

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'in-progress':
        return <Clock className="h-4 w-4 text-blue-600" />
      case 'overdue':
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      default:
        return <Calendar className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200'
      case 'in-progress':
        return 'bg-blue-50 border-blue-200'
      case 'overdue':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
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
            <div className="p-3 bg-blue-100 rounded-xl">
              <CheckCircle className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-xl">Recent Tasks</span>
          </div>
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs">
            {recentTasks?.length || 0} recent
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {recentTasks?.length > 0 ? (
            <AnimatePresence>
              {recentTasks.slice(0, 15).map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${getStatusColor(task.status)}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getStatusIcon(task.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-semibold text-gray-900 truncate">
                          {task.taskName || task.title || 'Task'}
                        </h4>
                        <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {formatTimeAgo(task.updatedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {task.description || `${task.status} - ${task.equipmentName || 'Equipment'}`}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          by {task.assignedToName || task.assignedTo || 'Worker'}
                        </span>
                        {task.equipmentName && (
                          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground text-xs">
                            {task.equipmentName}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <CheckCircle className="h-16 w-16 mb-4 text-slate-300" />
              <p className="text-lg font-medium mb-2">No Recent Tasks</p>
              <p className="text-sm text-center">
                Tasks will appear here as they are created and updated
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}