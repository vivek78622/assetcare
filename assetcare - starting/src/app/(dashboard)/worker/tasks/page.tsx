'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { CheckSquare, Clock, AlertTriangle, Play, Pause, Check, Calendar, ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/context/FirebaseAuthContext'
import { TaskService, PMTask } from '@/lib/services/taskService'
import { TaskExecutionModal } from '@/components/tasks/TaskExecutionModal'
import { toast } from '@/lib/utils'

export default function WorkerTasksPage() {
  const { userProfile } = useAuth()
  const [tasks, setTasks] = useState<PMTask[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTask, setSelectedTask] = useState<PMTask | null>(null)
  const [showExecutionModal, setShowExecutionModal] = useState(false)

  useEffect(() => {
    if (userProfile?.uid) {
      const unsubscribe = TaskService.subscribeToWorkerTasks(
        userProfile.uid,
        (updatedTasks) => {
          setTasks(updatedTasks)
          setLoading(false)
        }
      )

      return () => unsubscribe()
    }
  }, [userProfile?.uid])

  const safeToDate = (date: any): Date => {
    if (!date) return new Date()
    if (date.toDate) return date.toDate()
    if (date instanceof Date) return date
    return new Date(date)
  }

  const getTasksByDay = () => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const isDateEqual = (date1: Date, date2: Date) => {
      return date1.toDateString() === date2.toDateString()
    }

    return {
      yesterday: tasks.filter(task => {
        const taskDate = safeToDate(task.dueDate)
        return isDateEqual(taskDate, yesterday)
      }),
      today: tasks.filter(task => {
        const taskDate = safeToDate(task.dueDate)
        return isDateEqual(taskDate, today)
      }),
      tomorrow: tasks.filter(task => {
        const taskDate = safeToDate(task.dueDate)
        return isDateEqual(taskDate, tomorrow)
      })
    }
  }

  const getTaskMetrics = () => {
    const dayTasks = getTasksByDay()
    const allDayTasks = [...dayTasks.yesterday, ...dayTasks.today, ...dayTasks.tomorrow]
    
    return {
      total: allDayTasks.length,
      notStarted: allDayTasks.filter(t => t.status === 'not-started').length,
      inProgress: allDayTasks.filter(t => t.status === 'in-progress').length,
      completed: allDayTasks.filter(t => t.status === 'completed').length,
      overdue: allDayTasks.filter(t => t.status === 'overdue').length
    }
  }

  const handleStatusUpdate = async (taskId: string, status: PMTask['status'], progress?: number) => {
    if (!userProfile?.uid) return

    try {
      const updates: any = { status }
      if (progress !== undefined) updates.progress = progress
      if (status === 'completed') {
        updates.progress = 100
        updates.completionDate = new Date()
      }

      const result = await TaskService.updateTask(taskId, updates, userProfile.uid)
      if (result.success) {
        toast.success(`Task ${status.replace('-', ' ')}`)
      } else {
        toast.error(result.error || 'Failed to update task')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update task')
    }
  }

  const handleTaskClick = (task: PMTask) => {
    setSelectedTask(task)
    setShowExecutionModal(true)
  }

  const handleTaskSubmission = async (data: any) => {
    if (!selectedTask || !userProfile?.uid) return

    try {
      // Use the new TaskService.submitTask method
      const result = await TaskService.submitTask(selectedTask.id!, {
        checklist: data.checklist,
        photos: data.photos,
        remark: data.remark,
        attachments: data.attachments
      }, userProfile.uid)
      
      if (result.success) {
        toast.success('Task submitted for manager review')
        setShowExecutionModal(false)
        setSelectedTask(null)
      } else {
        throw new Error(result.error)
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit task')
    }
  }

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800',
      high: 'bg-orange-100 text-orange-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    }
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusColor = (status: string) => {
    const colors = {
      'not-started': 'bg-gray-100 text-gray-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const metrics = getTaskMetrics()

  const taskForModal = useMemo(() => selectedTask ? {
    id: selectedTask.id!,
    taskName: selectedTask.taskName,
    equipment: selectedTask.equipment,
    dueDate: safeToDate(selectedTask.dueDate),
    priority: selectedTask.priority,
    checklist: selectedTask.checklist || selectedTask.checklistSteps || [],
    checklistSteps: selectedTask.checklistSteps || selectedTask.checklist || [],
    tools: selectedTask.tools || '',
    safetyInstructions: selectedTask.safetyInstructions || '',
    attachments: selectedTask.attachments || [],
    requirePhoto: selectedTask.requirePhoto || false,
    requireRemark: selectedTask.requireRemark || false
  } : null, [selectedTask])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
        <p className="text-gray-600">Tasks for yesterday, today, and tomorrow</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <CheckSquare className="h-5 w-5 text-slate-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{metrics.total}</p>
                  <p className="text-sm text-gray-600">Total Tasks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Clock className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{metrics.notStarted}</p>
                  <p className="text-sm text-gray-600">Not Started</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Play className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{metrics.inProgress}</p>
                  <p className="text-sm text-gray-600">In Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Check className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{metrics.completed}</p>
                  <p className="text-sm text-gray-600">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{metrics.overdue}</p>
                  <p className="text-sm text-gray-600">Overdue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tasks by Day */}
      {(() => {
        const dayTasks = getTasksByDay()
        const days = [
          { key: 'yesterday', label: 'Yesterday', tasks: dayTasks.yesterday, color: 'text-gray-600' },
          { key: 'today', label: 'Today', tasks: dayTasks.today, color: 'text-blue-600' },
          { key: 'tomorrow', label: 'Tomorrow', tasks: dayTasks.tomorrow, color: 'text-green-600' }
        ]

        return (
          <div className="space-y-8">
            {days.map((day, dayIndex) => (
              <motion.div
                key={day.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: dayIndex * 0.2 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-3">
                  <h2 className={`text-2xl font-bold ${day.color}`}>{day.label}</h2>
                  <Badge variant="secondary" className="text-sm">
                    {day.tasks.length} task{day.tasks.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
                
                {day.tasks.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {day.tasks.map((task, index) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (dayIndex * 0.2) + (index * 0.1) }}
                      >
                        <Card className="hover:shadow-md transition-shadow">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="text-lg">{task.taskName}</CardTitle>
                                <p className="text-sm text-gray-500">{task.equipment}</p>
                              </div>
                              <Badge className={getPriorityColor(task.priority)}>
                                {task.priority.toUpperCase()}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                              <Badge className={getStatusColor(task.status)}>
                                {task.status.replace('-', ' ').toUpperCase()}
                              </Badge>
                              <div className="flex items-center gap-1 text-sm text-gray-500">
                                <Calendar className="h-4 w-4" />
                                {safeToDate(task.dueDate).toLocaleDateString()}
                              </div>
                            </div>

                            {task.status === 'in-progress' && (
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span>Progress</span>
                                  <span>{task.progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${task.progress}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleTaskClick(task)}
                                className="flex-1"
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View Details
                              </Button>
                              
                              {task.status === 'not-started' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleStatusUpdate(task.id!, 'in-progress', 0)}
                                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                                >
                                  <Play className="h-3 w-3 mr-1" />
                                  Start
                                </Button>
                              )}
                              
                              {task.status === 'in-progress' && (
                                <Button 
                                  size="sm"
                                  onClick={() => handleTaskClick(task)}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  <Check className="h-3 w-3 mr-1" />
                                  Complete
                                </Button>
                              )}
                              
                              {task.status === 'overdue' && (
                                <Button 
                                  size="sm" 
                                  onClick={() => handleTaskClick(task)}
                                  className="flex-1 bg-red-600 hover:bg-red-700"
                                >
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  Complete Now
                                </Button>
                              )}
                              
                              {task.status === 'completed' && (
                                <div className="flex-1 text-center text-sm text-green-600 font-medium py-2">
                                  <Check className="h-4 w-4 inline mr-1" />
                                  Completed
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <Card className="border-dashed border-2 border-gray-200">
                    <CardContent className="p-8 text-center">
                      <Calendar className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">No tasks scheduled for {day.label.toLowerCase()}</p>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            ))}
          </div>
        )
      })()}

      {(() => {
        const dayTasks = getTasksByDay()
        const totalDayTasks = dayTasks.yesterday.length + dayTasks.today.length + dayTasks.tomorrow.length
        
        return totalDayTasks === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks for the next 3 days</h3>
            <p className="text-gray-600">You don't have any tasks scheduled for yesterday, today, or tomorrow.</p>
          </motion.div>
        )
      })()}

      {/* Task Execution Modal */}
      <TaskExecutionModal
        open={showExecutionModal}
        onClose={() => setShowExecutionModal(false)}
        task={taskForModal}
        onSubmit={handleTaskSubmission}
      />
    </div>
  )
}