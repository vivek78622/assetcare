import { useState, useEffect } from 'react'
import { RescheduleService, RescheduleRequest } from '@/lib/services/rescheduleService'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useRescheduleRequests = () => {
  const { userProfile } = useAuth()
  const [requests, setRequests] = useState<RescheduleRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userProfile?.uid || !userProfile?.companyId) {
      setLoading(false)
      return
    }

    let unsubscribe: (() => void) | undefined

    if (userProfile.role === 'manager') {
      unsubscribe = RescheduleService.subscribeToManagerRequests(
        userProfile.companyId,
        (updatedRequests) => {
          setRequests(updatedRequests)
          setLoading(false)
        }
      )
    } else if (userProfile.role === 'worker') {
      unsubscribe = RescheduleService.subscribeToWorkerRequests(
        userProfile.uid,
        (updatedRequests) => {
          setRequests(updatedRequests)
          setLoading(false)
        }
      )
    }

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [userProfile?.uid, userProfile?.companyId, userProfile?.role])

  const createRequest = async (data: any) => {
    if (!userProfile?.uid || !userProfile?.companyId) {
      throw new Error('User not authenticated')
    }

    const result = await RescheduleService.createRescheduleRequest(
      userProfile.uid,
      userProfile.companyId,
      data
    )

    if (!result.success) {
      throw new Error(result.error)
    }

    return result
  }

  const updateStatus = async (requestId: string, status: 'approved' | 'declined', remarks?: string) => {
    if (!userProfile?.uid) {
      throw new Error('User not authenticated')
    }

    const result = await RescheduleService.updateRequestStatus(
      userProfile.uid,
      requestId,
      status,
      remarks
    )

    if (!result.success) {
      throw new Error(result.error)
    }

    return result
  }

  return {
    requests,
    loading,
    createRequest,
    updateStatus
  }
}