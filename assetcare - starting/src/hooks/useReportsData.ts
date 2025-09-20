'use client'

import { useState, useEffect } from 'react'
import { reportsAPI, tasksAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useReportsData = () => {
  const { userProfile } = useAuth()
  const [reports, setReports] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (userProfile?.companyId) {
      loadData()
    } else {
      setLoading(false)
    }
  }, [userProfile?.companyId, userProfile?.uid, userProfile?.role])

  const loadData = async () => {
    if (!userProfile?.companyId) {
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      setError(null)
      
      const [reportsData, tasksData] = await Promise.all([
        reportsAPI.getReports(userProfile.companyId).catch(() => []),
        tasksAPI.getTasks(userProfile.companyId).catch(() => [])
      ])
      
      // Filter data based on user role
      const filteredReports = userProfile.role === 'worker' 
        ? (reportsData || []).filter((r: any) => r.completedBy === userProfile.uid || r.assignedTo === userProfile.uid)
        : (reportsData || [])
      
      const filteredTasks = userProfile.role === 'worker'
        ? (tasksData || []).filter((t: any) => t.assignedTo === userProfile.uid)
        : (tasksData || [])
      
      setReports(filteredReports)
      setTasks(filteredTasks)
    } catch (error) {
      console.error('Failed to load reports data:', error)
      setError('Failed to load reports data')
      setReports([])
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  return { reports, tasks, loading, error, refetch: loadData }
}