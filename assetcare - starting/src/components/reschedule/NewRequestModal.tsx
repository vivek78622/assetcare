'use client'

import { useState, useEffect } from 'react'
import { X, Calendar, Wrench, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/FirebaseAuthContext'
import { usePMTasks } from '@/hooks/usePMTasks'
import { Timestamp } from 'firebase/firestore'

interface NewRequestModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (request: any) => void
}

export function NewRequestModal({ open, onClose, onSubmit }: NewRequestModalProps) {
  const { userProfile } = useAuth()
  const { tasks } = usePMTasks({ assignedTo: userProfile?.uid })
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    taskId: '',
    requestedDate: '',
    reason: ''
  })

  if (!open) return null

  const assignedTasks = tasks.filter(task => 
    task.assignedTo === userProfile?.uid && 
    task.status !== 'completed'
  )
  
  const selectedTask = assignedTasks.find(task => task.id === formData.taskId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTask || !formData.requestedDate || !formData.reason.trim()) return

    setLoading(true)
    try {
      const request = {
        taskId: formData.taskId,
        taskName: selectedTask.title,
        equipmentId: selectedTask.equipmentId,
        equipmentName: selectedTask.equipment,
        originalDate: selectedTask.dueDate,
        requestedDate: Timestamp.fromDate(new Date(formData.requestedDate)),
        requestedBy: `${userProfile?.firstName} ${userProfile?.lastName}`.trim() || userProfile?.email || 'Worker',
        workerRole: 'Worker',
        reason: formData.reason.trim()
      }

      await onSubmit(request)
      setFormData({ taskId: '', requestedDate: '', reason: '' })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({ taskId: '', requestedDate: '', reason: '' })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Submit Reschedule Request</h2>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => {
                onClose()
                resetForm()
              }}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Task Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Task *
            </label>
            <Select 
              value={formData.taskId} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, taskId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a task to reschedule" />
              </SelectTrigger>
              <SelectContent>
                {assignedTasks.map(task => (
                  <SelectItem key={task.id} value={task.id!}>
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-xs text-gray-500">Due: {task.dueDate.toDate().toLocaleDateString()}</p>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Task Details Preview */}
          {selectedTask && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-900">Task Details</span>
              </div>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">Equipment:</span> {selectedTask.equipment}</p>
                <p><span className="text-gray-600">Current Due Date:</span> {selectedTask.dueDate.toDate().toLocaleDateString()}</p>
                <p><span className="text-gray-600">Equipment ID:</span> {selectedTask.equipmentId}</p>
              </div>
            </div>
          )}

          {/* New Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Requested New Date *
            </label>
            <Input
              type="date"
              value={formData.requestedDate}
              onChange={(e) => setFormData(prev => ({ ...prev, requestedDate: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Reschedule *
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              placeholder="Please explain why you need to reschedule this task..."
              className="w-full p-3 border border-gray-300 rounded-lg resize-none h-24 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Be specific about the reason (e.g., equipment unavailable, parts not delivered, safety concerns)
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => {
                onClose()
                resetForm()
              }}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
              disabled={loading || !formData.taskId || !formData.requestedDate || !formData.reason.trim()}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Request
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}