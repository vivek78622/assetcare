'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, CheckSquare, FileText, Paperclip, Calendar, Clock, User, AlertTriangle, Play, Pause, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Task } from '@/types/task'

interface TaskDetailModalProps {
  task: Task | null
  onClose: () => void
  onStatusUpdate: (taskId: string, status: Task['status']) => void
  onProgressUpdate?: (taskId: string, progress: number) => void
  onNotesUpdate?: (taskId: string, notes: string) => void
}

export function TaskDetailModal({ task, onClose, onStatusUpdate, onProgressUpdate, onNotesUpdate }: TaskDetailModalProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState('')
  const [localProgress, setLocalProgress] = useState(0)
  const [isSavingNotes, setIsSavingNotes] = useState(false)

  // Update local state when task changes
  useState(() => {
    if (task) {
      setNotes(task.notes || '')
      setLocalProgress(task.progress || 0)
      // Initialize checklist items based on progress
      const totalItems = task.checklist?.length || 0
      if (totalItems > 0 && task.progress > 0) {
        const completedCount = Math.floor((task.progress / 100) * totalItems)
        const initialChecked: Record<string, boolean> = {}
        for (let i = 0; i < completedCount; i++) {
          initialChecked[i] = true
        }
        setCheckedItems(initialChecked)
      } else {
        setCheckedItems({})
      }
    }
  }, [task])

  if (!task) return null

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
      case 'completed': return 'bg-emerald-100 text-emerald-800'
      case 'in-progress': return 'bg-blue-100 text-blue-800'
      case 'overdue': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const toggleChecklistItem = (index: number) => {
    setCheckedItems(prev => {
      const newCheckedItems = {
        ...prev,
        [index]: !prev[index]
      }
      
      // Calculate progress based on completed checklist items
      if (task && onProgressUpdate) {
        const totalItems = task.checklist?.length || 0
        const completedItems = Object.values(newCheckedItems).filter(Boolean).length
        const newProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0
        setLocalProgress(newProgress)
        onProgressUpdate(task.id, newProgress)
      }
      
      return newCheckedItems
    })
  }

  const handleSaveNotes = async () => {
    if (task && onNotesUpdate) {
      setIsSavingNotes(true)
      try {
        await new Promise(resolve => setTimeout(resolve, 500)) // Simulate API call
        onNotesUpdate(task.id, notes)
      } finally {
        setIsSavingNotes(false)
      }
    }
  }

  const handleProgressChange = (newProgress: number) => {
    setLocalProgress(newProgress)
    if (task && onProgressUpdate) {
      onProgressUpdate(task.id, newProgress)
    }
  }

  const getActionButtons = () => {
    switch (task.status) {
      case 'not-started':
        return (
          <Button 
            onClick={() => onStatusUpdate(task.id, 'in-progress')}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Play className="h-4 w-4 mr-2" />
            Start Task
          </Button>
        )
      case 'in-progress':
        return (
          <div className="flex gap-3">
            <Button 
              variant="outline"
              onClick={() => onStatusUpdate(task.id, 'not-started')}
            >
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
            <Button 
              onClick={() => {
                if (window.confirm('Mark this task as completed?')) {
                  onStatusUpdate(task.id, 'completed')
                }
              }}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Mark Complete
            </Button>
          </div>
        )
      case 'overdue':
        return (
          <Button 
            onClick={() => onStatusUpdate(task.id, 'in-progress')}
            className="bg-red-600 hover:bg-red-700"
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            Start Now
          </Button>
        )
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{task.equipmentName}</h2>
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                  {task.status.replace('-', ' ').toUpperCase()}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority.toUpperCase()} PRIORITY
                </span>
              </div>
              <p className="text-gray-600">{task.description}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="p-6 grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Task Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Assigned Date</p>
                      <p className="font-medium">
                        {task.assignedDate ? new Date(task.assignedDate).toLocaleDateString() : 'Not assigned'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Due Date</p>
                      <p className="font-medium">
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Equipment ID</p>
                      <p className="font-medium">{task.equipmentId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Task Type</p>
                      <p className="font-medium">{task.taskType}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Checklist */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckSquare className="h-5 w-5" />
                  Task Checklist
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {task.checklist?.map((item: string, index: number) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <input
                        type="checkbox"
                        checked={checkedItems[index] || false}
                        onChange={() => toggleChecklistItem(index)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                      />
                      <span className={`flex-1 ${checkedItems[index] ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {item}
                      </span>
                      {checkedItems[index] && (
                        <CheckSquare className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                  ))}
                  
                  {/* Checklist Progress */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="flex justify-between text-sm text-blue-800 mb-1">
                      <span>Checklist Progress</span>
                      <span>{Object.values(checkedItems).filter(Boolean).length} / {task.checklist?.length || 0}</span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${task.checklist?.length ? (Object.values(checkedItems).filter(Boolean).length / task.checklist.length) * 100 : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Add Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add your observations, issues found, or completion notes..."
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none h-24 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <Button 
                  onClick={handleSaveNotes}
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={isSavingNotes}
                >
                  {isSavingNotes ? 'Saving...' : 'Save Notes'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress */}
            {task.status === 'in-progress' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">{localProgress}%</div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div 
                        className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${localProgress}%` }}
                      />
                    </div>
                  </div>
                  
                  {/* Manual Progress Update */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Update Progress Manually:</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={localProgress}
                        onChange={(e) => handleProgressChange(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-sm font-medium text-gray-600 min-w-[3rem]">{localProgress}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Manager Notes */}
            {task.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Manager Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                    {task.notes}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Attachments */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Paperclip className="h-5 w-5" />
                  Attachments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {task.attachments?.length > 0 ? (
                    task.attachments.map((file: string, index: number) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span>{file}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No attachments</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="space-y-3">
              {getActionButtons()}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}