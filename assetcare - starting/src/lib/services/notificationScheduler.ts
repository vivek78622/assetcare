'use client'

import { NotificationService } from './notificationService'
import { equipmentAPI } from '@/lib/api'

export class NotificationScheduler {
  // Check for overdue maintenance and send notifications
  static async checkOverdueMaintenance(companyId: string) {
    try {
      const equipment = await equipmentAPI.getEquipment(companyId)
      const now = new Date()
      
      for (const eq of equipment) {
        if (eq.nextPMDue && eq.assignedWorkerId) {
          const dueDate = new Date(eq.nextPMDue)
          const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          
          // Send overdue notification
          if (diffDays < 0) {
            await NotificationService.triggerMaintenanceOverdue(companyId, eq)
          }
          // Send due soon notification (3 days before)
          else if (diffDays <= 3) {
            await NotificationService.createNotification({
              userId: eq.assignedWorkerId,
              companyId,
              type: 'urgent',
              title: 'Maintenance Due Soon',
              description: `${eq.name} maintenance due in ${diffDays} days`,
              priority: diffDays <= 1 ? 'high' : 'medium',
              actionUrl: '/worker/equipment',
              metadata: { equipmentId: eq.id, daysUntilDue: diffDays }
            })
          }
        }
      }
    } catch (error) {
      console.error('Error checking overdue maintenance:', error)
    }
  }

  // Send daily summary to managers
  static async sendDailySummary(companyId: string, managerId: string) {
    try {
      const equipment = await equipmentAPI.getEquipment(companyId)
      const overdue = equipment.filter(eq => {
        if (!eq.nextPMDue) return false
        const dueDate = new Date(eq.nextPMDue)
        return dueDate < new Date()
      })

      if (overdue.length > 0) {
        await NotificationService.createNotification({
          userId: managerId,
          companyId,
          type: 'system',
          title: 'Daily Summary',
          description: `${overdue.length} equipment items have overdue maintenance`,
          priority: 'medium',
          actionUrl: '/manager/equipment',
          metadata: { overdueCount: overdue.length }
        })
      }
    } catch (error) {
      console.error('Error sending daily summary:', error)
    }
  }

  // Initialize notification scheduler (call this on app startup)
  static initializeScheduler() {
    // Check every hour for overdue maintenance
    setInterval(() => {
      // This would need to be called for each company
      // In a real app, you'd have a server-side cron job
      console.log('Checking for overdue maintenance...')
    }, 60 * 60 * 1000) // 1 hour
  }
}