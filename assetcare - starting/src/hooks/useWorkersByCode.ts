import { useState, useEffect } from 'react'
import { getWorkersByJoinCode } from '../../firebase/auth/getWorkersByJoinCode'

export const useWorkersByCode = (joinCode: string | null) => {
  const [workers, setWorkers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const refetch = async () => {
    if (!joinCode) return
    
    setLoading(true)
    try {
      const result = await getWorkersByJoinCode(joinCode)
      if (result.success) {
        setWorkers(result.workers)
      }
    } catch (error) {
      console.error('Failed to fetch workers:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refetch()
  }, [joinCode])

  return { workers, loading, refetch }
}