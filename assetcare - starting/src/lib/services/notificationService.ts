'use client'

import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  doc, 
  serverTimestamp,
  Timestamp,
  deleteDoc,
  writeBatch,
  getDocs
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface Notification {
  id: string
  userId: string
  companyId: string
  type: 'task' | 'equipment' | 'urgent' | 'schedule' | 'system'
  title: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  isRead: boolean
  actionUrl?: string
  metadata?: any
  timestamp: Timestamp
  createdAt: Timestamp
}

export class NotificationService {
  // Create notification
  static async createNotification(data: {
    userId: string
    companyId: string
    type: string
    title: string
    description: string
    priority?: 'low' | 'medium' | 'high' | 'critical'
    actionUrl?: string
    metadata?: any
  }) {
    try {
      const notification = {
        ...data,
        priority: data.priority || 'medium',
        isRead: false,
        timestamp: serverTimestamp(),
        createdAt: serverTimestamp()
      }

      const docRef = await addDoc(collection(db, 'notifications'), notification)
      
      // Also create for all managers if it's a critical notification
      if (data.priority === 'critical') {
        await this.notifyAllManagers(data.companyId, notification)
      }

      return { success: true, id: docRef.id }
    } catch (error) {
      console.error('Error creating notification:', error)
      return { success: false, error: 'Failed to create notification' }
    }
  }

  // Notify all managers in company
  static async notifyAllManagers(companyId: string, notificationData: any) {
    try {
      const managersQuery = query(
        collection(db, 'users'),
        where('companyId', '==', companyId),
        where('role', '==', 'manager')
      )
      
      const managersSnapshot = await getDocs(managersQuery)
      const batch = writeBatch(db)
      
      managersSnapshot.docs.forEach(managerDoc => {
        const notificationRef = doc(collection(db, 'notifications'))
        batch.set(notificationRef, {
          ...notificationData,
          userId: managerDoc.id,
          timestamp: serverTimestamp(),
          createdAt: serverTimestamp()
        })
      })
      
      await batch.commit()
    } catch (error) {
      console.error('Error notifying managers:', error)
    }
  }

  // Subscribe to user notifications
  static subscribeToUserNotifications(
    userId: string,
    companyId: string,
    callback: (notifications: Notification[]) => void
  ) {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('companyId', '==', companyId)
    )

    return onSnapshot(q, (snapshot) => {
      const notifications = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[]
      
      // Sort in memory instead of using orderBy
      notifications.sort((a, b) => {
        const aTime = a.timestamp?.toMillis?.() || 0
        const bTime = b.timestamp?.toMillis?.() || 0
        return bTime - aTime
      })
      
      if (typeof callback === 'function') {
        callback(notifications)
      }
    })
  }

  // Mark as read
  static async markAsRead(notificationId: string) {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        isRead: true
      })
      return { success: true }
    } catch (error) {
      console.error('Error marking as read:', error)
      return { success: false }
    }
  }

  // Mark all as read
  static async markAllAsRead(userId: string, companyId: string) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        where('companyId', '==', companyId)
      )
      
      const snapshot = await getDocs(q)
      const batch = writeBatch(db)
      
      snapshot.docs.forEach(docSnapshot => {
        const data = docSnapshot.data()
        if (!data.isRead) {
          batch.update(docSnapshot.ref, { isRead: true })
        }
      })
      
      await batch.commit()
      return { success: true }
    } catch (error) {
      console.error('Error marking all as read:', error)
      return { success: false }
    }
  }

  // Delete notification
  static async deleteNotification(notificationId: string) {
    try {
      await deleteDoc(doc(db, 'notifications', notificationId))
      return { success: true }
    } catch (error) {
      console.error('Error deleting notification:', error)
      return { success: false }
    }
  }

  // Clear all notifications
  static async clearAllNotifications(userId: string, companyId: string) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId)
      )
      
      const snapshot = await getDocs(q)
      const batch = writeBatch(db)
      
      snapshot.docs.forEach(docSnapshot => {
        const data = docSnapshot.data()
        if (data.companyId === companyId) {
          batch.delete(docSnapshot.ref)
        }
      })
      
      await batch.commit()
      return { success: true }
    } catch (error) {
      console.error('Error clearing notifications:', error)
      return { success: false }
    }
  }

  // Trigger specific notifications
  static async triggerTaskAssigned(workerId: string, companyId: string, taskData: any) {
    return await this.createNotification({
      userId: workerId,
      companyId,
      type: 'task',
      title: 'New Task Assigned',
      description: `You have been assigned: ${taskData.taskName}`,
      priority: taskData.priority === 'critical' ? 'critical' : 'medium',
      actionUrl: '/worker/tasks',
      metadata: { taskId: taskData.id }
    })
  }

  static async triggerTaskCompleted(managerId: string, companyId: string, taskData: any, workerName: string) {
    return await this.createNotification({
      userId: managerId,
      companyId,
      type: 'task',
      title: 'Task Completed',
      description: `${workerName} completed: ${taskData.taskName}`,
      priority: 'low',
      actionUrl: '/manager/worker-tasks',
      metadata: { taskId: taskData.id, workerName }
    })
  }

  static async triggerEquipmentAlert(companyId: string, equipmentData: any) {
    return await this.createNotification({
      userId: 'all-managers',
      companyId,
      type: 'urgent',
      title: 'Equipment Alert',
      description: `${equipmentData.name} requires immediate attention`,
      priority: 'critical',
      actionUrl: '/manager/equipment',
      metadata: { equipmentId: equipmentData.id }
    })
  }

  static async triggerMaintenanceOverdue(companyId: string, equipmentData: any) {
    return await this.createNotification({
      userId: 'all-managers',
      companyId,
      type: 'urgent',
      title: 'Maintenance Overdue',
      description: `${equipmentData.name} maintenance is overdue`,
      priority: 'high',
      actionUrl: '/manager/equipment',
      metadata: { equipmentId: equipmentData.id }
    })
  }

  static async triggerRescheduleRequest(managerId: string, companyId: string, requestData: any, workerName: string) {
    return await this.createNotification({
      userId: managerId,
      companyId,
      type: 'schedule',
      title: 'Reschedule Request',
      description: `${workerName} requested to reschedule: ${requestData.taskName}`,
      priority: 'medium',
      actionUrl: '/manager/reschedule',
      metadata: { requestId: requestData.id, workerName }
    })
  }
}