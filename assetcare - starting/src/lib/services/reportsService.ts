// Firebase Functions are called via API routes

export interface ReportRequest {
  companyId: string
  startDate: string
  endDate: string
  format?: 'excel' | 'pdf'
}

export interface ReportResponse {
  reportId: string
  stats: {
    total: number
    completed: number
    pending: number
    overdue: number
    inProgress: number
  }
  downloadUrl: string
  fileName: string
}

export interface TaskHistoryRequest {
  companyId: string
  workerId?: string
}

export class ReportsService {
  // Generate report (Manager only)
  static async generateReport(request: ReportRequest): Promise<ReportResponse> {
    try {
      // Use API route instead of direct function call
      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to generate report')
      }
      
      return await response.json()
    } catch (error: any) {
      throw new Error(error.message || 'Failed to generate report')
    }
  }

  // Get task history (Role-based)
  static async getTaskHistory(request: TaskHistoryRequest) {
    try {
      const response = await fetch('/api/reports/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to get task history')
      }
      
      return await response.json()
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get task history')
    }
  }

  // Download report file
  static downloadReport(url: string, fileName: string) {
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Format date for API
  static formatDate(date: Date): string {
    return date.toISOString()
  }

  // Get date ranges
  static getDateRanges() {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    return {
      today: {
        start: today,
        end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1)
      },
      thisWeek: {
        start: new Date(today.getTime() - today.getDay() * 24 * 60 * 60 * 1000),
        end: new Date(today.getTime() + (6 - today.getDay()) * 24 * 60 * 60 * 1000)
      },
      thisMonth: {
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0)
      },
      lastMonth: {
        start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        end: new Date(now.getFullYear(), now.getMonth(), 0)
      },
      thisQuarter: {
        start: new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1),
        end: new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 + 3, 0)
      }
    }
  }
}