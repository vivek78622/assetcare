'use client'

import { AlertTriangle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { motion, AnimatePresence } from 'framer-motion'

interface Task {
  id: string
  equipmentName: string
  status: 'completed' | 'pending' | 'overdue'
  dueDate: string
}

interface TaskNotificationsProps {
  tasks: Task[]
  onDismiss: (taskId: string) => void
}

export function TaskNotifications({ tasks, onDismiss }: TaskNotificationsProps) {
  const overdueTasks = tasks.filter(task => task.status === 'overdue')

  if (overdueTasks.length === 0) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        className="mb-6"
      >
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-900 mb-2">
                  {overdueTasks.length} Overdue Task{overdueTasks.length > 1 ? 's' : ''}
                </h3>
                <div className="space-y-2">
                  {overdueTasks.map(task => (
                    <div key={task.id} className="flex items-center justify-between bg-white rounded-lg p-3">
                      <div>
                        <p className="font-medium text-gray-900">{task.equipmentName}</p>
                        <p className="text-sm text-gray-600">Due: {task.dueDate}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">Overdue</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDismiss(task.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  )
}