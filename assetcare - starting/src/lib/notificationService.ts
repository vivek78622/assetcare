import { notificationsAPI } from '@/lib/api'

export class NotificationService {
  static async createTaskNotification(userId: string, taskData: any, type: 'assigned' | 'completed' | 'overdue') {
    const notifications = {
      assigned: {
        title: 'New Task Assigned',
        message: `You have been assigned: ${taskData.title}`,
        actionUrl: '/worker/tasks'
      },
      completed: {
        title: 'Task Completed',
        message: `Task completed: ${taskData.title}`,
        actionUrl: '/manager/worker-tasks'
      },
      overdue: {
        title: 'Task Overdue',
        message: `Task is overdue: ${taskData.title}`,
        actionUrl: '/manager/worker-tasks'
      }
    }

    return await notificationsAPI.createNotification({
      userId,
      type: 'task',
      ...notifications[type]
    })
  }

  static async createEquipmentNotification(userId: string, equipmentData: any, type: 'assigned' | 'maintenance' | 'alert') {
    const notifications = {
      assigned: {
        title: 'Equipment Assigned',
        message: `Equipment assigned: ${equipmentData.name}`,
        actionUrl: '/worker/equipment'
      },
      maintenance: {
        title: 'Maintenance Due',
        message: `Maintenance due for: ${equipmentData.name}`,
        actionUrl: '/worker/equipment'
      },
      alert: {
        title: 'Equipment Alert',
        message: `Alert for equipment: ${equipmentData.name}`,
        actionUrl: '/manager/equipment'
      }
    }

    return await notificationsAPI.createNotification({
      userId,
      type: 'equipment',
      ...notifications[type]
    })
  }

  static async createScheduleNotification(userId: string, scheduleData: any, type: 'created' | 'updated' | 'reminder') {
    const notifications = {
      created: {
        title: 'Schedule Created',
        message: `New schedule created for ${scheduleData.date}`,
        actionUrl: '/worker/schedule'
      },
      updated: {
        title: 'Schedule Updated',
        message: `Your schedule has been updated`,
        actionUrl: '/worker/schedule'
      },
      reminder: {
        title: 'Schedule Reminder',
        message: `Upcoming task: ${scheduleData.title}`,
        actionUrl: '/worker/schedule'
      }
    }

    return await notificationsAPI.createNotification({
      userId,
      type: 'schedule',
      ...notifications[type]
    })
  }

  static async createSystemNotification(userIds: string[], message: string, title = 'System Notification') {
    const promises = userIds.map(userId => 
      notificationsAPI.createNotification({
        userId,
        type: 'system',
        title,
        message,
        actionUrl: '/dashboard'
      })
    )

    return await Promise.all(promises)
  }

  static async sendBulkNotifications(notifications: Array<{
    userId: string
    type: string
    title: string
    message: string
    actionUrl?: string
  }>) {
    const promises = notifications.map(notification => 
      notificationsAPI.createNotification(notification)
    )

    return await Promise.all(promises)
  }

  static async getNotificationStats(userId: string) {
    try {
      const notifications = await notificationsAPI.getNotifications(userId)
      
      return {
        total: notifications.length,
        unread: notifications.filter((n: any) => !n.read).length,
        byType: notifications.reduce((acc: any, n: any) => {
          acc[n.type] = (acc[n.type] || 0) + 1
          return acc
        }, {}),
        recent: notifications.slice(0, 5)
      }
    } catch (error) {
      console.error('Failed to get notification stats:', error)
      return {
        total: 0,
        unread: 0,
        byType: {},
        recent: []
      }
    }
  }

  static async markAllAsRead(userId: string) {
    try {
      const notifications = await notificationsAPI.getNotifications(userId)
      const unreadNotifications = notifications.filter((n: any) => !n.read)
      
      const promises = unreadNotifications.map((n: any) => 
        notificationsAPI.markAsRead(n.id)
      )
      
      return await Promise.all(promises)
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
      throw error
    }
  }

  static async createMaintenanceReminders(equipmentList: any[]) {
    const reminders = []
    const now = new Date()
    
    for (const equipment of equipmentList) {
      if (!equipment.nextPMDue || !equipment.assignedWorkerId) continue
      
      const dueDate = new Date(equipment.nextPMDue)
      const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      
      // Send reminder 3 days before due date
      if (diffDays === 3) {
        reminders.push({
          userId: equipment.assignedWorkerId,
          type: 'maintenance',
          title: 'Maintenance Reminder',
          message: `Maintenance due in 3 days for ${equipment.name}`,
          actionUrl: '/worker/equipment'
        })
      }
      
      // Send urgent reminder on due date
      if (diffDays === 0) {
        reminders.push({
          userId: equipment.assignedWorkerId,
          type: 'urgent',
          title: 'Maintenance Due Today',
          message: `Maintenance is due today for ${equipment.name}`,
          actionUrl: '/worker/equipment'
        })
      }
      
      // Send overdue notification
      if (diffDays < 0) {
        reminders.push({
          userId: equipment.assignedWorkerId,
          type: 'overdue',
          title: 'Maintenance Overdue',
          message: `Maintenance is overdue for ${equipment.name}`,
          actionUrl: '/worker/equipment'
        })
      }
    }
    
    if (reminders.length > 0) {
      return await this.sendBulkNotifications(reminders)
    }
    
    return []
  }
}