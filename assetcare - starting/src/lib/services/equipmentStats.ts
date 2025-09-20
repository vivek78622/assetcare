import { collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface EquipmentStats {
  available: number
  assigned: number
  maintenance: number
  outOfService: number
  total: number
}

export async function getEquipmentStats(companyId: string): Promise<EquipmentStats> {
  try {
    if (!companyId) {
      console.warn('getEquipmentStats called with undefined companyId')
      return {
        available: 0,
        assigned: 0,
        maintenance: 0,
        outOfService: 0,
        total: 0
      }
    }
    
    const equipmentRef = collection(db, 'equipment')
    const q = query(equipmentRef, where('companyId', '==', companyId))
    const snapshot = await getDocs(q)
    
    const stats: EquipmentStats = {
      available: 0,
      assigned: 0,
      maintenance: 0,
      outOfService: 0,
      total: 0
    }
    
    snapshot.docs.forEach(doc => {
      const data = doc.data()
      stats.total++
      
      switch (data.status) {
        case 'available':
          stats.available++
          break
        case 'Active':
          if (data.assignedWorkerId) {
            stats.assigned++
          } else {
            stats.available++
          }
          break
        case 'In Maintenance':
        case 'maintenance':
          stats.maintenance++
          break
        case 'Out of Service':
        case 'retired':
          stats.outOfService++
          break
        default:
          stats.available++
      }
    })
    
    return stats
  } catch (error) {
    console.error('Error fetching equipment stats:', error)
    return {
      available: 0,
      assigned: 0,
      maintenance: 0,
      outOfService: 0,
      total: 0
    }
  }
}