import { equipmentAPI, workersAPI, notificationsAPI } from '@/lib/api'

export class EquipmentService {
  static async createEquipment(data: any) {
    try {
      if (!data.companyId || data.companyId === 'undefined' || data.companyId === 'null') {
        throw new Error('Company ID is required')
      }
      
      const result = await equipmentAPI.createEquipment(data)
      
      // Create notification for equipment creation
      if (result.success) {
        await notificationsAPI.createNotification({
          userId: data.managerId || 'system',
          type: 'equipment',
          title: 'New Equipment Added',
          message: `Equipment ${data.name} has been added to the system`,
          actionUrl: '/manager/equipment'
        })
      }
      
      return result
    } catch (error) {
      console.error('Failed to create equipment:', error)
      throw error
    }
  }

  static async assignWorker(equipmentId: string, workerId: string) {
    try {
      const result = await equipmentAPI.assignWorker(equipmentId, workerId)
      
      if (result.success) {
        // Notify worker about assignment
        await notificationsAPI.createNotification({
          userId: workerId,
          type: 'assignment',
          title: 'Equipment Assigned',
          message: 'New equipment has been assigned to you',
          actionUrl: '/worker/equipment'
        })
      }
      
      return result
    } catch (error) {
      console.error('Failed to assign worker:', error)
      throw error
    }
  }

  static async getEquipmentStats(companyId: string) {
    try {
      return await equipmentAPI.getEquipmentStats(companyId)
    } catch (error) {
      console.error('Failed to get equipment stats:', error)
      throw error
    }
  }

  static async unassignWorker(equipmentId: string) {
    try {
      const result = await equipmentAPI.unassignWorker(equipmentId)
      
      if (result.success) {
        // Create notification for unassignment
        await notificationsAPI.createNotification({
          userId: 'system',
          type: 'assignment',
          title: 'Equipment Unassigned',
          message: 'Equipment has been unassigned from worker',
          actionUrl: '/manager/equipment'
        })
      }
      
      return result
    } catch (error) {
      console.error('Failed to unassign worker:', error)
      throw error
    }
  }

  static async getWorkerEquipment(workerId: string) {
    try {
      return await equipmentAPI.getWorkerEquipment(workerId)
    } catch (error) {
      console.error('Failed to get worker equipment:', error)
      throw error
    }
  }

  static async getMaintenanceSchedule(companyId: string) {
    try {
      const equipment = await equipmentAPI.getEquipment(companyId)
      
      const schedule = equipment
        .filter((e: any) => e.nextPMDue)
        .map((e: any) => ({
          id: e.id,
          name: e.name,
          location: e.location,
          nextPMDue: e.nextPMDue,
          frequency: e.pmFrequency,
          assignedWorker: e.assignedWorkerId,
          priority: this.calculatePriority(e.nextPMDue)
        }))
        .sort((a, b) => new Date(a.nextPMDue).getTime() - new Date(b.nextPMDue).getTime())
      
      return schedule
    } catch (error) {
      console.error('Failed to get maintenance schedule:', error)
      throw error
    }
  }

  static calculatePriority(dueDate: string) {
    const now = new Date()
    const due = new Date(dueDate)
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'overdue'
    if (diffDays <= 1) return 'critical'
    if (diffDays <= 3) return 'high'
    if (diffDays <= 7) return 'medium'
    return 'low'
  }
}