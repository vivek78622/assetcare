import { useState, useEffect } from 'react'
import { TaskService, PMTask } from '@/lib/services/taskService'
// import { TemplateService, PMTemplate } from '@/lib/services/templateService'
import { useAuth } from '@/context/FirebaseAuthContext'

interface TaskFilters {
  assignedTo?: string
  status?: string
  priority?: string
  equipment?: string
}

export const usePMTasks = (filters?: TaskFilters) => {
  const { userProfile } = useAuth()
  const [tasks, setTasks] = useState<PMTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userProfile?.uid || !userProfile?.companyId) {
      setLoading(false)
      return
    }

    let unsubscribe: (() => void) | undefined

    const loadTasks = async () => {
      try {
        if (userProfile.role === 'manager') {
          unsubscribe = TaskService.subscribeToTasks(
            userProfile.companyId,
            (updatedTasks) => {
              setTasks(updatedTasks)
              setError(null)
            },
            filters
          )
        } else if (userProfile.role === 'worker') {
          unsubscribe = TaskService.subscribeToWorkerTasks(
            userProfile.uid,
            (updatedTasks) => {
              setTasks(updatedTasks)
              setError(null)
            }
          )
        }
        setLoading(false)
      } catch (err: any) {
        setError(err.message)
        setLoading(false)
      }
    }

    loadTasks()

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [userProfile?.uid, userProfile?.companyId, userProfile?.role, JSON.stringify(filters)])

  const createTask = async (taskData: any) => {
    if (!userProfile?.uid || !userProfile?.companyId) {
      throw new Error('User not authenticated')
    }

    const result = await TaskService.createTask(userProfile.uid, userProfile.companyId, {
      ...taskData,
      assignedByName: `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim()
    })
    if (!result.success) {
      throw new Error(result.error)
    }
    return result
  }

  const updateTaskStatus = async (taskId: string, status: PMTask['status'], workerRemarks?: string, photoEvidence?: string[]) => {
    if (!userProfile?.uid) {
      throw new Error('User not authenticated')
    }

    const result = await TaskService.updateTask(taskId, { status, remarks: workerRemarks }, userProfile.uid)
    if (!result.success) {
      throw new Error(result.error)
    }
    return result
  }

  const updateTask = async (taskId: string, updates: any) => {
    if (!userProfile?.uid) {
      throw new Error('User not authenticated')
    }

    const result = await TaskService.updateTask(taskId, updates, userProfile.uid)
    if (!result.success) {
      throw new Error(result.error)
    }
    return result
  }

  const deleteTask = async (taskId: string) => {
    if (!userProfile?.uid) {
      throw new Error('User not authenticated')
    }

    const result = await TaskService.deleteTask(taskId, userProfile.uid)
    if (!result.success) {
      throw new Error(result.error)
    }
    return result
  }

  const markComplete = async (taskId: string, remarks?: string, photoEvidence?: string[]) => {
    return await updateTaskStatus(taskId, 'completed', remarks, photoEvidence)
  }

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    markComplete
  }
}

export type { PMTask }

// Template hooks
export const usePMTemplates = () => {
  const { userProfile } = useAuth()
  const [templates, setTemplates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(false)
  }, [userProfile?.companyId])

  const createTemplate = async (templateData: any) => {
    if (!userProfile?.companyId) throw new Error('No company ID')
    throw new Error('Failed to create task')
  }

  const updateTemplate = async (templateId: string, templateData: any) => {
    return { success: true }
  }

  const deleteTemplate = async (templateId: string) => {
    return { success: true }
  }

  return {
    templates,
    loading,
    createTemplate,
    updateTemplate,
    deleteTemplate
  }
}