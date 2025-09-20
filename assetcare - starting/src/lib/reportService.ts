import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  onSnapshot,
  Timestamp,
  limit
} from 'firebase/firestore'
import { db } from './firebase'

export interface Report {
  id?: string
  companyId: string
  taskId: string
  taskName: string
  equipmentId: string
  equipmentName: string
  assignedTo: string
  completedBy: string
  completedAt: Timestamp
  status: 'completed' | 'overdue' | 'in-progress'
  remarks: string
  rescheduleReason?: string
  createdAt: Timestamp
}

export interface ReportFilters {
  worker?: string
  equipment?: string
  status?: string
  startDate?: string
  endDate?: string
}

export class ReportService {
  // Log task completion
  static async logTaskCompletion(
    taskId: string,
    taskName: string,
    equipmentId: string,
    equipmentName: string,
    assignedTo: string,
    completedBy: string,
    companyId: string,
    remarks: string = '',
    rescheduleReason?: string
  ) {
    try {
      const report: Omit<Report, 'id'> = {
        companyId,
        taskId,
        taskName,
        equipmentId,
        equipmentName,
        assignedTo,
        completedBy,
        completedAt: Timestamp.now(),
        status: 'completed',
        remarks,
        rescheduleReason,
        createdAt: Timestamp.now()
      }

      const docRef = await addDoc(collection(db, 'reports'), report)
      return { success: true, reportId: docRef.id }
    } catch (error) {
      console.error('Error logging task completion:', error)
      return { success: false, error: 'Failed to log completion' }
    }
  }

  // Get company reports (Manager) - simplified query
  static async getCompanyReports(companyId: string, filters: ReportFilters = {}) {
    try {
      const q = query(
        collection(db, 'reports'),
        where('companyId', '==', companyId)
      )

      const snapshot = await getDocs(q)
      let reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[]
      
      // Sort by completedAt descending (client-side)
      reports.sort((a, b) => b.completedAt.toMillis() - a.completedAt.toMillis())

      // Apply filters
      if (filters.worker) {
        reports = reports.filter(r => r.completedBy === filters.worker)
      }
      if (filters.equipment) {
        reports = reports.filter(r => r.equipmentId === filters.equipment)
      }
      if (filters.status) {
        reports = reports.filter(r => r.status === filters.status)
      }
      if (filters.startDate) {
        const startDate = new Date(filters.startDate)
        reports = reports.filter(r => r.completedAt.toDate() >= startDate)
      }
      if (filters.endDate) {
        const endDate = new Date(filters.endDate)
        reports = reports.filter(r => r.completedAt.toDate() <= endDate)
      }

      return reports
    } catch (error) {
      console.error('Error fetching company reports:', error)
      return []
    }
  }

  // Get worker reports (Worker) - simplified query
  static async getWorkerReports(workerUid: string, filters: ReportFilters = {}) {
    try {
      const q = query(
        collection(db, 'reports'),
        where('completedBy', '==', workerUid),
        limit(50)
      )

      const snapshot = await getDocs(q)
      let reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[]
      
      // Sort by completedAt descending (client-side)
      reports.sort((a, b) => b.completedAt.toMillis() - a.completedAt.toMillis())

      // Apply filters
      if (filters.status) {
        reports = reports.filter(r => r.status === filters.status)
      }
      if (filters.startDate) {
        const startDate = new Date(filters.startDate)
        reports = reports.filter(r => r.completedAt.toDate() >= startDate)
      }
      if (filters.endDate) {
        const endDate = new Date(filters.endDate)
        reports = reports.filter(r => r.completedAt.toDate() <= endDate)
      }

      return reports
    } catch (error) {
      console.error('Error fetching worker reports:', error)
      return []
    }
  }

  // Real-time subscription for company reports - simplified query
  static subscribeToCompanyReports(
    companyId: string,
    callback: (reports: Report[]) => void,
    filters: ReportFilters = {}
  ) {
    const q = query(
      collection(db, 'reports'),
      where('companyId', '==', companyId),
      limit(100)
    )

    return onSnapshot(q, (snapshot) => {
      let reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[]
      
      // Sort by completedAt descending (client-side)
      reports.sort((a, b) => b.completedAt.toMillis() - a.completedAt.toMillis())

      // Apply filters
      if (filters.worker) {
        reports = reports.filter(r => r.completedBy === filters.worker)
      }
      if (filters.equipment) {
        reports = reports.filter(r => r.equipmentId === filters.equipment)
      }
      if (filters.status) {
        reports = reports.filter(r => r.status === filters.status)
      }

      callback(reports)
    })
  }

  // Export reports
  static async exportReports(
    companyId: string,
    format: 'csv' | 'json',
    filters: ReportFilters = {}
  ) {
    try {
      const reports = await this.getCompanyReports(companyId, filters)
      
      if (format === 'csv') {
        return this.convertToCSV(reports)
      }
      
      return JSON.stringify(reports, null, 2)
    } catch (error) {
      console.error('Error exporting reports:', error)
      throw error
    }
  }

  private static convertToCSV(reports: Report[]) {
    if (reports.length === 0) return ''

    const headers = [
      'Task Name',
      'Equipment',
      'Completed By',
      'Completed At',
      'Status',
      'Remarks'
    ]

    const rows = reports.map(report => [
      report.taskName,
      report.equipmentName,
      report.completedBy,
      report.completedAt.toDate().toLocaleString(),
      report.status,
      report.remarks || ''
    ])

    return [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n')
  }

  // Get dashboard stats
  static async getDashboardStats(companyId: string) {
    try {
      const reports = await this.getCompanyReports(companyId)
      
      return {
        totalTasks: reports.length,
        completedTasks: reports.filter(r => r.status === 'completed').length,
        overdueTasks: reports.filter(r => r.status === 'overdue').length,
        inProgressTasks: reports.filter(r => r.status === 'in-progress').length
      }
    } catch (error) {
      console.error('Error getting dashboard stats:', error)
      return {
        totalTasks: 0,
        completedTasks: 0,
        overdueTasks: 0,
        inProgressTasks: 0
      }
    }
  }

  // Get task history for equipment - simplified query
  static async getTaskHistory(companyId: string, equipmentId?: string) {
    try {
      const q = query(
        collection(db, 'reports'),
        where('companyId', '==', companyId)
      )

      const snapshot = await getDocs(q)
      let reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[]
      
      // Sort by completedAt descending (client-side)
      reports.sort((a, b) => b.completedAt.toMillis() - a.completedAt.toMillis())

      if (equipmentId) {
        reports = reports.filter(r => r.equipmentId === equipmentId)
      }

      return reports
    } catch (error) {
      console.error('Error fetching task history:', error)
      return []
    }
  }

  // Get validation statistics
  static getValidationStats(tasks: any[]) {
    const submitted = tasks.filter(t => t.status === 'submitted')
    const approved = tasks.filter(t => t.status === 'approved')
    const rejected = tasks.filter(t => t.status === 'rejected')
    
    return {
      totalTasks: tasks.length,
      submittedTasks: submitted.length,
      approvedTasks: approved.length,
      rejectedTasks: rejected.length,
      approvalRate: tasks.length > 0 ? Math.round((approved.length / tasks.length) * 100) : 0,
      pendingReviews: submitted.length
    }
  }

  // Calculate average review time
  static calculateAvgReviewTime(tasks: any[]) {
    const reviewedTasks = tasks.filter(t => 
      t.workerSubmission?.submittedAt && t.managerApproval?.reviewedAt
    )
    
    if (reviewedTasks.length === 0) return 0
    
    const totalTime = reviewedTasks.reduce((sum, task) => {
      const submitted = task.workerSubmission.submittedAt.toDate()
      const reviewed = task.managerApproval.reviewedAt.toDate()
      return sum + (reviewed.getTime() - submitted.getTime())
    }, 0)
    
    return Math.round(totalTime / reviewedTasks.length / (1000 * 60 * 60)) // Hours
  }
}