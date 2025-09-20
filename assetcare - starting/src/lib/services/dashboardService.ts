'use client'

import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface DashboardMetrics {
  totalEquipment: number
  pendingTasks: number
  completedTasks: number
  activeWorkers: number
  rescheduleRequests: number
  completionRate: number
  avgResponseTime: number
}

export interface ActivityItem {
  id: string
  type: 'task_completed' | 'task_assigned' | 'equipment_added' | 'worker_joined' | 'reschedule_request'
  title: string
  description: string
  user: string
  timestamp: any
  metadata?: any
}

export class DashboardService {
  
  // Subscribe to real-time dashboard metrics
  static subscribeToMetrics(companyId: string, callback: (metrics: DashboardMetrics) => void) {
    if (!companyId) return () => {}

    const unsubscribers: (() => void)[] = []
    let metrics: Partial<DashboardMetrics> = {}

    // Equipment count
    const equipmentQuery = query(
      collection(db, 'equipment'),
      where('companyId', '==', companyId)
    )
    
    const equipmentUnsub = onSnapshot(equipmentQuery, (snapshot) => {
      metrics.totalEquipment = snapshot.size
      callback(metrics as DashboardMetrics)
    })
    unsubscribers.push(equipmentUnsub)

    // Tasks metrics
    const tasksQuery = query(
      collection(db, 'tasks'),
      where('companyId', '==', companyId)
    )
    
    const tasksUnsub = onSnapshot(tasksQuery, (snapshot) => {
      const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      metrics.pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length
      metrics.completedTasks = tasks.filter(t => t.status === 'completed').length
      metrics.completionRate = tasks.length > 0 ? Math.round((metrics.completedTasks / tasks.length) * 100) : 0
      callback(metrics as DashboardMetrics)
    })
    unsubscribers.push(tasksUnsub)

    // Workers count
    const workersQuery = query(
      collection(db, 'users'),
      where('companyId', '==', companyId),
      where('role', '==', 'worker')
    )
    
    const workersUnsub = onSnapshot(workersQuery, (snapshot) => {
      metrics.activeWorkers = snapshot.docs.filter(doc => doc.data().isActive !== false).length
      callback(metrics as DashboardMetrics)
    })
    unsubscribers.push(workersUnsub)

    // Reschedule requests
    const rescheduleQuery = query(
      collection(db, 'rescheduleRequests'),
      where('companyId', '==', companyId),
      where('status', '==', 'pending')
    )
    
    const rescheduleUnsub = onSnapshot(rescheduleQuery, (snapshot) => {
      metrics.rescheduleRequests = snapshot.size
      callback(metrics as DashboardMetrics)
    })
    unsubscribers.push(rescheduleUnsub)

    // Return cleanup function
    return () => {
      unsubscribers.forEach(unsub => unsub())
    }
  }

  // Subscribe to real-time activity feed
  static subscribeToActivity(companyId: string, callback: (activities: ActivityItem[]) => void) {
    if (!companyId) return () => {}

    const activities: ActivityItem[] = []
    const unsubscribers: (() => void)[] = []

    // Recent tasks activity
    const tasksQuery = query(
      collection(db, 'tasks'),
      where('companyId', '==', companyId),
      orderBy('updatedAt', 'desc'),
      limit(20)
    )
    
    const tasksUnsub = onSnapshot(tasksQuery, (snapshot) => {
      const taskActivities: ActivityItem[] = []
      
      snapshot.docs.forEach(doc => {
        const task = { id: doc.id, ...doc.data() }
        
        if (task.status === 'completed') {
          taskActivities.push({
            id: `task-completed-${task.id}`,
            type: 'task_completed',
            title: 'Task Completed',
            description: `${task.taskName || task.title || 'Maintenance task'} completed`,
            user: task.assignedToName || task.assignedTo || 'Worker',
            timestamp: task.updatedAt || task.completedAt || serverTimestamp(),
            metadata: { taskId: task.id, equipment: task.equipmentName }
          })
        }
        
        if (task.createdAt && task.assignedTo) {
          taskActivities.push({
            id: `task-assigned-${task.id}`,
            type: 'task_assigned',
            title: 'Task Assigned',
            description: `${task.taskName || task.title || 'New task'} assigned to ${task.assignedToName || 'worker'}`,
            user: task.assignedByName || 'Manager',
            timestamp: task.createdAt,
            metadata: { taskId: task.id, assignedTo: task.assignedToName }
          })
        }
      })
      
      // Merge and sort activities
      const allActivities = [...taskActivities]
        .sort((a, b) => {
          const timeA = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : new Date(a.timestamp).getTime()
          const timeB = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : new Date(b.timestamp).getTime()
          return timeB - timeA
        })
        .slice(0, 15)
      
      callback(allActivities)
    })
    unsubscribers.push(tasksUnsub)

    // Equipment activity
    const equipmentQuery = query(
      collection(db, 'equipment'),
      where('companyId', '==', companyId),
      orderBy('createdAt', 'desc'),
      limit(10)
    )
    
    const equipmentUnsub = onSnapshot(equipmentQuery, (snapshot) => {
      const equipmentActivities: ActivityItem[] = []
      
      snapshot.docs.forEach(doc => {
        const equipment = { id: doc.id, ...doc.data() }
        const isRecent = equipment.createdAt && 
          (new Date().getTime() - equipment.createdAt.toDate().getTime()) < (24 * 60 * 60 * 1000) // 24 hours
        
        if (isRecent) {
          equipmentActivities.push({
            id: `equipment-added-${equipment.id}`,
            type: 'equipment_added',
            title: 'Equipment Added',
            description: `${equipment.name} added to inventory`,
            user: 'Manager',
            timestamp: equipment.createdAt,
            metadata: { equipmentId: equipment.id, equipmentName: equipment.name }
          })
        }
      })
      
      callback(equipmentActivities)
    })
    unsubscribers.push(equipmentUnsub)

    return () => {
      unsubscribers.forEach(unsub => unsub())
    }
  }

  // Log activity to Firebase
  static async logActivity(companyId: string, activity: Omit<ActivityItem, 'id' | 'timestamp'>) {
    try {
      await addDoc(collection(db, 'activities'), {
        ...activity,
        companyId,
        timestamp: serverTimestamp()
      })
    } catch (error) {
      console.error('Error logging activity:', error)
    }
  }

  // Update task status and log activity
  static async updateTaskStatus(taskId: string, status: string, userId: string, userName: string) {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        status,
        updatedAt: serverTimestamp(),
        updatedBy: userId
      })

      // Log activity
      await this.logActivity('', {
        type: status === 'completed' ? 'task_completed' : 'task_assigned',
        title: status === 'completed' ? 'Task Completed' : 'Task Updated',
        description: `Task status updated to ${status}`,
        user: userName,
        metadata: { taskId, status }
      })
    } catch (error) {
      console.error('Error updating task status:', error)
      throw error
    }
  }

  // Get dashboard summary data
  static async getDashboardSummary(companyId: string) {
    try {
      const [equipmentSnapshot, tasksSnapshot, workersSnapshot] = await Promise.all([
        collection(db, 'equipment'),
        collection(db, 'tasks'),
        collection(db, 'users')
      ].map(ref => 
        query(ref, where('companyId', '==', companyId))
      ))

      return {
        equipment: equipmentSnapshot.size,
        tasks: tasksSnapshot.size,
        workers: workersSnapshot.size,
        timestamp: new Date()
      }
    } catch (error) {
      console.error('Error getting dashboard summary:', error)
      return null
    }
  }

  // Calculate performance metrics
  static calculatePerformanceMetrics(tasks: any[], workers: any[]) {
    const completedTasks = tasks.filter(t => t.status === 'completed')
    const totalTasks = tasks.length
    
    const metrics = {
      completionRate: totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0,
      avgTasksPerWorker: workers.length > 0 ? Math.round(totalTasks / workers.length) : 0,
      overdueTasks: tasks.filter(t => {
        if (!t.dueDate) return false
        return new Date(t.dueDate) < new Date() && t.status !== 'completed'
      }).length,
      activeWorkers: workers.filter(w => w.isActive !== false).length
    }

    return metrics
  }

  // Get trend data for charts
  static getTrendData(data: any[], dateField: string, groupBy: 'day' | 'week' | 'month' = 'day') {
    const trends: { [key: string]: number } = {}
    const now = new Date()
    
    // Initialize periods
    const periods = groupBy === 'day' ? 7 : groupBy === 'week' ? 4 : 6
    for (let i = periods - 1; i >= 0; i--) {
      const date = new Date(now)
      if (groupBy === 'day') {
        date.setDate(date.getDate() - i)
        trends[date.toLocaleDateString('en-US', { weekday: 'short' })] = 0
      } else if (groupBy === 'week') {
        date.setDate(date.getDate() - (i * 7))
        trends[`Week ${periods - i}`] = 0
      } else {
        date.setMonth(date.getMonth() - i)
        trends[date.toLocaleDateString('en-US', { month: 'short' })] = 0
      }
    }

    // Count data points
    data.forEach(item => {
      const date = item[dateField]?.toDate ? item[dateField].toDate() : new Date(item[dateField])
      let key: string
      
      if (groupBy === 'day') {
        key = date.toLocaleDateString('en-US', { weekday: 'short' })
      } else if (groupBy === 'week') {
        const weeksDiff = Math.floor((now.getTime() - date.getTime()) / (7 * 24 * 60 * 60 * 1000))
        key = `Week ${Math.max(1, periods - weeksDiff)}`
      } else {
        key = date.toLocaleDateString('en-US', { month: 'short' })
      }
      
      if (trends.hasOwnProperty(key)) {
        trends[key]++
      }
    })

    return Object.entries(trends).map(([period, count]) => ({
      period,
      count
    }))
  }
}