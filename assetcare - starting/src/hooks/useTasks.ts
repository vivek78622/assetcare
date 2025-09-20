import { useState, useEffect } from 'react'
import { tasksAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useTasks = () => {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { userProfile } = useAuth()

  useEffect(() => {
    if (userProfile?.companyId && userProfile.companyId !== 'undefined') {
      loadTasks()
    } else {
      setLoading(false)
    }
  }, [userProfile?.companyId])

  const loadTasks = async () => {
    if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const data = await tasksAPI.getTasks(userProfile.companyId)
      setTasks(data)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const createTask = async (taskData: any) => {
    try {
      if (!userProfile?.companyId) {
        return { success: false, error: 'Company ID not found' }
      }
      
      const result = await tasksAPI.createTask({
        ...taskData,
        companyId: userProfile.companyId
      })
      if (result.success) {
        await loadTasks()
      }
      return result
    } catch (error) {
      return { success: false, error: 'Failed to create task' }
    }
  }

  const updateTask = async (taskId: string, data: any) => {
    try {
      const result = await tasksAPI.updateTask(taskId, data)
      if (result.success) {
        await loadTasks()
      }
      return result
    } catch (error) {
      return { success: false, error: 'Failed to update task' }
    }
  }

  return {
    tasks,
    loading,
    createTask,
    updateTask,
    refresh: loadTasks
  }
}