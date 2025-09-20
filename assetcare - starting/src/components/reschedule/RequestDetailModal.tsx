'use client'

import { useState } from 'react'
import { X, Check, XIcon, Calendar, User, Wrench, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface RequestDetailModalProps {
  request: any
  onClose: () => void
  onUpdateStatus: (requestId: string, status: string, remarks?: string) => void
}

export function RequestDetailModal({ request, onClose, onUpdateStatus }: RequestDetailModalProps) {
  const [managerRemarks, setManagerRemarks] = useState(request?.managerRemarks || '')
  const [suggestedDate, setSuggestedDate] = useState('')

  if (!request) return null

  const handleApprove = () => {
    onUpdateStatus(request.id, 'approved', managerRemarks)
    onClose()
  }

  const handleDecline = () => {
    onUpdateStatus(request.id, 'declined', managerRemarks)
    onClose()
  }

  const handleSuggestDate = () => {
    const remarks = `${managerRemarks}\nSuggested alternative date: ${new Date(suggestedDate).toLocaleDateString()}`
    onUpdateStatus(request.id, 'pending', remarks)
    onClose()
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'pending': 'bg-yellow-100 text-yellow-700',
      'approved': 'bg-emerald-100 text-emerald-700',
      'declined': 'bg-red-100 text-red-700'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Details</h2>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-gray-600">{request.id}</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(request.status)}`}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Task Details */}
          <Card className="border-0 bg-gray-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Wrench className="h-5 w-5 text-indigo-600" />
                Task Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Task Name</p>
                  <p className="font-medium">{request.taskName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Equipment</p>
                  <p className="font-medium">{request.equipmentName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Equipment ID</p>
                  <p className="font-mono text-sm">{request.equipmentId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Task ID</p>
                  <p className="font-mono text-sm">{request.taskId}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Request Details */}
          <Card className="border-0 bg-blue-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                Reschedule Request
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Original Due Date</p>
                  <p className="font-medium">{new Date(request.originalDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Requested New Date</p>
                  <p className="font-medium text-blue-600">{new Date(request.requestedDate).toLocaleDateString()}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Reason for Reschedule</p>
                <p className="text-gray-800 bg-white p-3 rounded-lg border">{request.reason}</p>
              </div>
            </CardContent>
          </Card>

          {/* Worker Information */}
          <Card className="border-0 bg-green-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-green-600" />
                Requested By
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Worker Name</p>
                  <p className="font-medium">{request.requestedBy}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Role</p>
                  <p className="font-medium">{request.workerRole}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Submitted At</p>
                  <p className="font-medium">{new Date(request.submittedAt).toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Manager Actions */}
          {request.status === 'pending' && (
            <Card className="border-0 bg-orange-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Manager Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Manager Remarks
                  </label>
                  <textarea
                    value={managerRemarks}
                    onChange={(e) => setManagerRemarks(e.target.value)}
                    placeholder="Add your remarks or feedback..."
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none h-20"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Suggest Alternative Date (Optional)
                  </label>
                  <Input
                    type="date"
                    value={suggestedDate}
                    onChange={(e) => setSuggestedDate(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Existing Manager Remarks */}
          {request.managerRemarks && request.status !== 'pending' && (
            <Card className="border-0 bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Manager Remarks</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-800">{request.managerRemarks}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {request.status === 'pending' && (
            <>
              {suggestedDate && (
                <Button 
                  onClick={handleSuggestDate}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Suggest Date
                </Button>
              )}
              <Button 
                onClick={handleDecline}
                variant="outline" 
                className="text-red-600 border-red-300 hover:bg-red-50"
              >
                <XIcon className="h-4 w-4 mr-2" />
                Decline
              </Button>
              <Button 
                onClick={handleApprove}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <Check className="h-4 w-4 mr-2" />
                Approve
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}