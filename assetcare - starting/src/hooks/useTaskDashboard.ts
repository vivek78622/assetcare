import { useState, useEffect } from 'react'
import { TaskService, PMTask } from '@/lib/services/taskService'
import { useAuth } from '@/context/FirebaseAuthContext'

export interface TaskMetrics {
  total: number
  notStarted: number
  inProgress: number
  completed: number
  overdue: number
  activeWorkers: number
  completionRate: number
}

export const useTaskDashboard = () => {
  const { userProfile } = useAuth()
  const [tasks, setTasks] = useState<PMTask[]>([])
  const [metrics, setMetrics] = useState<TaskMetrics>({
    total: 0,
    notStarted: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    activeWorkers: 0,
    completionRate: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userProfile?.companyId || userProfile.role !== 'manager') {
      setLoading(false)
      return
    }

    const unsubscribe = TaskService.subscribeToTasks(
      userProfile.companyId,
      (updatedTasks) => {
        setTasks(updatedTasks)
        setMetrics(TaskService.getTaskStats(updatedTasks))
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [userProfile?.companyId, userProfile?.role])

  return {
    tasks,
    metrics,
    loading
  }
}