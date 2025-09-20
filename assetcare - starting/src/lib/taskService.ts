import { tasksAPI, equipmentAPI, workersAPI, notificationsAPI } from '@/lib/api'

export class TaskService {
  static async createTask(data: any) {
    try {
      const result = await tasksAPI.createTask({
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      
      if (result.success && data.assignedTo) {
        // Notify assigned worker
        await notificationsAPI.createNotification({
          userId: data.assignedTo,
          type: 'task',
          title: 'New Task Assigned',
          message: `You have been assigned a new task: ${data.title}`,
          actionUrl: '/worker/tasks'
        })
      }
      
      return result
    } catch (error) {
      console.error('Failed to create task:', error)
      throw error
    }
  }

  static async updateTaskStatus(taskId: string, status: string, data: any = {}) {
    try {
      const result = await tasksAPI.updateTask(taskId, {
        status,
        ...data,
        updatedAt: new Date().toISOString()
      })
      
      // Create notifications based on status
      if (result.success) {
        if (status === 'completed') {
          await notificationsAPI.createNotification({
            userId: data.managerId || 'system',
            type: 'completion',
            title: 'Task Completed',
            message: `Task has been completed: ${data.title}`,
            actionUrl: '/manager/worker-tasks'
          })
        } else if (status === 'overdue') {
          await notificationsAPI.createNotification({
            userId: data.managerId || 'system',
            type: 'alert',
            title: 'Task Overdue',
            message: `Task is overdue: ${data.title}`,
            actionUrl: '/manager/worker-tasks'
          })
        }
      }
      
      return result
    } catch (error) {
      console.error('Failed to update task status:', error)
      throw error
    }
  }

  static async getTaskAnalytics(companyId: string) {
    try {
      const tasks = await tasksAPI.getTasks(companyId)
      const workers = await workersAPI.getWorkers(companyId)
      
      const analytics = {
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t: any) => t.status === 'completed').length,
        pendingTasks: tasks.filter((t: any) => t.status === 'pending').length,
        overdueTasks: tasks.filter((t: any) => t.status === 'overdue').length,
        inProgressTasks: tasks.filter((t: any) => t.status === 'in-progress').length,
        
        // Worker performance
        workerPerformance: workers.map((worker: any) => {
          const workerTasks = tasks.filter((t: any) => t.assignedTo === worker.id)
          const completed = workerTasks.filter((t: any) => t.status === 'completed').length
          const total = workerTasks.length
          
          return {
            workerId: worker.id,
            workerName: worker.name,
            totalTasks: total,
            completedTasks: completed,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
            averageTime: this.calculateAverageCompletionTime(workerTasks)
          }
        }),
        
        // Task distribution by priority
        priorityDistribution: {
          critical: tasks.filter((t: any) => t.priority === 'critical').length,
          high: tasks.filter((t: any) => t.priority === 'high').length,
          medium: tasks.filter((t: any) => t.priority === 'medium').length,
          low: tasks.filter((t: any) => t.priority === 'low').length
        },
        
        // Completion trends (last 7 days)
        completionTrends: this.getCompletionTrends(tasks)
      }
      
      return analytics
    } catch (error) {
      console.error('Failed to get task analytics:', error)
      throw error
    }
  }

  static calculateAverageCompletionTime(tasks: any[]) {
    const completedTasks = tasks.filter((t: any) => t.status === 'completed' && t.completedAt && t.createdAt)
    
    if (completedTasks.length === 0) return 0
    
    const totalTime = completedTasks.reduce((sum, task) => {
      const created = new Date(task.createdAt)
      const completed = new Date(task.completedAt)
      return sum + (completed.getTime() - created.getTime())
    }, 0)
    
    return Math.round(totalTime / completedTasks.length / (1000 * 60 * 60)) // Convert to hours
  }

  static getCompletionTrends(tasks: any[]) {
    const trends = []
    const now = new Date()
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      const completedOnDate = tasks.filter((t: any) => 
        t.status === 'completed' && 
        t.completedAt && 
        t.completedAt.startsWith(dateStr)
      ).length
      
      trends.push({
        date: dateStr,
        completed: completedOnDate
      })
    }
    
    return trends
  }

  static async assignTask(taskId: string, workerId: string, managerId: string) {
    try {
      const result = await tasksAPI.updateTask(taskId, {
        assignedTo: workerId,
        status: 'assigned',
        assignedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      
      if (result.success) {
        await notificationsAPI.createNotification({
          userId: workerId,
          type: 'assignment',
          title: 'Task Assigned',
          message: 'A new task has been assigned to you',
          actionUrl: '/worker/tasks'
        })
      }
      
      return result
    } catch (error) {
      console.error('Failed to assign task:', error)
      throw error
    }
  }
}