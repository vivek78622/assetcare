'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, FileText, AlertTriangle, Camera, CheckCircle, Download, Calendar, Wrench, Shield } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { toast } from '@/lib/utils'

interface ChecklistItem {
  id: string
  description: string
  completed: boolean
}

interface TaskExecutionModalProps {
  open: boolean
  onClose: () => void
  task: any
  onSubmit: (data: {
    checklist: ChecklistItem[]
    photos: File[]
    remark: string
    attachments: File[]
    safetyAcknowledged: boolean
  }) => void
}

export function TaskExecutionModal({ open, onClose, task, onSubmit }: TaskExecutionModalProps) {
  const [checklist, setChecklist] = useState<ChecklistItem[]>([])
  const [safetyAcknowledged, setSafetyAcknowledged] = useState(false)
  const [photos, setPhotos] = useState<File[]>([])
  const [remark, setRemark] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    if (task) {
      console.log('Task data received:', {
        taskName: task.taskName,
        checklist: task.checklist,
        tools: task.tools,
        safetyInstructions: task.safetyInstructions,
        requirePhoto: task.requirePhoto,
        requireRemark: task.requireRemark
      })
      
      // Convert template checklist to execution format
      const taskChecklist = (task.checklist || task.checklistSteps || []).map((item: any, index: number) => ({
        id: item.id || `item-${index}`,
        description: item.description || item,
        completed: false
      }))
      
      setChecklist(taskChecklist)
      setSafetyAcknowledged(false)
      setPhotos([])
      setRemark('')
      setAttachments([])
      setCurrentStep(task.safetyInstructions && task.safetyInstructions.trim() ? 0 : 1) // Skip safety if no instructions
      
      // Debug logging
      console.log('Task execution modal - Safety Instructions:', task.safetyInstructions)
      console.log('Task execution modal - Tools:', task.tools)
      console.log('Task execution modal - Starting step:', task.safetyInstructions && task.safetyInstructions.trim() ? 0 : 1)
    }
  }, [task])



  const completedItems = checklist.filter(item => item.completed).length
  const totalItems = checklist.length
  const progressPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0

  const steps = [
    { id: 'safety', title: 'Safety', icon: Shield, required: !!(task?.safetyInstructions && task.safetyInstructions.trim()) },
    { id: 'checklist', title: 'Checklist', icon: CheckCircle, required: true },
    { id: 'evidence', title: 'Evidence', icon: Camera, required: task?.requirePhoto || task?.requireRemark },
    { id: 'review', title: 'Review', icon: FileText, required: false }
  ].filter(step => step.id !== 'safety' || (task?.safetyInstructions && task.safetyInstructions.trim())) // Hide safety step if no instructions

  const getCurrentStepProgress = () => {
    switch (currentStep) {
      case 0: return (task?.safetyInstructions && task.safetyInstructions.trim()) ? (safetyAcknowledged ? 100 : 0) : 100
      case 1: return progressPercentage
      case 2: 
        let evidenceProgress = 0
        if (!task?.requirePhoto && !task?.requireRemark) return 100
        if (task?.requirePhoto && photos.length > 0) evidenceProgress += 50
        if (task?.requireRemark && remark.trim()) evidenceProgress += 50
        if (!task?.requirePhoto) evidenceProgress = remark.trim() ? 100 : 0
        if (!task?.requireRemark) evidenceProgress = photos.length > 0 ? 100 : 0
        return evidenceProgress
      case 3: return 100
      default: return 0
    }
  }

  const canProceedToNext = () => {
    switch (currentStep) {
      case 0: return !(task?.safetyInstructions && task.safetyInstructions.trim()) || safetyAcknowledged
      case 1: return completedItems === totalItems
      case 2: 
        const photoOk = !task?.requirePhoto || photos.length > 0
        const remarkOk = !task?.requireRemark || remark.trim()
        return photoOk && remarkOk
      default: return true
    }
  }

  const handleChecklistChange = (id: string, completed: boolean) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, completed } : item
    ))
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setPhotos(prev => [...prev, ...files])
  }

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const handleAttachmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setAttachments(prev => [...prev, ...files])
  }

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'))
    setPhotos(prev => [...prev, ...files])
  }

  const isSubmitEnabled = () => {
    const safetyOk = !(task?.safetyInstructions && task.safetyInstructions.trim()) || safetyAcknowledged
    const checklistOk = completedItems === totalItems
    const photoOk = !task?.requirePhoto || photos.length > 0
    const remarkOk = !task?.requireRemark || remark.trim()
    return safetyOk && checklistOk && photoOk && remarkOk
  }

  const handleSubmit = async () => {
    if (!isSubmitEnabled()) return
    
    setSubmitting(true)
    try {
      await onSubmit({
        checklist,
        photos,
        remark,
        attachments,
        safetyAcknowledged
      })
      toast.success('Task submitted successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to submit task')
    } finally {
      setSubmitting(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      low: 'bg-green-100 text-green-800 border-green-200'
    }
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  if (!task) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden p-0 gap-0">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">{task.taskName}</h1>
              <div className="flex items-center gap-4 text-blue-100">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  <span>{task.equipment}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Due: {task.dueDate.toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge className={`${getPriorityColor(task.priority)} border`}>
                {task.priority.toUpperCase()}
              </Badge>
              <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Step Progress */}
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = index === currentStep
              const isCompleted = index < currentStep || (index === currentStep && getCurrentStepProgress() === 100)
              
              return (
                <div key={step.id} className="flex items-center flex-1">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                    isCompleted ? 'bg-white text-blue-600 border-white' :
                    isActive ? 'bg-blue-500 text-white border-white' :
                    'bg-transparent text-blue-200 border-blue-300'
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="ml-3 flex-1">
                    <div className={`text-sm font-medium ${isActive ? 'text-white' : 'text-blue-200'}`}>
                      {step.title}
                      {step.required && <span className="text-red-300 ml-1">*</span>}
                    </div>
                    {index < steps.length - 1 && (
                      <div className="w-full bg-blue-400 h-1 rounded-full mt-2">
                        <div 
                          className="bg-white h-1 rounded-full transition-all duration-300"
                          style={{ width: isCompleted ? '100%' : isActive ? `${getCurrentStepProgress()}%` : '0%' }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              {/* Safety Step */}
              {currentStep === 0 && task.safetyInstructions && task.safetyInstructions.trim() && (
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="text-center mb-8">
                    <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Safety First</h2>
                    <p className="text-gray-600">Please read and acknowledge the safety instructions before proceeding</p>
                  </div>
                  
                  <div className="bg-red-50 border-l-4 border-red-400 p-6 rounded-lg">
                    <div className="flex items-start">
                      <AlertTriangle className="h-6 w-6 text-red-400 mt-1 mr-3" />
                      <div>
                        <h3 className="text-lg font-semibold text-red-900 mb-3">Safety Instructions</h3>
                        <div className="text-red-800 leading-relaxed whitespace-pre-wrap">{task.safetyInstructions}</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
                    <div className="flex items-start space-x-3">
                      <Checkbox
                        id="safety-ack"
                        checked={safetyAcknowledged}
                        onCheckedChange={setSafetyAcknowledged}
                        className="mt-1"
                      />
                      <Label htmlFor="safety-ack" className="text-gray-900 font-medium leading-relaxed cursor-pointer">
                        I have read, understood, and will follow all safety instructions outlined above. 
                        I acknowledge that failure to follow these instructions may result in injury or equipment damage.
                      </Label>
                    </div>
                  </div>
                </div>
              )}

              {/* Checklist Step */}
              {currentStep === 1 && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="text-center mb-8">
                    <CheckCircle className="h-16 w-16 text-blue-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Task Checklist</h2>
                    <p className="text-gray-600">Complete all checklist items to proceed</p>
                    <div className="mt-4">
                      <Progress value={progressPercentage} className="h-3" />
                      <p className="text-sm text-gray-500 mt-2">{completedItems} of {totalItems} completed</p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {checklist.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          item.completed 
                            ? 'bg-green-50 border-green-200' 
                            : 'bg-white border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-start space-x-4">
                          <Checkbox
                            id={`checklist-${item.id}`}
                            checked={item.completed}
                            onCheckedChange={(checked) => handleChecklistChange(item.id, checked as boolean)}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <Label 
                              htmlFor={`checklist-${item.id}`}
                              className={`text-base cursor-pointer ${
                                item.completed ? 'line-through text-gray-500' : 'text-gray-900'
                              }`}
                            >
                              <span className="font-medium text-blue-600 mr-2">{index + 1}.</span>
                              {item.description}
                            </Label>
                          </div>
                          {item.completed && (
                            <CheckCircle className="h-5 w-5 text-green-600 mt-1" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Tools & Reference - Always show if tools exist */}
                  {(task.tools || task.attachments?.length > 0) && (
                    <div className="grid md:grid-cols-2 gap-6 mt-8">
                      {task.tools && task.tools.trim() && (
                        <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-400">
                          <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                            <Wrench className="h-5 w-5" />
                            Required Tools
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {(Array.isArray(task.tools) ? task.tools : task.tools.split(',').map(t => t.trim())).filter(tool => tool).map((tool: string, index: number) => (
                              <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800 font-medium">
                                {tool}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {task.attachments?.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Reference Documents
                          </h3>
                          <div className="space-y-2">
                            {task.attachments.map((attachment: string, index: number) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                                <span className="text-sm">{attachment}</span>
                                <Button size="sm" variant="ghost">
                                  <Download className="h-3 w-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Evidence Step */}
              {currentStep === 2 && (
                <div className="max-w-xl mx-auto space-y-3">
                  <h2 className="text-center text-lg font-bold">Evidence</h2>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Photo Upload */}
                    <div className="border rounded p-3">
                      <div className="flex items-center gap-1 mb-2">
                        <Camera className="h-4 w-4" />
                        <span className="text-sm font-medium">Photos</span>
                        {task.requirePhoto && <Badge variant="destructive" className="text-xs">*</Badge>}
                      </div>
                      
                      <div 
                        className={`border-2 border-dashed rounded p-2 text-center ${
                          isDragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
                        }`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handlePhotoUpload}
                          className="hidden"
                          id="photo-upload"
                        />
                        <Label htmlFor="photo-upload">
                          <Button variant="outline" size="sm" asChild>
                            <span>Upload</span>
                          </Button>
                        </Label>
                      </div>

                      {photos.length > 0 && (
                        <div className="grid grid-cols-2 gap-1 mt-2">
                          {photos.map((photo, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={URL.createObjectURL(photo)}
                                alt={`${index + 1}`}
                                className="w-full h-12 object-cover rounded"
                              />
                              <Button
                                size="sm"
                                variant="destructive"
                                className="absolute -top-1 -right-1 h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
                                onClick={() => removePhoto(index)}
                              >
                                <X className="h-2 w-2" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Remarks */}
                    <div className="border rounded p-3">
                      <div className="flex items-center gap-1 mb-2">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm font-medium">Notes</span>
                        {task.requireRemark && <Badge variant="destructive" className="text-xs">*</Badge>}
                      </div>
                      
                      <Textarea
                        placeholder="Add notes..."
                        value={remark}
                        onChange={(e) => setRemark(e.target.value)}
                        rows={3}
                        className="resize-none text-sm"
                      />
                    </div>
                  </div>

                  {/* Additional Files */}
                  <div className="border rounded p-3">
                    <div className="flex items-center gap-1 mb-2">
                      <Upload className="h-4 w-4" />
                      <span className="text-sm font-medium">Files</span>
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    </div>
                    <div className="text-center">
                      <input
                        type="file"
                        multiple
                        onChange={handleAttachmentUpload}
                        className="hidden"
                        id="attachment-upload"
                      />
                      <Label htmlFor="attachment-upload">
                        <Button variant="outline" size="sm" asChild>
                          <span>Choose Files</span>
                        </Button>
                      </Label>
                    </div>

                    {attachments.length > 0 && (
                      <div className="space-y-1 mt-2">
                        {attachments.map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-1 bg-gray-50 rounded text-xs">
                            <span className="truncate">{file.name}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeAttachment(index)}
                              className="h-5 w-5 p-0"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Review Step */}
              {currentStep === 3 && (
                <div className="max-w-xl mx-auto space-y-4">
                  <div className="text-center mb-8">
                    <FileText className="h-16 w-16 text-purple-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Review & Submit</h2>
                    <p className="text-gray-600">Review your work before final submission</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="bg-green-50 rounded-lg p-4">
                        <h3 className="font-semibold text-green-900 mb-2">✅ Checklist Completed</h3>
                        <p className="text-green-800 text-sm">{completedItems} of {totalItems} items completed</p>
                      </div>

                      {photos.length > 0 && (
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h3 className="font-semibold text-blue-900 mb-2">📸 Photos Uploaded</h3>
                          <p className="text-blue-800 text-sm">{photos.length} photo(s) attached</p>
                        </div>
                      )}

                      {remark.trim() && (
                        <div className="bg-purple-50 rounded-lg p-4">
                          <h3 className="font-semibold text-purple-900 mb-2">📝 Notes Added</h3>
                          <p className="text-purple-800 text-sm">{remark.length} characters</p>
                        </div>
                      )}
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-4">Task Summary</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Priority:</span>
                          <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Due Date:</span>
                          <span>{task.dueDate.toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 p-6">
          <div className="flex justify-between items-center">
            <div className="flex gap-3">
              {currentStep > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  disabled={submitting}
                >
                  Previous
                </Button>
              )}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} disabled={submitting}>
                Cancel
              </Button>
              
              {currentStep < steps.length - 1 ? (
                <Button
                  onClick={() => setCurrentStep(prev => prev + 1)}
                  disabled={!canProceedToNext()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!isSubmitEnabled() || submitting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Submit Task
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}