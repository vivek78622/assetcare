'use client'

import { NotificationService } from './notificationService'

export class GlobalNotificationService {
  // Task notifications
  static async notifyTaskAssigned(workerId: string, taskData: any, assignedBy: string) {
    return NotificationService.createNotification({
      userId: workerId,
      companyId: taskData.companyId,
      type: 'task',
      title: 'New Task Assigned',
      description: `${assignedBy} assigned you: ${taskData.taskName}`,
      actionUrl: '/worker/tasks',
      priority: taskData.priority === 'critical' ? 'critical' : 'medium',
      metadata: { taskId: taskData.id, assignedBy }
    })
  }

  static async notifyTaskCompleted(managerId: string, taskData: any, workerName: string) {
    return NotificationService.createNotification({
      userId: managerId,
      companyId: taskData.companyId,
      type: 'task',
      title: 'Task Completed',
      description: `${workerName} completed: ${taskData.taskName}`,
      actionUrl: '/manager/worker-tasks',
      priority: 'low',
      metadata: { taskId: taskData.id, workerName }
    })
  }

  static async notifyTaskOverdue(userId: string, taskData: any) {
    return NotificationService.createNotification({
      userId,
      companyId: taskData.companyId,
      type: 'urgent',
      title: 'Task Overdue',
      description: `Task is overdue: ${taskData.taskName}`,
      actionUrl: '/worker/tasks',
      priority: 'critical',
      metadata: { taskId: taskData.id }
    })
  }

  // Equipment notifications
  static async notifyEquipmentAssigned(workerId: string, equipmentData: any, companyId: string) {
    return NotificationService.createNotification({
      userId: workerId,
      companyId,
      type: 'equipment',
      title: 'Equipment Assigned',
      description: `You've been assigned: ${equipmentData.name}`,
      actionUrl: '/worker/equipment',
      priority: 'medium',
      metadata: { equipmentId: equipmentData.id }
    })
  }

  static async notifyMaintenanceDue(workerId: string, equipmentData: any, companyId: string) {
    return NotificationService.createNotification({
      userId: workerId,
      companyId,
      type: 'urgent',
      title: 'Maintenance Due',
      description: `Maintenance due for: ${equipmentData.name}`,
      actionUrl: '/worker/equipment',
      priority: 'high',
      metadata: { equipmentId: equipmentData.id }
    })
  }

  // Schedule notifications
  static async notifyScheduleCreated(workerId: string, scheduleData: any, companyId: string) {
    return NotificationService.createNotification({
      userId: workerId,
      companyId,
      type: 'schedule',
      title: 'New Schedule',
      description: `New task scheduled: ${scheduleData.taskName}`,
      actionUrl: '/worker/schedule',
      priority: 'medium',
      metadata: { scheduleId: scheduleData.id }
    })
  }

  // Reschedule notifications
  static async notifyRescheduleRequest(managerId: string, requestData: any, workerName: string) {
    return NotificationService.createNotification({
      userId: managerId,
      companyId: requestData.companyId,
      type: 'schedule',
      title: 'Reschedule Request',
      description: `${workerName} requested to reschedule: ${requestData.taskName}`,
      actionUrl: '/manager/reschedule',
      priority: 'medium',
      metadata: { requestId: requestData.id, workerName }
    })
  }

  static async notifyRescheduleResponse(workerId: string, requestData: any, approved: boolean) {
    return NotificationService.createNotification({
      userId: workerId,
      companyId: requestData.companyId,
      type: 'schedule',
      title: `Reschedule ${approved ? 'Approved' : 'Rejected'}`,
      description: `Your reschedule request was ${approved ? 'approved' : 'rejected'}: ${requestData.taskName}`,
      actionUrl: '/worker/reschedule',
      priority: approved ? 'low' : 'medium',
      metadata: { requestId: requestData.id, approved }
    })
  }

  // Worker management notifications
  static async notifyWorkerJoined(managerId: string, workerData: any, companyId: string) {
    return NotificationService.createNotification({
      userId: managerId,
      companyId,
      type: 'system',
      title: 'New Worker Joined',
      description: `${workerData.name} joined your company`,
      actionUrl: '/manager/panel',
      priority: 'low',
      metadata: { workerId: workerData.id }
    })
  }

  // System notifications
  static async notifySystemUpdate(userId: string, companyId: string, message: string) {
    return NotificationService.createNotification({
      userId,
      companyId,
      type: 'system',
      title: 'System Update',
      description: message,
      actionUrl: '/dashboard',
      priority: 'low',
      metadata: {}
    })
  }

  // Bulk notifications for company
  static async notifyAllWorkers(companyId: string, workerIds: string[], notification: any) {
    const promises = workerIds.map(workerId => 
      NotificationService.createNotification({
        ...notification,
        userId: workerId,
        companyId
      })
    )
    return Promise.all(promises)
  }
}