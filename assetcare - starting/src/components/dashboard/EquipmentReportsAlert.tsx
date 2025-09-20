'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  X, 
  Eye, 
  Wrench,
  User,
  Calendar,
  MessageSquare
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/FirebaseAuthContext'
import { EquipmentReportService, EquipmentReport } from '@/lib/services/equipmentReportService'
import { toast } from '@/lib/utils'

export function EquipmentReportsAlert() {
  const { userProfile } = useAuth()
  const [reports, setReports] = useState<EquipmentReport[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedReport, setSelectedReport] = useState<EquipmentReport | null>(null)
  const [managerNotes, setManagerNotes] = useState('')
  const [newStatus, setNewStatus] = useState<EquipmentReport['status']>('open')

  useEffect(() => {
    if (userProfile?.companyId && userProfile?.role === 'manager') {
      loadReports()
      // Set up polling for updates
      const interval = setInterval(loadReports, 60000) // Poll every minute
      return () => clearInterval(interval)
    }
  }, [userProfile?.companyId, userProfile?.role])

  const loadReports = async () => {
    if (!userProfile?.companyId) return
    try {
      const openReports = await EquipmentReportService.getOpenReports(userProfile.companyId)
      setReports(openReports)
    } catch (error) {
      console.error('Error loading reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-4 w-4" />
      case 'high': return <AlertTriangle className="h-4 w-4" />
      case 'medium': return <Clock className="h-4 w-4" />
      case 'low': return <CheckCircle className="h-4 w-4" />
      default: return <Wrench className="h-4 w-4" />
    }
  }

  const getIssueTypeLabel = (type: string) => {
    const types = {
      mechanical: 'Mechanical Failure',
      electrical: 'Electrical Issue',
      performance: 'Performance Issue',
      safety: 'Safety Concern',
      maintenance: 'Maintenance Required',
      other: 'Other'
    }
    return types[type as keyof typeof types] || type
  }

  const handleUpdateStatus = async (report: EquipmentReport) => {
    if (!userProfile?.uid) return

    try {
      const result = await EquipmentReportService.updateReportStatus(
        report.id!,
        newStatus,
        userProfile.uid,
        managerNotes
      )

      if (result.success) {
        toast.success('Report status updated successfully')
        setSelectedReport(null)
        setManagerNotes('')
        setNewStatus('open')
      } else {
        toast.error('Failed to update report status')
      }
    } catch (error) {
      toast.error('Failed to update report status')
    }
  }

  const formatTimeAgo = (timestamp: any) => {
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

  if (loading) {
    return (
      <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
        </div>
      </Card>
    )
  }

  if (reports.length === 0) {
    return (
      <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl p-6">
        <div className="text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Reports</h3>
          <p className="text-gray-600">All equipment issues have been resolved</p>
        </div>
      </Card>
    )
  }

  return (
    <>
      <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Equipment Issues</h3>
                <p className="text-gray-600">Active equipment reports requiring attention</p>
              </div>
            </div>
            <Badge className="bg-red-100 text-red-800 border-red-200">
              {reports.length} Active
            </Badge>
          </div>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {reports.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl border-2 border-gray-100 p-4 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Badge className={`${getSeverityColor(report.severity)} border`}>
                        <div className="flex items-center gap-1">
                          {getSeverityIcon(report.severity)}
                          <span className="text-xs font-medium capitalize">{report.severity}</span>
                        </div>
                      </Badge>
                      <div>
                        <h4 className="font-semibold text-gray-900">{report.equipmentName}</h4>
                        <p className="text-sm text-gray-600">{getIssueTypeLabel(report.issueType)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{formatTimeAgo(report.reportedAt)}</p>
                      <p className="text-xs text-gray-600">by {report.reportedByName}</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-700 mb-3 line-clamp-2">{report.description}</p>

                  {report.immediateAction && (
                    <div className="mb-3 p-2 bg-blue-50 rounded-lg">
                      <p className="text-xs font-medium text-blue-800 mb-1">Immediate Action Taken:</p>
                      <p className="text-xs text-blue-700">{report.immediateAction}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Wrench className="h-3 w-3" />
                      <span>Equipment ID: {report.equipmentId}</span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => setSelectedReport(report)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Review
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </Card>

      {/* Report Detail Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Equipment Issue Report</h2>
                      <p className="text-sm text-gray-600">{selectedReport.equipmentName}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Report Details */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Issue Type</label>
                      <p className="text-sm text-gray-900">{getIssueTypeLabel(selectedReport.issueType)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Severity</label>
                      <Badge className={`${getSeverityColor(selectedReport.severity)} border mt-1`}>
                        {getSeverityIcon(selectedReport.severity)}
                        <span className="ml-1 capitalize">{selectedReport.severity}</span>
                      </Badge>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Reported By</label>
                      <p className="text-sm text-gray-900">{selectedReport.reportedByName}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Reported At</label>
                      <p className="text-sm text-gray-900">
                        {selectedReport.reportedAt.toDate().toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Issue Description</label>
                    <p className="text-sm text-gray-900 mt-1 p-3 bg-gray-50 rounded-lg">
                      {selectedReport.description}
                    </p>
                  </div>

                  {selectedReport.immediateAction && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Immediate Action Taken</label>
                      <p className="text-sm text-gray-900 mt-1 p-3 bg-blue-50 rounded-lg">
                        {selectedReport.immediateAction}
                      </p>
                    </div>
                  )}

                  {/* Manager Action */}
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Manager Action</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Update Status</label>
                        <Select value={newStatus} onValueChange={(value: any) => setNewStatus(value)}>
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="open">Open</SelectItem>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                            <SelectItem value="closed">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-700">Manager Notes</label>
                        <Textarea
                          value={managerNotes}
                          onChange={(e) => setManagerNotes(e.target.value)}
                          placeholder="Add notes about actions taken or resolution..."
                          rows={3}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={() => setSelectedReport(null)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => handleUpdateStatus(selectedReport)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Update Report
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}