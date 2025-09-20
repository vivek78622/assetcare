'use client'

import { useState, useEffect } from 'react'
import { X, Calendar, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/context/FirebaseAuthContext'
import { TaskService } from '@/lib/services/taskService'
import { equipmentAPI } from '@/lib/api'
import { Timestamp } from 'firebase/firestore'
import { toast } from '@/lib/utils'
import { useNotificationTriggers } from '@/components/notifications/NotificationTriggers'

interface AssignTaskModalProps {
  open: boolean
  onClose: () => void
  workers: any[]
}

export function AssignTaskModal({ open, onClose, workers }: AssignTaskModalProps) {
  const { userProfile } = useAuth()
  const { triggerTaskAssigned } = useNotificationTriggers()
  const [loading, setLoading] = useState(false)
  const [equipment, setEquipment] = useState<any[]>([])
  const [formData, setFormData] = useState({
    taskName: '',
    equipment: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: '',
    templateId: ''
  })
  const [templates, setTemplates] = useState<any[]>([])

  useEffect(() => {
    if (open && userProfile?.companyId) {
      loadEquipment()
    }
  }, [open, userProfile?.companyId])

  const loadEquipment = async () => {
    if (!userProfile?.companyId) return
    try {
      const [equipmentData, templatesData] = await Promise.all([
        equipmentAPI.getEquipment(userProfile.companyId),
        import('@/lib/api').then(api => api.templateAPI.getTemplates(userProfile.companyId))
      ])
      setEquipment(equipmentData)
      setTemplates(templatesData)
    } catch (error) {
      console.error('Failed to load data:', error)
    }
  }

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.taskName || !formData.equipment || !formData.assignedTo || !formData.dueDate) {
      toast.error('Please fill in all required fields')
      return
    }

    if (!userProfile?.uid || !userProfile?.companyId) {
      toast.error('User not authenticated')
      return
    }

    setLoading(true)
    try {
      const selectedWorker = workers.find(w => w.id === formData.assignedTo)
      const selectedEquipment = equipment.find(eq => eq.name === formData.equipment)
      const selectedTemplate = templates.find(t => t.id === formData.templateId)
      
      console.log('AssignTaskModal - Selected template:', selectedTemplate)
      console.log('AssignTaskModal - Template tools:', selectedTemplate?.tools)
      console.log('AssignTaskModal - Template safety:', selectedTemplate?.safetyInstructions)
      
      const result = await TaskService.createTask(userProfile.uid, userProfile.companyId, {
        taskName: formData.taskName,
        equipment: formData.equipment,
        equipmentId: selectedEquipment?.id || '',
        equipmentName: formData.equipment,
        assignedTo: formData.assignedTo,
        assignedToName: selectedWorker?.name || '',
        assignedByName: `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim(),
        priority: formData.priority as any,
        status: 'not-started',
        progress: 0,
        dueDate: Timestamp.fromDate(new Date(formData.dueDate)),
        // Inherit template data if selected
        checklist: selectedTemplate?.checklistSteps || selectedTemplate?.checklist || [],
        checklistSteps: selectedTemplate?.checklistSteps || selectedTemplate?.checklist || [],
        tools: selectedTemplate?.tools || '',
        safetyInstructions: selectedTemplate?.safetyInstructions || '',
        requirePhoto: selectedTemplate?.checklistSteps?.some(step => step.requiresPhoto) || false,
        requireRemark: selectedTemplate?.checklistSteps?.some(step => step.requiresRemarks) || false,
        templateId: formData.templateId
      })

      if (result.success) {
        // Trigger notification
        await triggerTaskAssigned(formData.assignedTo, {
          id: result.taskId,
          taskName: formData.taskName,
          companyId: userProfile.companyId,
          priority: formData.priority
        })
        
        toast.success('Task assigned successfully')
        resetForm()
        onClose()
      } else {
        toast.error(result.error || 'Failed to assign task')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to assign task')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      taskName: '',
      equipment: '',
      assignedTo: '',
      priority: 'medium',
      dueDate: '',
      templateId: ''
    })
  }

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Assign New Task</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="templateId">PM Template (Optional)</Label>
                <Select value={formData.templateId} onValueChange={(value) => {
                  const template = templates.find(t => t.id === value)
                  updateField('templateId', value)
                  if (template) {
                    updateField('taskName', template.name)
                  }
                }} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select template or create custom" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Custom Task (No Template)</SelectItem>
                    {templates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="md:col-span-2">
                <Label htmlFor="taskName">Task Name *</Label>
                <Input
                  id="taskName"
                  value={formData.taskName}
                  onChange={(e) => updateField('taskName', e.target.value)}
                  placeholder="e.g., HVAC Filter Replacement"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="equipment">Equipment *</Label>
                <Select value={formData.equipment} onValueChange={(value) => updateField('equipment', value)} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {equipment.map((eq, index) => (
                      <SelectItem key={`eq-${eq.id || index}`} value={eq.name}>{eq.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="assignedTo">Assign To *</Label>
                <Select value={formData.assignedTo} onValueChange={(value) => updateField('assignedTo', value)} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select worker" />
                  </SelectTrigger>
                  <SelectContent>
                    {workers.map((worker, index) => (
                      <SelectItem key={`assign-worker-${worker.id}-${index}`} value={worker.id}>{worker.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="priority">Priority *</Label>
                <Select value={formData.priority} onValueChange={(value) => updateField('priority', value)} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => updateField('dueDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Assign Task
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}