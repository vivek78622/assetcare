import { useState, useEffect } from 'react'
import { equipmentAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useEquipment = () => {
  const [equipment, setEquipment] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { userProfile } = useAuth()

  useEffect(() => {
    if (userProfile?.companyId && userProfile.companyId !== 'undefined') {
      loadEquipment()
    } else {
      setLoading(false)
    }
  }, [userProfile?.companyId])

  const loadEquipment = async () => {
    if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const data = await equipmentAPI.getEquipment(userProfile.companyId)
      setEquipment(data)
    } catch (error) {
      console.error('Failed to load equipment:', error)
    } finally {
      setLoading(false)
    }
  }

  const assignWorker = async (equipmentId: string, workerId: string) => {
    try {
      const result = await equipmentAPI.assignWorker(equipmentId, workerId)
      if (result.success) {
        await loadEquipment()
      }
      return result
    } catch (error) {
      return { success: false, error: 'Failed to assign worker' }
    }
  }

  const unassignWorker = async (equipmentId: string) => {
    try {
      const result = await equipmentAPI.updateEquipment(equipmentId, {
        assignedWorkerId: null,
        status: 'available'
      })
      if (result.success) {
        await loadEquipment()
      }
      return result
    } catch (error) {
      return { success: false, error: 'Failed to unassign worker' }
    }
  }

  return {
    equipment,
    loading,
    assignWorker,
    unassignWorker,
    refresh: loadEquipment
  }
}