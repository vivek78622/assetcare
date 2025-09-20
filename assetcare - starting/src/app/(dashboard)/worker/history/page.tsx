'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { History, Calendar, CheckCircle, Clock, AlertTriangle, Search, Filter, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/context/FirebaseAuthContext'
import { useReports } from '@/hooks/useReports'
import { ReportsCharts } from '@/components/reports/ReportsCharts'
import { TasksTable } from '@/components/reports/TasksTable'
import { TaskSubmissionView } from '@/components/tasks/TaskSubmissionView'

export default function WorkerHistoryPage() {
  const { userProfile } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('30')
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [showSubmissionView, setShowSubmissionView] = useState(false)
  
  const { reports, loading } = useReports({
    worker: userProfile?.uid,
    status: statusFilter === 'all' ? undefined : statusFilter
  })

  const filteredReports = reports.filter(report => {
    // Search filter
    const matchesSearch = !searchTerm || 
      report.taskName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.equipmentName?.toLowerCase().includes(searchTerm.toLowerCase())
    
    // Status filter
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter
    
    // Date range filter
    const matchesDateRange = (() => {
      if (!report.completedAt && !report.createdAt) return true
      
      const reportDate = report.completedAt?.toDate ? report.completedAt.toDate() : 
                        report.createdAt?.toDate ? report.createdAt.toDate() : 
                        report.completedAt && typeof report.completedAt === 'string' ? new Date(report.completedAt) : 
                        report.createdAt && typeof report.createdAt === 'string' ? new Date(report.createdAt) : new Date()
      
      const now = new Date()
      const daysAgo = parseInt(dateFilter)
      const filterDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000))
      
      return reportDate >= filterDate
    })()
    
    return matchesSearch && matchesStatus && matchesDateRange
  })

  const completedTasks = reports.filter(r => r.status === 'completed').length
  const totalTasks = reports.length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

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

  const getTaskStatusBadge = (status: string) => {
    const styles = {
      'not-started': 'bg-gray-100 text-gray-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      'submitted': 'bg-yellow-100 text-yellow-800',
      'approved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
      'completed': 'bg-emerald-100 text-emerald-800'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const getValidationStatus = (task: any) => {
    if (task.status === 'submitted') return 'Awaiting Manager Review'
    if (task.status === 'approved') return 'Approved by Manager'
    if (task.status === 'rejected') return 'Rejected - Needs Revision'
    return 'In Progress'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'in-progress': return <Clock className="h-4 w-4 text-blue-600" />
      case 'overdue': return <AlertTriangle className="h-4 w-4 text-red-600" />
      default: return <Clock className="h-4 w-4 text-yellow-600" />
    }
  }

  const handleExport = (format: 'csv') => {
    try {
      const exportData = filteredReports.map(report => ({
        'Task Name': report.taskName || 'N/A',
        'Equipment': report.equipmentName || 'N/A',
        'Status': report.status || 'pending',
        'Completed Date': formatDate(report.completedAt),
        'Remarks': report.remarks || 'N/A'
      }))
      
      const csvContent = convertToCSV(exportData)
      downloadFile(csvContent, `my_task_history_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv')
      
    } catch (error) {
      console.error('Export failed:', error)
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task History</h1>
          <p className="text-gray-600">Your completed and past maintenance tasks</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => handleExport('csv')} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                  <p className="text-3xl font-bold text-gray-900">{totalTasks}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <History className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-3xl font-bold text-green-600">{completedTasks}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                  <p className="text-3xl font-bold text-indigo-600">{completionRate}%</p>
                </div>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search tasks or equipment..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value) => {
              setStatusFilter(value)
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={(value) => {
              setDateFilter(value)
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end mt-4">
            <button 
              onClick={() => {
                setSearchTerm('')
                setStatusFilter('all')
                setDateFilter('30')
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Charts Section */}
      <ReportsCharts />

      {/* Task History Cards */}
      <Card>
        <CardHeader>
          <CardTitle>Task History</CardTitle>
          <p className="text-sm text-gray-600">
            Showing {filteredReports.length} of {reports.length} tasks
          </p>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="h-24 bg-gray-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="text-center py-12">
              <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No task history found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-semibold">{task.taskName}</h3>
                            <p className="text-sm text-gray-600">{task.equipmentName}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getTaskStatusBadge(task.status)}>
                              {getValidationStatus(task)}
                            </Badge>
                            {(task as any).workerSubmission && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedTask(task)
                                  setShowSubmissionView(true)
                                }}
                              >
                                View Details
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        {/* Submission Details */}
                        {(task as any).workerSubmission && (
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <p className="text-xs text-blue-600 mb-1">Submitted:</p>
                            <p className="text-sm">{(task as any).workerSubmission.submittedAt?.toDate?.()?.toLocaleString()}</p>
                            {(task as any).workerSubmission.photos?.length > 0 && (
                              <p className="text-xs text-blue-600 mt-1">
                                📷 {(task as any).workerSubmission.photos.length} photos attached
                              </p>
                            )}
                          </div>
                        )}
                        
                        {/* Manager Feedback */}
                        {(task as any).managerApproval?.comment && (
                          <div className={`p-3 rounded-lg ${
                            (task as any).managerApproval?.status === 'approved' ? 'bg-green-50' : 'bg-red-50'
                          }`}>
                            <p className={`text-xs mb-1 ${
                              (task as any).managerApproval?.status === 'approved' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              Manager Feedback:
                            </p>
                            <p className="text-sm">{(task as any).managerApproval.comment}</p>
                          </div>
                        )}
                        
                        <div className="flex justify-between items-center text-xs text-gray-500">
                          <span>Due: {formatDate((task as any).dueDate)}</span>
                          <span>Completed: {formatDate(task.completedAt)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Task Submission View */}
      <TaskSubmissionView
        task={selectedTask}
        open={showSubmissionView}
        onClose={() => setShowSubmissionView(false)}
      />
    </div>
  )
}