'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Download, Eye, Filter, FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { reportsAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'
import { toast } from '@/lib/utils'
import { useReportsData } from '@/hooks/useReportsData'
import { GenerateReportModal } from './GenerateReportModal'

interface TasksTableProps {
  reports?: any[]
  loading?: boolean
  searchTerm?: string
  onSearchChange?: (term: string) => void
  onExport?: (format: 'pdf' | 'excel' | 'csv') => void
}

export function TasksTable({ 
  reports: propReports, 
  loading: propLoading, 
  searchTerm: propSearchTerm = '', 
  onSearchChange, 
  onExport 
}: TasksTableProps) {
  const { userProfile } = useAuth()
  const { reports, tasks, loading } = useReportsData()
  const [searchTerm, setSearchTerm] = useState(propSearchTerm)
  const [showGenerateModal, setShowGenerateModal] = useState(false)
  
  // Use prop data if provided, otherwise use hook data
  const tableReports = propReports || reports || []
  const tableTasks = tasks || []
  const isLoading = propLoading ?? loading

  const handleSearchChange = (term: string) => {
    setSearchTerm(term)
    onSearchChange?.(term)
  }

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      if (onExport) {
        onExport(format)
      } else {
        // Use filtered data for export
        const exportData = filteredReports.map(report => ({
          'Task ID': report.taskId || report.id?.slice(-6) || 'N/A',
          'Equipment': report.equipmentName || 'N/A',
          'Task Name': report.taskName || 'N/A',
          'Assigned Worker': report.completedBy || report.assignedTo || 'N/A',
          'Status': report.status || 'pending',
          'Due Date': formatDate(report.dueDate),
          'Completed Date': formatDate(report.completedAt),
          'Remarks': report.remarks || 'N/A'
        }))
        
        const csvContent = convertToCSV(exportData)
        downloadFile(csvContent, `reports_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'csv' : format}`, 'text/csv')
        toast.success(`Exported ${format.toUpperCase()} successfully`)
      }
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

  // Combine reports and tasks for display
  const allData = [...tableReports, ...tableTasks.map(task => ({
    ...task,
    taskName: task.taskName || task.title,
    equipmentName: task.equipment || task.equipmentName,
    completedBy: task.assignedTo,
    completedAt: task.completionDate || task.updatedAt
  }))]

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const filteredReports = allData.filter(report =>
    report.taskName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.equipmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.completedBy?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedReports = filteredReports.slice(startIndex, startIndex + itemsPerPage)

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
      'in-progress': 'bg-blue-100 text-blue-800'
    }
    return variants[status as keyof typeof variants] || 'bg-gray-100 text-gray-800'
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Task History
            </CardTitle>
            <div className="flex gap-2">
              <Button 
                onClick={() => setShowGenerateModal(true)}
                className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
                size="sm"
              >
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
              <Button onClick={() => handleExport('csv')} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                CSV
              </Button>
              <Button onClick={() => handleExport('excel')} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Excel
              </Button>
              <Button onClick={() => handleExport('pdf')} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                PDF
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search tasks, equipment, workers..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
            <p className="text-sm text-gray-600">
              Showing {paginatedReports.length} of {filteredReports.length} tasks
            </p>
          </div>
        </CardHeader>
        <CardContent>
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
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Completed Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedReports.map((report, index) => (
                  <motion.tr
                    key={report.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-sm font-mono text-gray-600">
                      {report.taskId || report.id?.slice(-6)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {(report.equipmentName || 'N/A').replace(/[<>"'&]/g, (char) => {
                        const entities = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' }
                        return entities[char] || char
                      })}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {(report.taskName || 'N/A').replace(/[<>"'&]/g, (char) => {
                        const entities = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' }
                        return entities[char] || char
                      })}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {(report.completedBy || report.assignedTo || 'N/A').replace(/[<>"'&]/g, (char) => {
                        const entities = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' }
                        return entities[char] || char
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={getStatusBadge(report.status)}>
                        {report.status || 'pending'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatDate(report.dueDate)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatDate(report.completedAt)}
                    </td>
                    <td className="py-3 px-4">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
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
        </CardContent>
      </Card>
      
      <GenerateReportModal 
        open={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
      />
    </motion.div>
  )
}