import { equipmentAPI, tasksAPI, workersAPI } from '@/lib/api'

export class DashboardService {
  static async getDashboardData(companyId: string) {
    try {
      if (!companyId || companyId === 'undefined') {
        return this.getEmptyDashboardData()
      }

      const [equipment, tasks, workers] = await Promise.all([
        equipmentAPI.getEquipment(companyId).catch(() => []),
        tasksAPI.getTasks(companyId).catch(() => []),
        workersAPI.getWorkers(companyId).catch(() => [])
      ])

      // Calculate KPIs
      const totalEquipment = equipment?.length || 0
      const pendingTasks = tasks?.filter((t: any) => t.status === 'pending' || t.status === 'not-started').length || 0
      const overdueTasks = tasks?.filter((t: any) => t.status === 'overdue').length || 0
      const activeWorkers = workers?.filter((w: any) => w.isActive !== false).length || 0

      // Task completion by worker
      const taskCompletionData = (workers || []).map((worker: any) => {
        const workerTasks = (tasks || []).filter((t: any) => t.assignedTo === worker.id)
        const completed = workerTasks.filter((t: any) => t.status === 'completed').length
        const pending = workerTasks.filter((t: any) => t.status === 'pending' || t.status === 'not-started').length
        
        return {
          worker: (worker.name || worker.email || 'Unknown').split(' ')[0],
          completed,
          pending,
          total: workerTasks.length
        }
      }).filter(w => w.total > 0)

      // Equipment frequency distribution
      const equipmentFrequencyData = [
        { name: 'Daily', value: (equipment || []).filter((e: any) => e.pmFrequency === 'daily').length, color: '#ef4444' },
        { name: 'Weekly', value: (equipment || []).filter((e: any) => e.pmFrequency === 'weekly').length, color: '#f97316' },
        { name: 'Monthly', value: (equipment || []).filter((e: any) => e.pmFrequency === 'monthly').length, color: '#eab308' },
        { name: 'Quarterly', value: (equipment || []).filter((e: any) => e.pmFrequency === 'quarterly').length, color: '#22c55e' },
        { name: 'Yearly', value: (equipment || []).filter((e: any) => e.pmFrequency === 'yearly').length, color: '#3b82f6' }
      ].filter(item => item.value > 0)

      return {
        kpis: {
          totalEquipment,
          pendingTasks,
          overdueTasks,
          activeWorkers,
          rescheduleRequests: 0
        },
        charts: {
          taskCompletionData,
          equipmentFrequencyData
        },
        recentActivity: await this.getRecentActivity(companyId),
        pmCalendarTasks: this.generateCalendarTasks(tasks || [])
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      return this.getEmptyDashboardData()
    }
  }

  static getEmptyDashboardData() {
    return {
      kpis: {
        totalEquipment: 0,
        pendingTasks: 0,
        overdueTasks: 0,
        activeWorkers: 0,
        rescheduleRequests: 0
      },
      charts: {
        taskCompletionData: [],
        equipmentFrequencyData: []
      },
      recentActivity: [],
      pmCalendarTasks: []
    }
  }

  static async getRecentActivity(companyId: string) {
    try {
      const tasks = await tasksAPI.getTasks(companyId).catch(() => [])
      
      return (tasks || []).slice(0, 10).map((task: any, index: number) => ({
        id: task.id || index,
        action: `Task ${task.status || 'updated'}: ${task.equipmentName || task.title || 'Unknown'}`,
        user: task.assignedTo || 'System',
        time: this.formatTimeAgo(task.updatedAt || task.createdAt || new Date()),
        type: task.status === 'completed' ? 'completion' : 'task'
      }))
    } catch (error) {
      console.error('Failed to load recent activity:', error)
      return []
    }
  }

  static generateCalendarTasks(tasks: any[]) {
    return (tasks || []).slice(0, 5).map((task: any, index: number) => ({
      id: task.id || index,
      title: task.title || task.equipmentName || 'Maintenance Task',
      equipment: task.equipment || task.equipmentName || 'Unknown Equipment',
      worker: task.assignedTo || 'Unassigned',
      status: task.status || 'pending',
      priority: task.priority || 'medium',
      date: task.dueDate ? new Date(task.dueDate).toLocaleDateString() : new Date().toLocaleDateString()
    }))
  }

  static formatTimeAgo(timestamp: any) {
    if (!timestamp) return 'Unknown'
    
    const now = new Date()
    const time = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    const diffMs = now.getTime() - time.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }
}

export class ReportService {
  static async generateDashboardReport(companyId: string) {
    try {
      const dashboardData = await DashboardService.getDashboardData(companyId)
      return {
        generatedAt: new Date().toISOString(),
        companyId,
        ...dashboardData
      }
    } catch (error) {
      console.error('Failed to generate dashboard report:', error)
      return { error: 'Failed to generate report' }
    }
  }
}