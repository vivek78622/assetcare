'use client'

import { NotificationService } from '@/lib/services/notificationService'
import { useAuth } from '@/context/FirebaseAuthContext'

export const useNotificationTriggers = () => {
  const { userProfile } = useAuth()

  const triggerTaskAssigned = async (workerId: string, taskData: any) => {
    if (!userProfile?.companyId) return
    
    await NotificationService.triggerTaskAssigned(workerId, userProfile.companyId, taskData)
  }

  const triggerTaskCompleted = async (managerId: string, taskData: any, workerName: string) => {
    if (!userProfile?.companyId) return
    
    await NotificationService.triggerTaskCompleted(managerId, userProfile.companyId, taskData, workerName)
  }

  const triggerEquipmentAlert = async (equipmentData: any) => {
    if (!userProfile?.companyId) return
    
    await NotificationService.triggerEquipmentAlert(userProfile.companyId, equipmentData)
  }

  const triggerMaintenanceOverdue = async (equipmentData: any) => {
    if (!userProfile?.companyId) return
    
    await NotificationService.triggerMaintenanceOverdue(userProfile.companyId, equipmentData)
  }

  const triggerRescheduleRequest = async (managerId: string, requestData: any, workerName: string) => {
    if (!userProfile?.companyId) return
    
    await NotificationService.triggerRescheduleRequest(managerId, userProfile.companyId, requestData, workerName)
  }

  const triggerWorkerJoined = async (managerId: string, workerData: any) => {
    if (!userProfile?.companyId) return
    
    await NotificationService.createNotification({
      userId: managerId,
      companyId: userProfile.companyId,
      type: 'system',
      title: 'New Worker Joined',
      description: `${workerData.name} joined your company`,
      priority: 'low',
      actionUrl: '/manager/panel',
      metadata: { workerId: workerData.id }
    })
  }

  const triggerSystemAlert = async (title: string, description: string, priority: 'low' | 'medium' | 'high' | 'critical' = 'medium') => {
    if (!userProfile?.companyId) return
    
    await NotificationService.createNotification({
      userId: 'all-managers',
      companyId: userProfile.companyId,
      type: 'system',
      title,
      description,
      priority,
      actionUrl: '/manager'
    })
  }

  return {
    triggerTaskAssigned,
    triggerTaskCompleted,
    triggerEquipmentAlert,
    triggerMaintenanceOverdue,
    triggerRescheduleRequest,
    triggerWorkerJoined,
    triggerSystemAlert
  }
}