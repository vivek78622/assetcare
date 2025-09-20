import { useState, useEffect } from 'react'
import { equipmentAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'

interface EquipmentStats {
  total: number
  available: number
  assigned: number
  maintenance: number
  outOfService: number
}

export const useEquipmentStats = () => {
  const { userProfile } = useAuth()
  const [stats, setStats] = useState<EquipmentStats>({
    available: 0,
    assigned: 0,
    maintenance: 0,
    outOfService: 0,
    total: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
        setLoading(false)
        return
      }
      
      setLoading(true)
      try {
        const equipmentStats = await equipmentAPI.getEquipmentStats(userProfile.companyId)
        setStats(equipmentStats)
      } catch (error) {
        console.error('Failed to fetch equipment stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [userProfile?.companyId])

  return { stats, loading }
}