import { useState, useEffect } from 'react'
import { ReportService, Report, ReportFilters } from '@/lib/reportService'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useReports = (filters: ReportFilters = {}) => {
  const { userProfile } = useAuth()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userProfile?.uid) {
      setLoading(false)
      return
    }

    let unsubscribe: (() => void) | undefined

    const loadReports = async () => {
      try {
        setLoading(true)
        setError(null)

        if (userProfile.role === 'manager' && userProfile.companyId) {
          // Manager sees all company reports
          try {
            unsubscribe = ReportService.subscribeToCompanyReports(
              userProfile.companyId,
              (updatedReports) => {
                setReports(updatedReports || [])
                setLoading(false)
              },
              filters
            )
          } catch (subscribeError) {
            // Fallback to one-time fetch if subscription fails
            const companyReports = await ReportService.getCompanyReports(userProfile.companyId, filters)
            setReports(companyReports || [])
            setLoading(false)
          }
        } else if (userProfile.role === 'worker') {
          // Worker sees only their own reports
          const workerReports = await ReportService.getWorkerReports(userProfile.uid, filters)
          setReports(workerReports || [])
          setLoading(false)
        } else {
          setReports([])
          setLoading(false)
        }
      } catch (err: any) {
        console.error('Error loading reports:', err)
        setError(err.message || 'Failed to load reports')
        setReports([])
        setLoading(false)
      }
    }

    loadReports()

    return () => {
      if (unsubscribe) {
        try {
          unsubscribe()
        } catch (error) {
          console.error('Error unsubscribing:', error)
        }
      }
    }
  }, [userProfile?.uid, userProfile?.companyId, userProfile?.role, JSON.stringify(filters)])

  const logCompletion = async (
    taskId: string,
    taskName: string,
    equipmentId: string,
    equipmentName: string,
    assignedTo: string,
    remarks: string = '',
    rescheduleReason?: string
  ) => {
    if (!userProfile?.uid || !userProfile?.companyId) {
      throw new Error('User not authenticated')
    }

    const result = await ReportService.logTaskCompletion(
      taskId,
      taskName,
      equipmentId,
      equipmentName,
      assignedTo,
      userProfile.uid,
      userProfile.companyId,
      remarks,
      rescheduleReason
    )

    if (!result.success) {
      throw new Error(result.error)
    }

    return result
  }

  const exportReports = async (format: 'csv' | 'json') => {
    if (!userProfile?.companyId) {
      throw new Error('Company not found')
    }

    try {
      return await ReportService.exportReports(userProfile.companyId, format, filters)
    } catch (error) {
      console.error('Export failed:', error)
      throw new Error('Failed to export reports')
    }
  }

  return {
    reports,
    loading,
    error,
    logCompletion,
    exportReports
  }
}