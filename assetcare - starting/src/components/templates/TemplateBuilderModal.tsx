'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Plus, Trash2, Upload, FileText, AlertTriangle, Camera, MessageSquare } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/lib/utils'
import { usePMTemplates } from '@/hooks/usePMTasks'

interface ChecklistItem {
  id: string
  description: string
  requiresPhoto?: boolean
  requiresRemarks?: boolean
}

interface TemplateData {
  name: string
  frequency: string
  category: string
  estimatedTime: number
  checklist: ChecklistItem[]
  tools: string[]
  safetyInstructions: string
  attachments: File[]
  requirePhoto: boolean
  requireRemark: boolean
}

interface TemplateBuilderModalProps {
  open: boolean
  onClose: () => void
  template?: TemplateData | null
  onSave: (template: TemplateData) => Promise<void>
}

export function TemplateBuilderModal({ open, onClose, template, onSave }: TemplateBuilderModalProps) {
  const { createTemplate, updateTemplate } = usePMTemplates()
  const [formData, setFormData] = useState<TemplateData>({
    name: '',
    frequency: 'monthly',
    category: 'mechanical',
    estimatedTime: 30,
    checklist: [{ id: '1', description: '' }],
    tools: [''],
    safetyInstructions: '',
    attachments: [],
    requirePhoto: false,
    requireRemark: false
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (template) {
      setFormData(template)
    } else {
      setFormData({
        name: '',
        frequency: 'monthly',
        category: 'mechanical',
        estimatedTime: 30,
        checklist: [{ id: '1', description: '' }],
        tools: [''],
        safetyInstructions: '',
        attachments: [],
        requirePhoto: false,
        requireRemark: false
      })
    }
  }, [template, open])

  const addChecklistItem = () => {
    const newId = (formData.checklist.length + 1).toString()
    setFormData(prev => ({
      ...prev,
      checklist: [...prev.checklist, { id: newId, description: '' }]
    }))
  }

  const updateChecklistItem = (id: string, description: string) => {
    setFormData(prev => ({
      ...prev,
      checklist: prev.checklist.map(item =>
        item.id === id ? { ...item, description } : item
      )
    }))
  }

  const removeChecklistItem = (id: string) => {
    if (formData.checklist.length > 1) {
      setFormData(prev => ({
        ...prev,
        checklist: prev.checklist.filter(item => item.id !== id)
      }))
    }
  }

  const addTool = () => {
    setFormData(prev => ({
      ...prev,
      tools: [...prev.tools, '']
    }))
  }

  const updateTool = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      tools: prev.tools.map((tool, i) => i === index ? value : tool)
    }))
  }

  const removeTool = (index: number) => {
    if (formData.tools.length > 1) {
      setFormData(prev => ({
        ...prev,
        tools: prev.tools.filter((_, i) => i !== index)
      }))
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }))
  }

  const removeAttachment = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }))
  }

  const handleSave = async () => {
    // Validation
    if (!formData.name.trim()) {
      toast.error('Template name is required')
      return
    }

    const validChecklist = formData.checklist.filter(item => item.description.trim())
    if (validChecklist.length === 0) {
      toast.error('At least one checklist item is required')
      return
    }

    const validTools = formData.tools.filter(tool => tool.trim())
    if (validTools.length === 0) {
      toast.error('At least one tool/material is required')
      return
    }

    try {
      setSaving(true)
      
      // Convert checklist to proper format with requirements
      const processedChecklist = validChecklist.map(item => ({
        id: item.id,
        description: item.description,
        requiresPhoto: formData.requirePhoto,
        requiresRemarks: formData.requireRemark
      }))

      const templateData = {
        name: formData.name,
        frequency: formData.frequency,
        category: formData.category,
        estimatedTime: formData.estimatedTime,
        checklist: processedChecklist,
        tools: validTools,
        safetyInstructions: formData.safetyInstructions,
        attachments: formData.attachments.map(f => f.name),
        requirePhoto: formData.requirePhoto,
        requireRemark: formData.requireRemark
      }

      if (template?.id) {
        await updateTemplate(template.id, templateData)
      } else {
        await createTemplate(templateData)
      }
      
      if (onSave) {
        await onSave(templateData)
      }
      toast.success('Template saved successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to save template')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>
            {template ? 'Edit PM Template' : 'Create PM Template'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Basic Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <Label htmlFor="name">Template Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., HVAC Filter Replacement"
              />
            </div>
            <div>
              <Label htmlFor="frequency">Frequency *</Label>
              <Select value={formData.frequency} onValueChange={(value) => setFormData(prev => ({ ...prev, frequency: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mechanical">Mechanical</SelectItem>
                  <SelectItem value="electrical">Electrical</SelectItem>
                  <SelectItem value="hvac">HVAC</SelectItem>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="safety">Safety</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="estimatedTime">Estimated Time (minutes) *</Label>
              <Input
                id="estimatedTime"
                type="number"
                value={formData.estimatedTime}
                onChange={(e) => setFormData(prev => ({ ...prev, estimatedTime: parseInt(e.target.value) || 0 }))}
                min="1"
              />
            </div>
          </motion.div>

          {/* Checklist Items */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Checklist Items *</h3>
              <Button onClick={addChecklistItem} size="sm" variant="outline">
                <Plus className="h-3 w-3 mr-1" />
                Add Item
              </Button>
            </div>
            <div className="space-y-3">
              {formData.checklist.map((item, index) => (
                <div key={item.id} className="flex items-center gap-3">
                  <span className="text-sm text-gray-500 w-8">{index + 1}.</span>
                  <Input
                    value={item.description}
                    onChange={(e) => updateChecklistItem(item.id, e.target.value)}
                    placeholder="Enter checklist step description"
                    className="flex-1"
                  />
                  {formData.checklist.length > 1 && (
                    <Button
                      onClick={() => removeChecklistItem(item.id)}
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Tools & Materials */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Required Tools & Materials *</h3>
              <Button onClick={addTool} size="sm" variant="outline">
                <Plus className="h-3 w-3 mr-1" />
                Add Tool
              </Button>
            </div>
            <div className="space-y-3">
              {formData.tools.map((tool, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Input
                    value={tool}
                    onChange={(e) => updateTool(index, e.target.value)}
                    placeholder="e.g., Screwdriver, Safety gloves, Filter"
                    className="flex-1"
                  />
                  {formData.tools.length > 1 && (
                    <Button
                      onClick={() => removeTool(index)}
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Safety Instructions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <h3 className="font-semibold text-gray-900">Safety Instructions</h3>
            </div>
            <Textarea
              value={formData.safetyInstructions}
              onChange={(e) => setFormData(prev => ({ ...prev, safetyInstructions: e.target.value }))}
              placeholder="Enter safety instructions that workers must acknowledge before starting..."
              rows={3}
            />
          </motion.div>

          {/* Validation Requirements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            <h3 className="font-semibold text-gray-900">Validation Requirements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 border rounded-lg">
                <Checkbox
                  id="requirePhoto"
                  checked={formData.requirePhoto}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, requirePhoto: checked as boolean }))}
                />
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-blue-600" />
                  <Label htmlFor="requirePhoto" className="font-medium">
                    Require Photo Evidence
                  </Label>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg">
                <Checkbox
                  id="requireRemark"
                  checked={formData.requireRemark}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, requireRemark: checked as boolean }))}
                />
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-green-600" />
                  <Label htmlFor="requireRemark" className="font-medium">
                    Require Worker Remarks
                  </Label>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Document Attachments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-4"
          >
            <h3 className="font-semibold text-gray-900">Reference Documents</h3>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">Upload manuals, SOPs, or reference documents</p>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <Label htmlFor="file-upload">
                <Button variant="outline" size="sm" asChild>
                  <span>Choose Files</span>
                </Button>
              </Label>
            </div>

            {formData.attachments.length > 0 && (
              <div className="space-y-2">
                {formData.attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-600" />
                      <span className="text-sm">{file.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {(file.size / 1024 / 1024).toFixed(1)} MB
                      </Badge>
                    </div>
                    <Button
                      onClick={() => removeAttachment(index)}
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        </div>
        
        {/* Actions */}
        <div className="sticky bottom-0 bg-white border-t p-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700">
            {saving ? 'Saving...' : 'Save Template'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}