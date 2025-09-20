'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, X, Eye, Download, MessageSquare, ThumbsUp, ThumbsDown, Calendar, User, AlertTriangle, Camera, FileText, Wrench, Shield } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { toast } from '@/lib/utils'

interface TaskSubmission {
  id: string
  taskName: string
  equipment: string
  workerName: string
  submittedAt: Date
  
  // Enhanced submission data
  workerSubmission?: {
    checklistCompleted: any[]
    photos: string[]
    remark: string
    attachments: string[]
  }
  checklist: Array<{
    id: string
    description: string
    completed: boolean
  }>
  managerApproval?: {
    status: 'pending' | 'approved' | 'rejected'
    comment?: string
    reviewedAt?: Date
    reviewedBy?: string
  }
  status: 'submitted' | 'approved' | 'rejected'
}

interface TaskReviewModalProps {
  open: boolean
  onClose: () => void
  submission: TaskSubmission | null
  onApprove: (submissionId: string, managerComment?: string) => Promise<void>
  onReject: (submissionId: string, managerComment: string) => Promise<void>
}

export function TaskReviewModal({ open, onClose, submission, onApprove, onReject }: TaskReviewModalProps) {
  const [managerComment, setManagerComment] = useState('')
  const [processing, setProcessing] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null)

  if (!submission) return null

  const handleApprove = async () => {
    try {
      setProcessing(true)
      await onApprove(submission.id, managerComment.trim() || undefined)
      toast.success('Task approved and marked as completed')
      onClose()
    } catch (error) {
      toast.error('Failed to approve task')
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!managerComment.trim()) {
      toast.error('Please provide a reason for rejection')
      return
    }

    try {
      setProcessing(true)
      await onReject(submission.id, managerComment.trim())
      toast.success('Task rejected and sent back to worker')
      onClose()
    } catch (error) {
      toast.error('Failed to reject task')
    } finally {
      setProcessing(false)
    }
  }

  const completedItems = submission.workerSubmission?.checklistCompleted?.filter(Boolean).length || 0
  const totalItems = submission.checklist?.length || 0
  const completionRate = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'submitted': return 'bg-yellow-100 text-yellow-800'
      case 'overdue': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0">
          {/* Task Summary Header */}
          <Card className="border-0 border-b rounded-none">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2">{submission.taskName}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Wrench className="h-4 w-4" />
                      {submission.equipment}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {submission.workerName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {submission.submittedAt?.toLocaleDateString?.() || 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getPriorityColor('medium')}>MEDIUM</Badge>
                  <Badge className={getStatusColor(submission.status)}>
                    {submission.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Two Column Layout */}
          <div className="grid grid-cols-2 gap-6 p-6">
            {/* Left Column - Manager Setup (Reference) */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Task Setup (Reference)
              </h3>
              
              {/* Original Checklist */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Checklist Items</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {(submission.checklist || []).map((item, index) => (
                    <div key={item.id} className="flex items-center gap-2 text-sm">
                      <div className="w-4 h-4 border rounded flex items-center justify-center">
                        <span className="text-xs">{index + 1}</span>
                      </div>
                      <span>{item.description}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Tools & Materials */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Wrench className="h-4 w-4" />
                    Tools & Materials
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline">Wrench Set</Badge>
                    <Badge variant="outline">Safety Gloves</Badge>
                    <Badge variant="outline">Multimeter</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Safety Instructions */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Safety Instructions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• Ensure power is disconnected</li>
                    <li>• Wear appropriate PPE</li>
                    <li>• Follow lockout/tagout procedures</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Worker Submission (Main Focus) */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Worker Submission
              </h3>

              {/* Compliance Status */}
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-blue-900">Compliance Status</span>
                    <Badge className="bg-blue-100 text-blue-800">
                      {completedItems}/{totalItems} Complete
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      {submission.workerSubmission?.photos?.length > 0 ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <X className="h-4 w-4 text-red-600" />
                      )}
                      <span>Photo Evidence</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {submission.workerSubmission?.remark ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <X className="h-4 w-4 text-red-600" />
                      )}
                      <span>Worker Remarks</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Checklist Results */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Checklist Results</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {(submission.checklist || []).map((item, index) => {
                    const workerCompleted = submission.workerSubmission?.checklistCompleted?.[index]?.completed || false
                    return (
                      <div key={item.id} className="flex items-center gap-3 p-2 rounded border">
                        {workerCompleted ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <X className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-sm flex-1">{item.description}</span>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              {/* Worker Remarks */}
              {submission.workerSubmission?.remark && (
                <Card className="border-green-200 bg-green-50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Worker Remarks
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-green-900">{submission.workerSubmission.remark}</p>
                  </CardContent>
                </Card>
              )}

              {/* Worker Photos */}
              {submission.workerSubmission?.photos && submission.workerSubmission.photos.length > 0 && (
                <Card className="border-purple-200 bg-purple-50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      Photo Evidence ({submission.workerSubmission.photos.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {submission.workerSubmission.photos.map((photo, index) => (
                        <div key={index} className="relative group cursor-pointer">
                          <img
                            src={photo}
                            alt={`Evidence ${index + 1}`}
                            className="w-full h-20 object-cover rounded border"
                            onClick={() => setSelectedPhoto(photo)}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all rounded flex items-center justify-center">
                            <Eye className="h-4 w-4 text-white opacity-0 group-hover:opacity-100" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}



              {/* Worker Attachments */}
              {submission.workerSubmission?.attachments && submission.workerSubmission.attachments.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Download className="h-4 w-4" />
                      Attachments ({submission.workerSubmission.attachments.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {submission.workerSubmission.attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">{file}</span>
                        <Button size="sm" variant="outline">
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sticky Footer - Manager Actions */}
          {submission.status === 'submitted' && (
            <div className="sticky bottom-0 bg-white border-t p-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="manager-comment">Manager Comments</Label>
                  <Textarea
                    id="manager-comment"
                    placeholder="Add feedback for the worker..."
                    value={managerComment}
                    onChange={(e) => setManagerComment(e.target.value)}
                    rows={2}
                    className="mt-1"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleApprove}
                    disabled={processing}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <ThumbsUp className="h-4 w-4 mr-2" />
                    Approve & Complete
                  </Button>
                  <Button
                    onClick={handleReject}
                    disabled={processing || !managerComment.trim()}
                    variant="destructive"
                    className="flex-1"
                  >
                    <ThumbsDown className="h-4 w-4 mr-2" />
                    Reject & Send Back
                  </Button>
                  <Button
                    variant="outline"
                    className="px-6"
                    onClick={onClose}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Previous Manager Decision */}
          {submission.status !== 'submitted' && (
            <div className="p-6 border-t">
              <Card className="bg-gray-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="h-4 w-4 text-gray-600" />
                    <span className="font-medium text-gray-900">Manager Decision</span>
                  </div>
                  <p className="text-sm text-gray-700">
                    This task has been {submission.status} by the manager.
                  </p>
                </CardContent>
              </Card>
              <div className="flex justify-end mt-4">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Photo Lightbox */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <img
              src={selectedPhoto}
              alt="Evidence"
              className="max-w-full max-h-full object-contain"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </>
  )
}