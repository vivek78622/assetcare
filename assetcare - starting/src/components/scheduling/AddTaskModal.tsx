'use client'

import { useState, useEffect } from 'react'
import { X, Calendar, Loader2, Plus, Camera, MessageSquare, Upload, FileText, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/context/FirebaseAuthContext'
import { equipmentAPI, workersAPI } from '@/lib/api'
import { TaskService } from '@/lib/services/taskService'
import { toast } from '@/lib/utils'

interface AddTaskModalProps {
  open: boolean
  onClose: () => void
  onTaskCreated?: () => void
}

export function AddTaskModal({ open, onClose, onTaskCreated }: AddTaskModalProps) {
  const { userProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [equipment, setEquipment] = useState<any[]>([])
  const [workers, setWorkers] = useState<any[]>([])
  const [formData, setFormData] = useState({
    title: '',
    equipmentId: '',
    description: '',
    priority: 'medium',
    assignedTo: '',
    dueDate: '',
    checklist: [] as any[],
    tools: '',
    safetyInstructions: '',
    requirePhoto: false,
    requireRemark: false
  })
  const [attachments, setAttachments] = useState<File[]>([])
  const [currentStep, setCurrentStep] = useState(1)

  useEffect(() => {
    if (open && userProfile?.companyId) {
      loadData()
    }
  }, [open, userProfile?.companyId])

  const loadData = async () => {
    if (!userProfile?.companyId) return
    try {
      const [equipmentData, workersData] = await Promise.all([
        equipmentAPI.getEquipment(userProfile.companyId),
        workersAPI.getWorkers(userProfile.companyId)
      ])
      setEquipment(equipmentData)
      setWorkers(workersData)
    } catch (error) {
      console.error('Failed to load data:', error)
    }
  }

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title || !formData.equipmentId || !formData.assignedTo || !formData.dueDate) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const { Timestamp } = await import('firebase/firestore')
      
      const selectedEquipment = equipment.find(eq => eq.id === formData.equipmentId)
      const selectedWorker = workers.find(w => w.id === formData.assignedTo)
      
      if (!selectedEquipment) {
        toast.error('Selected equipment not found')
        return
      }
      
      const result = await TaskService.createTask(userProfile!.uid, userProfile!.companyId!, {
        taskName: formData.title,
        title: formData.title,
        equipmentId: formData.equipmentId,
        equipmentName: selectedEquipment.name,
        equipment: selectedEquipment.name,
        description: formData.description,
        priority: formData.priority as any,
        assignedTo: formData.assignedTo,
        assignedToName: selectedWorker?.name || '',
        assignedBy: userProfile!.uid,
        assignedByName: `${userProfile?.firstName || ''} ${userProfile?.lastName || ''}`.trim(),
        dueDate: Timestamp.fromDate(new Date(formData.dueDate)),
        checklist: formData.checklist.filter((item: any) => item.description.trim()).map((item: any) => ({
          id: item.id,
          description: item.description,
          completed: false,
          requiresPhoto: item.requiresPhoto || false,
          requiresRemarks: item.requiresRemarks || false
        })),
        tools: formData.tools,
        safetyInstructions: formData.safetyInstructions,
        attachments: attachments.map(f => f.name),
        requirePhoto: formData.requirePhoto,
        requireRemark: formData.requireRemark
      })

      if (result.success) {
        toast.success('Task created successfully!')
        resetForm()
        onClose()
        onTaskCreated?.()
      } else {
        toast.error(result.error || 'Failed to create task')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      equipmentId: '',
      description: '',
      priority: 'medium',
      assignedTo: '',
      dueDate: '',
      checklist: [],
      tools: '',
      safetyInstructions: '',
      requirePhoto: false,
      requireRemark: false
    })
    setAttachments([])
    setCurrentStep(1)
  }

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const addChecklistItem = () => {
    const newId = (formData.checklist.length + 1).toString()
    setFormData(prev => ({
      ...prev,
      checklist: [...prev.checklist, { 
        id: newId, 
        description: '', 
        completed: false,
        requiresPhoto: false,
        requiresRemarks: false
      }]
    }))
  }

  const removeChecklistItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      checklist: prev.checklist.filter((_, i) => i !== index)
    }))
  }

  const updateChecklistItem = (index: number, description: string) => {
    setFormData(prev => ({
      ...prev,
      checklist: prev.checklist.map((item: any, i: number) => 
        i === index ? { ...item, description } : item
      )
    }))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setAttachments(prev => [...prev, ...files])
  }

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 3))
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1))

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-6xl max-h-[95vh] overflow-hidden shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold">Add PM Task</CardTitle>
              <p className="text-blue-100 mt-1">Create a new preventive maintenance task</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Progress Steps */}
          <div className="flex items-center gap-4 mt-6">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  currentStep >= step ? 'bg-white text-blue-600' : 'bg-blue-500 text-white'
                }`}>
                  {currentStep > step ? <CheckCircle2 className="h-4 w-4" /> : step}
                </div>
                {step < 3 && (
                  <div className={`w-12 h-0.5 mx-2 transition-all ${
                    currentStep > step ? 'bg-white' : 'bg-blue-400'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-y-auto max-h-[calc(95vh-200px)]">
          <form onSubmit={handleSubmit} className="p-6">
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Basic Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <Label htmlFor="title" className="text-sm font-medium text-gray-700">Task Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      placeholder="e.g., HVAC Filter Replacement"
                      required
                      disabled={loading}
                      className="mt-1 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <Label htmlFor="equipment" className="text-sm font-medium text-gray-700">Equipment *</Label>
                    <Select value={formData.equipmentId} onValueChange={(value) => updateField('equipmentId', value)} disabled={loading}>
                      <SelectTrigger className="mt-1 h-11 border-gray-300 focus:border-blue-500">
                        <SelectValue placeholder="Select equipment" />
                      </SelectTrigger>
                      <SelectContent>
                        {equipment.map(eq => (
                          <SelectItem key={eq.id} value={eq.id}>{eq.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority" className="text-sm font-medium text-gray-700">Priority *</Label>
                    <Select value={formData.priority} onValueChange={(value) => updateField('priority', value)} disabled={loading}>
                      <SelectTrigger className="mt-1 h-11 border-gray-300 focus:border-blue-500">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                            Critical
                          </div>
                        </SelectItem>
                        <SelectItem value="high">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full" />
                            High
                          </div>
                        </SelectItem>
                        <SelectItem value="medium">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                            Medium
                          </div>
                        </SelectItem>
                        <SelectItem value="low">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                            Low
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="assignedTo" className="text-sm font-medium text-gray-700">Assigned To *</Label>
                    <Select value={formData.assignedTo} onValueChange={(value) => updateField('assignedTo', value)} disabled={loading}>
                      <SelectTrigger className="mt-1 h-11 border-gray-300 focus:border-blue-500">
                        <SelectValue placeholder="Select worker" />
                      </SelectTrigger>
                      <SelectContent>
                        {workers.map(worker => (
                          <SelectItem key={worker.id} value={worker.id}>{worker.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dueDate" className="text-sm font-medium text-gray-700">Due Date *</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => updateField('dueDate', e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      disabled={loading}
                      className="mt-1 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Describe the maintenance task..."
                    className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500 resize-none"
                    rows={4}
                    disabled={loading}
                  />
                </div>

                {/* Task Preview */}
                {formData.title && (
                  <div className="bg-gray-50 rounded-lg p-4 border">
                    <h4 className="font-medium text-gray-900 mb-2">Task Preview</h4>
                    <div className="flex items-center gap-3">
                      <Badge className={getPriorityColor(formData.priority)}>
                        {formData.priority.toUpperCase()}
                      </Badge>
                      <span className="text-sm text-gray-600">{formData.title}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Checklist & Instructions */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Checklist & Instructions</h3>
                </div>

                {/* Checklist Steps */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-medium text-gray-900">Checklist Steps</h4>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={addChecklistItem} 
                      disabled={loading}
                      className="flex items-center gap-2 text-blue-600 border-blue-200 hover:bg-blue-50"
                    >
                      <Plus className="h-4 w-4" />
                      Add Step
                    </Button>
                  </div>
                  
                  {formData.checklist.length === 0 ? (
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 bg-gray-50/50 text-center">
                      <CheckCircle2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 text-sm mb-2">No checklist steps added yet</p>
                      <p className="text-gray-500 text-xs">Click "Add Step" to create your first maintenance step</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {formData.checklist.map((item: any, index: number) => (
                        <div key={item.id} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-all">
                          <div className="flex items-start gap-3">
                            <div className="flex items-center justify-center w-6 h-6 bg-blue-100 rounded text-xs font-medium text-blue-600 mt-1">
                              {index + 1}
                            </div>
                            
                            <div className="flex-1 space-y-3">
                              <Input
                                placeholder={`Step ${index + 1} description`}
                                value={item.description}
                                onChange={(e) => updateChecklistItem(index, e.target.value)}
                                disabled={loading}
                                className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                              />
                              
                              <div className="flex flex-wrap gap-4">
                                <label className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-gray-50 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={item.requiresPhoto || false}
                                    onChange={(e) => {
                                      const newChecklist = [...formData.checklist]
                                      newChecklist[index] = { ...newChecklist[index], requiresPhoto: e.target.checked }
                                      updateField('checklist', newChecklist)
                                    }}
                                    disabled={loading}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                  />
                                  <Camera className="h-4 w-4 text-blue-600" />
                                  <span className="text-sm font-medium">Photo Required</span>
                                </label>
                                
                                <label className="flex items-center space-x-2 p-2 border rounded-lg hover:bg-gray-50 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={item.requiresRemarks || false}
                                    onChange={(e) => {
                                      const newChecklist = [...formData.checklist]
                                      newChecklist[index] = { ...newChecklist[index], requiresRemarks: e.target.checked }
                                      updateField('checklist', newChecklist)
                                    }}
                                    disabled={loading}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                  />
                                  <MessageSquare className="h-4 w-4 text-green-600" />
                                  <span className="text-sm font-medium">Remarks Required</span>
                                </label>
                              </div>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeChecklistItem(index)}
                              disabled={loading}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tools and Safety */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Required Tools/Materials</Label>
                    <Textarea
                      value={formData.tools}
                      onChange={(e) => updateField('tools', e.target.value)}
                      placeholder="List required tools and materials..."
                      className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500 resize-none"
                      rows={6}
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-700">Safety Instructions</Label>
                    <Textarea
                      value={formData.safetyInstructions}
                      onChange={(e) => updateField('safetyInstructions', e.target.value)}
                      placeholder="Safety precautions and instructions..."
                      className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500 resize-none"
                      rows={6}
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Attachments & Review */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Upload className="h-4 w-4 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Attachments & Review</h3>
                </div>

                {/* File Upload */}
                <div className="space-y-4">
                  <Label className="text-sm font-medium text-gray-700">Attach Documents</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group">
                    <input
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      disabled={loading}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="h-12 w-12 text-gray-400 group-hover:text-blue-500 mx-auto mb-4 transition-colors" />
                      <p className="text-gray-600 group-hover:text-blue-600 font-medium transition-colors">Drop files here or click to upload</p>
                      <p className="text-gray-400 text-sm mt-1">PDF, DOC, XLS, or images (Max 10MB each)</p>
                    </label>
                  </div>
                  
                  {attachments.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700">Attached Files ({attachments.length})</p>
                      {attachments.map((file, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                              <FileText className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <span className="text-sm font-medium text-gray-900">{file.name}</span>
                              <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          </div>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => removeAttachment(index)} 
                            disabled={loading}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Task Summary */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                  <h4 className="font-semibold text-gray-900 mb-4">Task Summary</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Title:</span>
                      <p className="font-medium">{formData.title || 'Not specified'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Priority:</span>
                      <Badge className={`ml-2 ${getPriorityColor(formData.priority)}`}>
                        {formData.priority.toUpperCase()}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-600">Equipment:</span>
                      <p className="font-medium">{equipment.find(eq => eq.id === formData.equipmentId)?.name || 'Not selected'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Assigned To:</span>
                      <p className="font-medium">{workers.find(w => w.id === formData.assignedTo)?.name || 'Not selected'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Due Date:</span>
                      <p className="font-medium">{formData.dueDate || 'Not set'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Checklist Steps:</span>
                      <p className="font-medium">{formData.checklist.length} steps</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t border-gray-200">
              <div>
                {currentStep > 1 && (
                  <Button type="button" variant="outline" onClick={prevStep} disabled={loading}>
                    Previous
                  </Button>
                )}
              </div>
              
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                  Cancel
                </Button>
                
                {currentStep < 3 ? (
                  <Button 
                    type="button" 
                    onClick={nextStep}
                    disabled={loading || (currentStep === 1 && (!formData.title || !formData.equipmentId || !formData.assignedTo || !formData.dueDate))}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button 
                    type="submit" 
                    className="bg-green-600 hover:bg-green-700 text-white px-8" 
                    disabled={loading || !formData.title || !formData.equipmentId || !formData.assignedTo || !formData.dueDate}
                  >
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Task
                  </Button>
                )}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}