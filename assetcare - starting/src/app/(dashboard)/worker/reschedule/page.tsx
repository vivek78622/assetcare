'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, FileText, Upload, X, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/FirebaseAuthContext'
import { useRescheduleRequests } from '@/hooks/useRescheduleRequests'
import { usePMTasks } from '@/hooks/usePMTasks'
import { toast } from '@/lib/utils'

export default function WorkerReschedulePage() {
  const { userProfile } = useAuth()
  const { tasks, loading: tasksLoading } = usePMTasks()
  const { requests, loading: requestsLoading, createRequest } = useRescheduleRequests()
  
  const [showModal, setShowModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [filter, setFilter] = useState('all')
  const [formData, setFormData] = useState({
    newDate: '',
    reason: '',
    attachment: null as File | null
  })

  const assignedTasks = tasks.filter(task => 
    task.status !== 'completed' && task.assignedTo === userProfile?.uid
  )

  const filteredRequests = requests.filter(req => {
    if (filter === 'all') return true
    return req.status === filter
  })

  const handleRescheduleClick = (task: any) => {
    setSelectedTask(task)
    setShowModal(true)
    setFormData({ newDate: '', reason: '', attachment: null })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTask || !formData.newDate || !formData.reason.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      await createRequest({
        taskId: selectedTask.id,
        taskName: selectedTask.taskName,
        equipmentName: selectedTask.equipment,
        equipmentId: selectedTask.equipmentId,
        originalDate: selectedTask.dueDate,
        requestedDate: formData.newDate,
        reason: formData.reason,
        requestedBy: `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || userProfile.email || 'Worker',
        attachment: formData.attachment
      })
      
      toast.success('Reschedule request submitted successfully')
      setShowModal(false)
      setSelectedTask(null)
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit request')
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      declined: 'bg-red-100 text-red-800'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return '🟡'
      case 'approved': return '🟢'
      case 'declined': return '🔴'
      default: return '⚪'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reschedule Requests</h1>
        <p className="text-gray-600 mt-2">Request changes to your assigned maintenance tasks with valid reasons.</p>
      </div>

      {/* Assigned Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-indigo-600" />
            Your Assigned Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tasksLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading tasks...</p>
            </div>
          ) : assignedTasks.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No assigned tasks found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-semibold">Task Title</th>
                    <th className="text-left p-4 font-semibold">Equipment</th>
                    <th className="text-left p-4 font-semibold">Due Date</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                    <th className="text-left p-4 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedTasks.map((task, index) => (
                    <motion.tr
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-4 font-medium">{task.taskName}</td>
                      <td className="p-4">{task.equipment}</td>
                      <td className="p-4">{task.dueDate?.seconds ? new Date(task.dueDate.seconds * 1000).toLocaleDateString() : new Date(task.dueDate).toLocaleDateString()}</td>
                      <td className="p-4">
                        <Badge className={getStatusColor(task.status)}>
                          {task.status.replace('-', ' ').toUpperCase()}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Button
                          size="sm"
                          onClick={() => handleRescheduleClick(task)}
                          className="bg-indigo-600 hover:bg-indigo-700"
                        >
                          Reschedule
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reschedule Requests History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              Your Reschedule Requests
            </CardTitle>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Requests</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {requestsLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading requests...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No reschedule requests found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request, index) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold">{request.taskName}</h3>
                          <p className="text-sm text-gray-600">{request.equipment}</p>
                        </div>
                        <Badge className={getStatusColor(request.status)}>
                          {getStatusIcon(request.status)} {request.status.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <span className="text-gray-500">Original Date:</span>
                          <p className="font-medium">{request.originalDate ? new Date(request.originalDate.toDate ? request.originalDate.toDate() : request.originalDate).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Requested Date:</span>
                          <p className="font-medium">{request.requestedDate ? new Date(request.requestedDate.toDate ? request.requestedDate.toDate() : request.requestedDate).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <span className="text-gray-500 text-sm">Reason:</span>
                        <p className="text-sm mt-1">{request.reason}</p>
                      </div>
                      
                      {request.managerRemarks && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-500 text-sm">Manager Comment:</span>
                          <p className="text-sm mt-1">{request.managerRemarks}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reschedule Modal */}
      {showModal && selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <CardTitle>Reschedule Request</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Task Info */}
              <Card className="mb-6 bg-gray-50">
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2">{selectedTask.taskName}</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Equipment:</span>
                      <p className="font-medium">{selectedTask.equipment}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Original Due Date:</span>
                      <p className="font-medium">{selectedTask.dueDate?.seconds ? new Date(selectedTask.dueDate.seconds * 1000).toLocaleDateString() : new Date(selectedTask.dueDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(selectedTask.status)} size="sm">
                    {selectedTask.status.replace('-', ' ').toUpperCase()}
                  </Badge>
                </CardContent>
              </Card>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="newDate">New Proposed Date *</Label>
                  <Input
                    id="newDate"
                    type="date"
                    value={formData.newDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, newDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="reason">Reason for Reschedule *</Label>
                  <Textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="Enter reason for reschedule (e.g., equipment unavailable, spare parts missing, etc.)"
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="attachment">Supporting Evidence (Optional)</Label>
                  <Input
                    id="attachment"
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={(e) => setFormData(prev => ({ ...prev, attachment: e.target.files?.[0] || null }))}
                  />
                  <p className="text-xs text-gray-500 mt-1">Upload photo or document as evidence</p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-700"
                    disabled={!formData.newDate || !formData.reason.trim()}
                  >
                    Submit Request
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}