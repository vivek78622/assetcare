'use client'

import { useState, useEffect } from 'react'
import { X, Calendar, User, Wrench, Clock, CheckCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { usePMTasks } from '@/hooks/usePMTasks'
import { useAuth } from '@/context/FirebaseAuthContext'
import { equipmentAPI, workersAPI } from '@/lib/api'
import { toast } from '@/lib/utils'
import { useConfirmDialog } from '@/hooks/useConfirmDialog'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'

interface TaskDetailModalProps {
  task: any
  onClose: () => void
  onTaskUpdated?: () => void
}

export function TaskDetailModal({ task, onClose, onTaskUpdated }: TaskDetailModalProps) {
  const { userProfile } = useAuth()
  const { updateTask, markComplete, deleteTask } = usePMTasks()
  const [loading, setLoading] = useState(false)
  const { isOpen, config, isLoading, showConfirmDialog, closeDialog, handleConfirm } = useConfirmDialog()
  const [isEditing, setIsEditing] = useState(false)
  const [remarks, setRemarks] = useState(task?.remarks || '')
  const [equipmentName, setEquipmentName] = useState('')
  const [workerName, setWorkerName] = useState('')
  const [editData, setEditData] = useState({
    title: task?.title || task?.taskName || '',
    priority: task?.priority || task?.extendedProps?.priority || 'medium',
    status: task?.status || task?.extendedProps?.status || 'not-started',
    dueDate: task?.dueDate?.toDate?.()?.toISOString()?.split('T')[0] || 
             task?.start?.toISOString()?.split('T')[0] || 
             new Date().toISOString().split('T')[0]
  })

  // Resolve equipment and worker names
  useEffect(() => {
    const resolveNames = async () => {
      if (!userProfile?.companyId || !task) return
      
      try {
        const [equipment, workers] = await Promise.all([
          equipmentAPI.getEquipment(userProfile.companyId),
          workersAPI.getWorkers(userProfile.companyId)
        ])
        
        const equipmentId = task.equipmentId || task.extendedProps?.equipmentId
        const assignedTo = task.assignedTo || task.extendedProps?.assignedTo
        
        const foundEquipment = equipment.find(eq => eq.id === equipmentId)
        const foundWorker = workers.find(w => w.id === assignedTo || w.uid === assignedTo)
        
        setEquipmentName(task.equipmentName || foundEquipment?.name || task.equipment || 'Unknown Equipment')
        setWorkerName(task.assignedToName || foundWorker?.name || 'Unknown Worker')
      } catch (error) {
        console.error('Failed to resolve names:', error)
        setEquipmentName(task.equipment || 'Unknown Equipment')
        setWorkerName('Unknown Worker')
      }
    }
    
    resolveNames()
  }, [task, userProfile?.companyId])

  if (!task) return null

  const isManager = userProfile?.role === 'manager'
  const isAssignedWorker = userProfile?.uid === task.assignedTo

  const getStatusBadge = (status: string) => {
    const styles = {
      'pending': 'bg-yellow-100 text-yellow-700',
      'in-progress': 'bg-blue-100 text-blue-700',
      'completed': 'bg-green-100 text-green-700',
      'overdue': 'bg-red-100 text-red-700'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const getPriorityBadge = (priority: string) => {
    const styles = {
      'critical': 'bg-red-100 text-red-700',
      'high': 'bg-orange-100 text-orange-700',
      'medium': 'bg-yellow-100 text-yellow-700',
      'low': 'bg-green-100 text-green-700'
    }
    return styles[priority as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const { Timestamp } = await import('firebase/firestore')
      await updateTask(task.id, {
        taskName: editData.title,
        title: editData.title,
        priority: editData.priority,
        status: editData.status,
        dueDate: editData.dueDate ? Timestamp.fromDate(new Date(editData.dueDate)) : undefined
      })
      toast.success('Task updated successfully')
      setIsEditing(false)
      onTaskUpdated?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update task')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkComplete = async () => {
    setLoading(true)
    try {
      await markComplete(task.id, remarks)
      
      // Log completion to reports
      const { ReportService } = await import('@/lib/reportService')
      if (userProfile?.companyId) {
        await ReportService.logTaskCompletion(
          task.id,
          task.title,
          task.equipmentId || '',
          task.equipment || '',
          task.assignedTo,
          userProfile.uid,
          userProfile.companyId,
          remarks
        )
      }
      
      toast.success('Task marked as completed')
      onClose()
      onTaskUpdated?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to complete task')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    showConfirmDialog({
      title: 'Delete Task',
      message: `Are you sure you want to delete "${task.title || task.taskName}"? This action cannot be undone and will remove all task data.`,
      confirmText: 'Delete Task',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: async () => {
        try {
          setLoading(true)
          await deleteTask(task.id)
          toast.success('Task deleted successfully')
          onClose()
          onTaskUpdated?.()
        } catch (error: any) {
          toast.error(error.message || 'Failed to delete task')
          throw error
        } finally {
          setLoading(false)
        }
      }
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Task Details</h2>
              <div className="flex items-center gap-3">
                <Badge className={getStatusBadge(task.status || task.extendedProps?.status)}>
                  {task.status || task.extendedProps?.status}
                </Badge>
                <Badge className={getPriorityBadge(task.priority || task.extendedProps?.priority)}>
                  {task.priority || task.extendedProps?.priority} priority
                </Badge>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Task Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Task Title</Label>
                {isEditing && isManager ? (
                  <Input
                    value={editData.title}
                    onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
                    disabled={loading}
                  />
                ) : (
                  <p className="font-medium text-gray-900">{task.title || task.taskName}</p>
                )}
              </div>
              
              <div>
                <Label>Equipment</Label>
                <p className="font-medium text-gray-900">{equipmentName}</p>
              </div>

              <div>
                <Label>Priority</Label>
                {isEditing && isManager ? (
                  <Select value={editData.priority} onValueChange={(value) => setEditData(prev => ({ ...prev, priority: value }))} disabled={loading}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getPriorityBadge(task.priority || task.extendedProps?.priority)}>
                    {task.priority || task.extendedProps?.priority}
                  </Badge>
                )}
              </div>

              <div>
                <Label>Status</Label>
                {isEditing && isManager ? (
                  <Select value={editData.status} onValueChange={(value) => setEditData(prev => ({ ...prev, status: value }))} disabled={loading}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getStatusBadge(task.status || task.extendedProps?.status)}>
                    {task.status || task.extendedProps?.status}
                  </Badge>
                )}
              </div>

              <div>
                <Label>Due Date</Label>
                {isEditing && isManager ? (
                  <Input
                    type="date"
                    value={editData.dueDate}
                    onChange={(e) => setEditData(prev => ({ ...prev, dueDate: e.target.value }))}
                    disabled={loading}
                  />
                ) : (
                  <p className="font-medium text-gray-900">
                    {task.dueDate?.toDate?.()?.toLocaleDateString() || 
                     (task.start ? new Date(task.start).toLocaleDateString() : 'No due date')}
                  </p>
                )}
              </div>

              <div>
                <Label>Assigned To</Label>
                <p className="font-medium text-gray-900">{workerName}</p>
              </div>
            </div>

            {/* Description */}
            {task.description && (
              <div>
                <Label>Description</Label>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{task.description}</p>
              </div>
            )}

            {/* Location */}
            {task.location && (
              <div>
                <Label>Location</Label>
                <p className="font-medium text-gray-900">{task.location}</p>
              </div>
            )}

            {/* Worker Remarks */}
            {(isAssignedWorker || task.remarks) && (
              <div>
                <Label>Remarks</Label>
                {isAssignedWorker && task.status !== 'completed' ? (
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add your remarks or notes..."
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    rows={3}
                    disabled={loading}
                  />
                ) : (
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{task.remarks || 'No remarks'}</p>
                )}
              </div>
            )}

            {/* Completion Date */}
            {task.completionDate && (
              <div>
                <Label>Completed On</Label>
                <p className="font-medium text-green-600">
                  {task.completionDate.toDate?.()?.toLocaleString() || new Date(task.completionDate).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between pt-6 border-t mt-6">
            <div>
              {isManager && (
                <Button
                  variant="outline"
                  onClick={handleDelete}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                  disabled={loading}
                >
                  Delete Task
                </Button>
              )}
            </div>
            
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} disabled={loading}>
                Close
              </Button>
              
              {isManager && (
                <>
                  {isEditing ? (
                    <>
                      <Button variant="outline" onClick={() => setIsEditing(false)} disabled={loading}>
                        Cancel
                      </Button>
                      <Button onClick={handleSave} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700">
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => setIsEditing(true)} disabled={loading}>
                      Edit Task
                    </Button>
                  )}
                </>
              )}
              
              {isAssignedWorker && task.status !== 'completed' && (
                <Button onClick={handleMarkComplete} disabled={loading} className="bg-green-600 hover:bg-green-700">
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Mark Complete
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>
      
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
    </div>
  )
}