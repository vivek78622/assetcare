'use client'

import { useState } from 'react'
import { X, Calendar, User, Wrench, Clock, CheckCircle, AlertTriangle, Trash2, FileText, Image, Download, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PMTask } from '@/lib/services/taskService'
import { useConfirmDialog } from '@/hooks/useConfirmDialog'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'

interface TaskDetailModalProps {
  task: PMTask | null
  onClose: () => void
  workers: any[]
  onReassign: (taskId: string, workerId: string) => void
  onDelete?: (taskId: string) => void
}

export function TaskDetailModal({ task, onClose, workers, onReassign, onDelete }: TaskDetailModalProps) {
  const { isOpen, config, isLoading, showConfirmDialog, closeDialog, handleConfirm } = useConfirmDialog()
  
  if (!task) return null

  const worker = workers.find(w => w.id === task.assignedTo)

  const handleDeleteTask = () => {
    showConfirmDialog({
      title: 'Delete Task',
      message: `Are you sure you want to delete "${task.taskName}"? This action cannot be undone and will remove all task data permanently.`,
      confirmText: 'Delete Task',
      type: 'danger',
      onConfirm: async () => {
        if (onDelete && task.id) {
          onDelete(task.id)
          onClose()
        }
      }
    })
  }

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800',
      high: 'bg-orange-100 text-orange-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    }
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusColor = (status: string) => {
    const colors = {
      'not-started': 'bg-gray-100 text-gray-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />
      case 'in-progress': return <Clock className="h-4 w-4" />
      case 'overdue': return <AlertTriangle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-2xl mb-2">{task.taskName}</CardTitle>
              <div className="flex items-center gap-3">
                <Badge className={getStatusColor(task.status)}>
                  {getStatusIcon(task.status)}
                  {task.status.replace('-', ' ').toUpperCase()}
                </Badge>
                <Badge className={getPriorityColor(task.priority)}>
                  {task.priority.toUpperCase()} PRIORITY
                </Badge>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* Task Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Wrench className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Equipment</p>
                <p className="font-medium">{task.equipment}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Assigned To</p>
                <p className="font-medium">{worker?.name || 'Unknown Worker'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Due Date</p>
                <p className="font-medium">{task.dueDate.toDate().toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Created</p>
                <p className="font-medium">{task.createdAt.toDate().toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{task.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-indigo-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${task.progress}%` }}
              />
            </div>
          </div>

          {/* Worker Submission Details */}
          {(task.status === 'completed' || task.status === 'submitted') && task.workerSubmission && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Worker Submission</h3>
              
              {/* Submitted Photos */}
              {task.workerSubmission.photos && task.workerSubmission.photos.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Image className="h-4 w-4" />
                    Submitted Photos ({task.workerSubmission.photos.length})
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {task.workerSubmission.photos.map((photo: string, index: number) => (
                      <div key={index} className="relative group">
                        <img 
                          src={photo} 
                          alt={`Submission photo ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => window.open(photo, '_blank')}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 rounded-lg transition-colors flex items-center justify-center">
                          <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Submitted Files */}
              {task.workerSubmission.attachments && task.workerSubmission.attachments.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Submitted Files ({task.workerSubmission.attachments.length})
                  </h4>
                  <div className="space-y-2">
                    {task.workerSubmission.attachments.map((file: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-sm">{file.name || `File ${index + 1}`}</p>
                            <p className="text-xs text-gray-500">{file.size || 'Unknown size'}</p>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => window.open(file.url || file, '_blank')}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Worker Remarks */}
              {task.workerSubmission.remark && (
                <div>
                  <h4 className="font-medium mb-2">Worker Remarks</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{task.workerSubmission.remark}</p>
                </div>
              )}
              
              {/* Submission Date */}
              {task.workerSubmission.submittedAt && (
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-blue-600">Submitted On</p>
                    <p className="font-medium text-blue-800">
                      {task.workerSubmission.submittedAt.toDate().toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fallback Remarks */}
          {task.remarks && !(task.status === 'completed' || task.status === 'submitted') && (
            <div>
              <h3 className="font-semibold mb-2">Worker Remarks</h3>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{task.remarks}</p>
            </div>
          )}

          {/* Completion Date */}
          {task.completionDate && (
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Completed On</p>
                <p className="font-medium text-green-800">
                  {task.completionDate.toDate().toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-between pt-4 border-t">
            <div className="flex items-end gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Reassign Task</p>
                <Select onValueChange={(workerId) => onReassign(task.id!, workerId)}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select new worker" />
                  </SelectTrigger>
                  <SelectContent>
                    {workers.filter(w => w.id !== task.assignedTo).map(worker => (
                      <SelectItem key={worker.id} value={worker.id}>
                        {worker.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {onDelete && (
                <Button
                  variant="outline"
                  onClick={handleDeleteTask}
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Task
                </Button>
              )}
            </div>
            
            <Button onClick={onClose} className="bg-indigo-600 hover:bg-indigo-700">
              Close
            </Button>
          </div>
        </CardContent>
        <ConfirmationDialog
          isOpen={isOpen}
          onClose={closeDialog}
          onConfirm={handleConfirm}
          title={config?.title || ''}
          message={config?.message || ''}
          confirmText={config?.confirmText}
          cancelText={config?.cancelText}
          type={config?.type}
          isLoading={isLoading}
        />
      </Card>
    </div>
  )
}