'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Calendar, 
  Download, 
  Filter, 
  FileText, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  BarChart3,
  Search,
  Eye,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/context/FirebaseAuthContext'
import { reportsAPI, tasksAPI, equipmentAPI, workersAPI } from '@/lib/api'
import { TaskReviewModal } from '@/components/tasks/TaskReviewModal'
import { TaskSubmissionView } from '@/components/tasks/TaskSubmissionView'
import { toast } from '@/lib/utils'
import ReportGenerator from '@/components/ReportGenerator'

export default function ReportsPage() {
  const { userProfile } = useAuth()
  const [filters, setFilters] = useState({
    dateRange: 'all',
    equipment: 'all',
    worker: 'all',
    status: 'all'
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [reports, setReports] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const [equipmentOptions, setEquipmentOptions] = useState<any[]>([])
  const [workerOptions, setWorkerOptions] = useState<any[]>([])
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [showSubmissionView, setShowSubmissionView] = useState(false)

  // Load data with real-time updates
  useEffect(() => {
    if (userProfile?.companyId) {
      loadData()
      loadFilterOptions()
      
      // Subscribe to real-time task updates
      const { TaskSubmissionService } = require('@/lib/services/taskSubmissionService')
      const unsubscribe = TaskSubmissionService.subscribeToSubmissions(
        userProfile.companyId,
        (submissions: any[]) => {
          setTasks(submissions)
        }
      )
      
      return () => unsubscribe()
    }
  }, [userProfile?.companyId])

  const loadData = async () => {
    if (!userProfile?.companyId) return
    
    try {
      setLoading(true)
      const { TaskSubmissionService } = await import('@/lib/services/taskSubmissionService')
      
      const [reportsData, submissionsData] = await Promise.all([
        reportsAPI.getReports(userProfile.companyId),
        TaskSubmissionService.getSubmissionsForReview(userProfile.companyId)
      ])
      
      setReports(reportsData || [])
      setTasks(submissionsData || [])
    } catch (error) {
      console.error('Failed to load reports data:', error)
      toast.error('Failed to load reports data')
    } finally {
      setLoading(false)
    }
  }

  const loadFilterOptions = async () => {
    if (!userProfile?.companyId) return
    
    try {
      const [equipmentData, workersData] = await Promise.all([
        equipmentAPI.getEquipment(userProfile.companyId),
        workersAPI.getWorkers(userProfile.companyId)
      ])
      
      setEquipmentOptions(equipmentData || [])
      setWorkerOptions(workersData || [])
    } catch (error) {
      console.error('Failed to load filter options:', error)
    }
  }

  // Combine reports and tasks for display
  const allData = [...reports, ...tasks.map(task => ({
    ...task,
    taskName: task.taskName || task.title,
    equipmentName: task.equipment || task.equipmentName,
    completedBy: task.assignedTo,
    completedAt: task.completionDate || task.updatedAt
  }))]

  // Calculate KPIs including validation metrics
  const totalTasks = allData.length
  const completedTasks = allData.filter(r => r.status === 'completed').length
  const pendingTasks = allData.filter(r => r.status === 'pending' || r.status === 'not-started').length
  const overdueTasks = allData.filter(r => r.status === 'overdue').length
  
  // Validation metrics
  const validationMetrics = {
    totalSubmissions: allData.filter(r => r.workerSubmission).length,
    pendingReviews: allData.filter(r => r.status === 'submitted').length,
    approvalRate: Math.round((allData.filter(r => r.status === 'approved').length / 
      allData.filter(r => r.status !== 'not-started').length) * 100) || 0,
    avgReviewTime: calculateAvgReviewTime(allData)
  }
  
  const completedPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  const pendingPercentage = totalTasks > 0 ? Math.round((pendingTasks / totalTasks) * 100) : 0
  const overduePercentage = totalTasks > 0 ? Math.round((overdueTasks / totalTasks) * 100) : 0

  function calculateAvgReviewTime(tasks: any[]) {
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

  // Filter data based on all filters
  const filteredData = allData.filter(item => {
    // Search filter
    const matchesSearch = !searchTerm || 
      item.taskName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.equipmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.completedBy?.toLowerCase().includes(searchTerm.toLowerCase())
    
    // Status filter
    const matchesStatus = filters.status === 'all' || item.status === filters.status
    
    // Equipment filter (basic implementation)
    const matchesEquipment = filters.equipment === 'all' || 
      item.equipmentName?.toLowerCase().includes(filters.equipment.toLowerCase())
    
    // Worker filter (basic implementation)
    const matchesWorker = filters.worker === 'all' || 
      item.completedBy?.toLowerCase().includes(filters.worker.toLowerCase()) ||
      item.assignedTo?.toLowerCase().includes(filters.worker.toLowerCase())
    
    // Date range filter
    const matchesDateRange = (() => {
      if (filters.dateRange === 'all') return true
      if (!item.completedAt && !item.createdAt && !item.dueDate) return true
      
      try {
        const itemDate = item.completedAt?.toDate ? item.completedAt.toDate() : 
                        item.createdAt?.toDate ? item.createdAt.toDate() : 
                        item.dueDate?.toDate ? item.dueDate.toDate() :
                        new Date(item.completedAt || item.createdAt || item.dueDate)
        
        const now = new Date()
        const daysAgo = parseInt(filters.dateRange)
        const filterDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000))
        
        return itemDate >= filterDate
      } catch {
        return true
      }
    })()
    
    return matchesSearch && matchesStatus && matchesEquipment && matchesWorker && matchesDateRange
  })

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage)

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      if (!userProfile?.companyId) {
        toast.error('Company ID not found')
        return
      }
      
      // Use filtered data for export
      const exportData = filteredData.map(item => ({
        'Task ID': item.taskId || item.id?.slice(-6) || 'N/A',
        'Equipment': item.equipmentName || 'N/A',
        'Task Name': item.taskName || 'N/A',
        'Assigned Worker': item.completedBy || item.assignedTo || 'N/A',
        'Status': item.status || 'pending',
        'Due Date': formatDate(item.dueDate),
        'Completed Date': formatDate(item.completedAt),
        'Remarks': item.remarks || 'N/A'
      }))
      
      if (format === 'csv') {
        const csvContent = convertToCSV(exportData)
        downloadFile(csvContent, 'reports.csv', 'text/csv')
      } else if (format === 'excel') {
        const csvContent = convertToCSV(exportData)
        downloadFile(csvContent, 'reports.csv', 'text/csv')
      } else if (format === 'pdf') {
        // For PDF, we'll use the CSV data for now
        const csvContent = convertToCSV(exportData)
        downloadFile(csvContent, 'reports.txt', 'text/plain')
      }
      
      toast.success(`Exported ${format.toUpperCase()} successfully`)
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Export failed')
    }
  }
  
  const convertToCSV = (data: any[]) => {
    if (data.length === 0) return ''
    
    const headers = Object.keys(data[0])
    const csvRows = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header] || ''
          return `"${value.toString().replace(/"/g, '""')}"`
        }).join(',')
      )
    ]
    
    return csvRows.join('\n')
  }
  
  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleGenerateReport = async () => {
    try {
      if (!userProfile?.companyId) {
        toast.error('Company ID not found')
        return
      }
      
      toast.info('Generating comprehensive report...')
      
      // Generate a comprehensive report with current data
      const reportData = {
        generatedAt: new Date().toISOString(),
        companyId: userProfile.companyId,
        filters: filters,
        summary: {
          totalTasks,
          completedTasks,
          pendingTasks,
          overdueTasks,
          completionRate: completedPercentage
        },
        tasks: filteredData
      }
      
      // Create a detailed report
      const reportContent = `
PREVENTIVE MAINTENANCE REPORT
==============================
Generated: ${new Date().toLocaleString()}
Company ID: ${userProfile.companyId}

SUMMARY
-------
Total Tasks: ${totalTasks}
Completed: ${completedTasks} (${completedPercentage}%)
Pending: ${pendingTasks} (${pendingPercentage}%)
Overdue: ${overdueTasks} (${overduePercentage}%)

FILTERS APPLIED
--------------
Date Range: Last ${filters.dateRange} days
Equipment: ${filters.equipment}
Worker: ${filters.worker}
Status: ${filters.status}

TASK DETAILS
-----------
${filteredData.map((item, index) => `
${index + 1}. ${item.taskName || 'N/A'}
   Equipment: ${item.equipmentName || 'N/A'}
   Worker: ${item.completedBy || item.assignedTo || 'N/A'}
   Status: ${item.status || 'pending'}
   Due Date: ${item.dueDate ? new Date(item.dueDate).toLocaleDateString() : 'N/A'}
`).join('')}

END OF REPORT
`
      
      downloadFile(reportContent, `PM_Report_${new Date().toISOString().split('T')[0]}.txt`, 'text/plain')
      toast.success('Report generated and downloaded successfully!')
    } catch (error) {
      console.error('Report generation failed:', error)
      toast.error('Failed to generate report')
    }
  }

  const formatDate = (date: any) => {
    if (!date) return 'N/A'
    try {
      if (date.toDate) return date.toDate().toLocaleDateString()
      if (date instanceof Date) return date.toLocaleDateString()
      if (typeof date === 'string') {
        const parsed = new Date(date)
        return isNaN(parsed.getTime()) ? 'N/A' : parsed.toLocaleDateString()
      }
      return 'N/A'
    } catch {
      return 'N/A'
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      overdue: 'bg-red-100 text-red-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      'not-started': 'bg-gray-100 text-gray-800',
      submitted: 'bg-purple-100 text-purple-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    }
    return variants[status as keyof typeof variants] || 'bg-gray-100 text-gray-800'
  }

  const handleTaskReview = (task: any) => {
    setSelectedSubmission({
      id: task.id,
      taskName: task.taskName || task.title,
      equipment: task.equipmentName || task.equipment,
      workerName: task.assignedToName || task.completedBy || task.assignedTo,
      submittedAt: task.workerSubmission?.submittedAt?.toDate?.() || new Date(),
      
      // Real Firebase data
      workerSubmission: task.workerSubmission,
      checklist: task.checklist || [],
      tools: task.tools || [],
      safetyInstructions: task.safetyInstructions || [],
      managerApproval: task.managerApproval,
      status: task.status || 'submitted'
    })
    setShowReviewModal(true)
  }

  const handleApproveTask = async (submissionId: string, managerComment?: string) => {
    try {
      const { TaskSubmissionService } = await import('@/lib/services/taskSubmissionService')
      const result = await TaskSubmissionService.approveTask(
        submissionId,
        userProfile?.uid || '',
        managerComment
      )
      
      if (result.success) {
        await loadData()
        toast.success('Task approved and completed successfully')
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      throw new Error('Failed to approve task')
    }
  }

  const handleRejectTask = async (submissionId: string, managerComment: string) => {
    try {
      const { TaskSubmissionService } = await import('@/lib/services/taskSubmissionService')
      const result = await TaskSubmissionService.rejectTask(
        submissionId,
        userProfile?.uid || '',
        managerComment
      )
      
      if (result.success) {
        await loadData()
        toast.success('Task rejected and sent back to worker')
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      throw new Error('Failed to reject task')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600">Preventive Maintenance Performance Overview</p>
        </div>
        <div className="flex gap-3">
          {userProfile?.companyId && (
            <ReportGenerator companyId={userProfile.companyId} />
          )}
        </div>
      </div>



      {/* Validation KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Reviews</p>
                  <p className="text-3xl font-bold text-orange-600">{validationMetrics.pendingReviews}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approval Rate</p>
                  <p className="text-3xl font-bold text-green-600">{validationMetrics.approvalRate}%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Submissions</p>
                  <p className="text-3xl font-bold text-blue-600">{validationMetrics.totalSubmissions}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>


      </div>



      {/* Tasks Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Task History
              </CardTitle>
              <div className="flex gap-2">
                {/* Export buttons removed */}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search tasks, equipment, workers..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setCurrentPage(1) // Reset to first page when searching
                  }}
                  className="pl-10"
                />
              </div>
              <p className="text-sm text-gray-600">
                Showing {paginatedData.length} of {filteredData.length} tasks
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-12 bg-gray-200 rounded"></div>
                ))}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Task ID</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Equipment</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Task Name</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Assigned Worker</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Due Date</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedData.map((item, index) => (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 text-sm font-mono text-gray-600">
                            {item.taskId || item.id?.slice(-6) || 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-900">
                            {item.equipmentName || 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-900">
                            {item.taskName || 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-900">
                            {(() => {
                              const workerId = item.completedBy || item.assignedTo
                              const worker = workerOptions.find(w => w.id === workerId || w.name === workerId)
                              return worker?.name || workerId || 'N/A'
                            })()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="space-y-1">
                              <Badge className={getStatusBadge(item.status || 'pending')}>
                                {(item.status || 'pending').toUpperCase()}
                              </Badge>
                              {item.workerSubmission && (
                                <div className="text-xs text-gray-500">
                                  Submitted: {item.workerSubmission.submittedAt?.toDate?.()?.toLocaleDateString()}
                                </div>
                              )}
                              {item.managerApproval?.reviewedAt && (
                                <div className="text-xs text-gray-500">
                                  Reviewed: {item.managerApproval.reviewedAt.toDate?.()?.toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {formatDate(item.dueDate)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedSubmission(item)
                                  setShowSubmissionView(true)
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {item.status === 'submitted' && (
                                <>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="text-green-600 hover:text-green-700"
                                    onClick={() => handleApproveTask(item.id, '')}
                                  >
                                    <ThumbsUp className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="text-red-600 hover:text-red-700"
                                    onClick={() => handleTaskReview(item)}
                                  >
                                    <ThumbsDown className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6">
                    <p className="text-sm text-gray-600">
                      Page {currentPage} of {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Task Review Modal */}
      <TaskReviewModal
        open={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        submission={selectedSubmission}
        onApprove={handleApproveTask}
        onReject={handleRejectTask}
      />

      {/* Task Submission View */}
      <TaskSubmissionView
        task={selectedSubmission}
        open={showSubmissionView}
        onClose={() => setShowSubmissionView(false)}
      />
    </div>
  )
}