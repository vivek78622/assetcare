import { useState, useEffect } from 'react'
import { TaskSubmissionService, TaskSubmission } from '@/lib/services/taskSubmissionService'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useTaskSubmissions = () => {
  const { userProfile } = useAuth()
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userProfile?.companyId || userProfile.role !== 'manager') {
      setLoading(false)
      return
    }

    let unsubscribe: (() => void) | undefined

    try {
      unsubscribe = TaskSubmissionService.subscribeToSubmissions(
        userProfile.companyId,
        (updatedSubmissions) => {
          setSubmissions(updatedSubmissions)
          setLoading(false)
          setError(null)
        }
      )
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [userProfile?.companyId, userProfile?.role])

  const approveTask = async (taskId: string, comment?: string) => {
    if (!userProfile?.uid) {
      throw new Error('User not authenticated')
    }

    const result = await TaskSubmissionService.approveTask(taskId, userProfile.uid, comment)
    if (!result.success) {
      throw new Error(result.error)
    }
    return result
  }

  const rejectTask = async (taskId: string, comment: string) => {
    if (!userProfile?.uid) {
      throw new Error('User not authenticated')
    }

    const result = await TaskSubmissionService.rejectTask(taskId, userProfile.uid, comment)
    if (!result.success) {
      throw new Error(result.error)
    }
    return result
  }

  return {
    submissions,
    loading,
    error,
    approveTask,
    rejectTask
  }
}