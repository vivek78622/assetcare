import { tasksAPI, equipmentAPI, workersAPI, notificationsAPI } from '@/lib/api'

export class ScheduleService {
  static async createSchedule(data: any) {
    try {
      const result = await tasksAPI.createTask({
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      
      if (result.success && data.workerId) {
        // Notify worker about new schedule
        await notificationsAPI.createNotification({
          userId: data.workerId,
          type: 'schedule',
          title: 'New Schedule Created',
          message: `New maintenance schedule created for ${data.equipmentName}`,
          actionUrl: '/worker/schedule'
        })
      }
      
      return result
    } catch (error) {
      console.error('Failed to create schedule:', error)
      throw error
    }
  }

  static async getScheduleCalendar(companyId: string, startDate: string, endDate: string) {
    try {
      const schedules = await tasksAPI.getTasks(companyId)
      
      // Filter schedules within date range
      const filteredSchedules = schedules.filter((s: any) => {
        const scheduleDate = new Date(s.scheduledDate)
        return scheduleDate >= new Date(startDate) && scheduleDate <= new Date(endDate)
      })
      
      // Group by date for calendar view
      const calendarData = filteredSchedules.reduce((acc: any, schedule: any) => {
        const date = schedule.scheduledDate.split('T')[0]
        if (!acc[date]) {
          acc[date] = []
        }
        acc[date].push(schedule)
        return acc
      }, {})
      
      return calendarData
    } catch (error) {
      console.error('Failed to get schedule calendar:', error)
      throw error
    }
  }

  static async getWorkerSchedule(workerId: string, date?: string) {
    try {
      const schedules = await tasksAPI.getTasks('') // Will be filtered by workerId in real implementation
      
      let workerSchedules = schedules.filter((s: any) => s.workerId === workerId)
      
      if (date) {
        workerSchedules = workerSchedules.filter((s: any) => 
          s.scheduledDate.startsWith(date)
        )
      }
      
      return workerSchedules.sort((a: any, b: any) => 
        new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
      )
    } catch (error) {
      console.error('Failed to get worker schedule:', error)
      throw error
    }
  }

  static async updateScheduleStatus(scheduleId: string, status: string, data: any = {}) {
    try {
      const result = await tasksAPI.updateTask(scheduleId, {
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
            title: 'Schedule Completed',
            message: `Maintenance schedule completed for ${data.equipmentName}`,
            actionUrl: '/manager/scheduling'
          })
        }
      }
      
      return result
    } catch (error) {
      console.error('Failed to update schedule status:', error)
      throw error
    }
  }

  static async generateRecurringSchedules(templateData: any) {
    try {
      const schedules = []
      const startDate = new Date(templateData.startDate)
      const frequency = templateData.frequency
      const endDate = new Date(startDate)
      endDate.setDate(startDate.getDate() + 30) // Limit to 30 days max
      
      // Force limit all frequencies to max 30 tasks within 30 days
      let maxTasks = 30
      if (frequency === 'daily') maxTasks = 30
      else if (frequency === 'weekly') maxTasks = 4
      else maxTasks = 1 // Monthly, quarterly, yearly = 1 task only
      
      const occurrences = Math.min(templateData.occurrences || maxTasks, maxTasks)
      
      for (let i = 0; i < occurrences; i++) {
        const scheduleDate = new Date(startDate)
        
        // All frequencies use daily increment within 30-day window
        if (frequency === 'daily') {
          scheduleDate.setDate(startDate.getDate() + i)
        } else if (frequency === 'weekly') {
          scheduleDate.setDate(startDate.getDate() + (i * 7))
        } else {
          // Monthly/quarterly/yearly: just use start date (1 task only)
          scheduleDate.setDate(startDate.getDate())
        }
        
        // Ensure we don't exceed 30-day window
        if (scheduleDate > endDate) break
        
        const schedule = {
          ...templateData,
          scheduledDate: scheduleDate.toISOString(),
          status: 'pending',
          occurrence: i + 1
        }
        
        schedules.push(schedule)
      }
      
      // Create all schedules
      const results = await Promise.all(
        schedules.map(schedule => tasksAPI.createTask(schedule))
      )
      
      return {
        success: true,
        created: results.filter(r => r.success).length,
        total: schedules.length
      }
    } catch (error) {
      console.error('Failed to generate recurring schedules:', error)
      throw error
    }
  }

  static async getScheduleAnalytics(companyId: string) {
    try {
      const schedules = await tasksAPI.getTasks(companyId)
      
      const analytics = {
        total: schedules.length,
        byStatus: {
          pending: schedules.filter((s: any) => s.status === 'pending').length,
          'in-progress': schedules.filter((s: any) => s.status === 'in-progress').length,
          completed: schedules.filter((s: any) => s.status === 'completed').length,
          overdue: schedules.filter((s: any) => s.status === 'overdue').length
        },
        upcomingWeek: this.getUpcomingSchedules(schedules, 7),
        upcomingMonth: this.getUpcomingSchedules(schedules, 30),
        completionRate: this.calculateCompletionRate(schedules),
        averageCompletionTime: this.calculateAverageCompletionTime(schedules)
      }
      
      return analytics
    } catch (error) {
      console.error('Failed to get schedule analytics:', error)
      throw error
    }
  }

  static getUpcomingSchedules(schedules: any[], days: number) {
    const now = new Date()
    const futureDate = new Date()
    futureDate.setDate(now.getDate() + days)
    
    return schedules.filter((s: any) => {
      const scheduleDate = new Date(s.scheduledDate)
      return scheduleDate >= now && scheduleDate <= futureDate && s.status === 'pending'
    }).sort((a: any, b: any) => 
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    )
  }

  static calculateCompletionRate(schedules: any[]) {
    if (schedules.length === 0) return 0
    const completed = schedules.filter((s: any) => s.status === 'completed').length
    return Math.round((completed / schedules.length) * 100)
  }

  static calculateAverageCompletionTime(schedules: any[]) {
    const completedSchedules = schedules.filter((s: any) => 
      s.status === 'completed' && s.completedAt && s.scheduledDate
    )
    
    if (completedSchedules.length === 0) return 0
    
    const totalTime = completedSchedules.reduce((sum, schedule) => {
      const scheduled = new Date(schedule.scheduledDate)
      const completed = new Date(schedule.completedAt)
      return sum + (completed.getTime() - scheduled.getTime())
    }, 0)
    
    return Math.round(totalTime / completedSchedules.length / (1000 * 60 * 60)) // Hours
  }

  static async createRescheduleRequest(data: any) {
    try {
      // This would typically create a reschedule request record
      const result = await tasksAPI.updateTask(data.scheduleId, {
        rescheduleRequested: true,
        rescheduleReason: data.reason,
        requestedDate: data.newDate,
        rescheduleStatus: 'pending'
      })
      
      if (result.success && data.managerId) {
        await notificationsAPI.createNotification({
          userId: data.managerId,
          type: 'reschedule',
          title: 'Reschedule Request',
          message: `Worker has requested to reschedule maintenance`,
          actionUrl: '/manager/reschedule'
        })
      }
      
      return result
    } catch (error) {
      console.error('Failed to create reschedule request:', error)
      throw error
    }
  }

  static async approveReschedule(scheduleId: string, approved: boolean, managerNotes?: string) {
    try {
      const result = await tasksAPI.updateTask(scheduleId, {
        rescheduleStatus: approved ? 'approved' : 'rejected',
        managerNotes: managerNotes || '',
        rescheduleApprovedAt: new Date().toISOString()
      })
      
      // Notify worker of decision
      if (result.success) {
        // Would need to get worker ID from schedule
        // await notificationsAPI.createNotification({...})
      }
      
      return result
    } catch (error) {
      console.error('Failed to approve reschedule:', error)
      throw error
    }
  }
}