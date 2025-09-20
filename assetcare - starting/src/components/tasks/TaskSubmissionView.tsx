'use client'

import { useState } from 'react'
import { X, Camera, FileText, Download, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface TaskSubmissionViewProps {
  task: any
  open: boolean
  onClose: () => void
}

export function TaskSubmissionView({ task, open, onClose }: TaskSubmissionViewProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null)

  if (!open || !task) return null

  const submission = task.workerSubmission || {}
  const photos = submission.photos || []
  const attachments = submission.attachments || []

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold">{task.taskName}</h2>
              <p className="text-gray-600">{task.equipmentName}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <Badge className={
                task.status === 'approved' ? 'bg-green-100 text-green-800' :
                task.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }>
                {task.status?.toUpperCase() || 'SUBMITTED'}
              </Badge>
            </div>

            {/* Submission Date */}
            {submission.submittedAt && (
              <div>
                <span className="text-sm font-medium">Submitted:</span>
                <span className="ml-2 text-sm text-gray-600">
                  {submission.submittedAt.toDate?.()?.toLocaleString() || 'N/A'}
                </span>
              </div>
            )}

            {/* Photos */}
            {photos.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Camera className="h-4 w-4" />
                  <span className="text-sm font-medium">Photos ({photos.length})</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((photo: string, index: number) => (
                    <div key={index} className="relative group cursor-pointer">
                      <img
                        src={photo}
                        alt={`Evidence ${index + 1}`}
                        className="w-full h-20 object-cover rounded border"
                        onClick={() => setSelectedPhoto(photo)}
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                        <Eye className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Remarks */}
            {submission.remark && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4" />
                  <span className="text-sm font-medium">Worker Notes</span>
                </div>
                <div className="p-3 bg-gray-50 rounded border">
                  <p className="text-sm">{submission.remark}</p>
                </div>
              </div>
            )}

            {/* Attachments */}
            {attachments.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Download className="h-4 w-4" />
                  <span className="text-sm font-medium">Attachments ({attachments.length})</span>
                </div>
                <div className="space-y-2">
                  {attachments.map((file: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                      <span className="text-sm">{file.name || `Attachment ${index + 1}`}</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Manager Feedback */}
            {task.managerApproval?.comment && (
              <div>
                <span className="text-sm font-medium">Manager Feedback:</span>
                <div className={`p-3 rounded border mt-2 ${
                  task.status === 'approved' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <p className="text-sm">{task.managerApproval.comment}</p>
                  {task.managerApproval.reviewedAt && (
                    <p className="text-xs text-gray-500 mt-1">
                      Reviewed: {task.managerApproval.reviewedAt.toDate?.()?.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Photo Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-60 p-4">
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
    </div>
  )
}