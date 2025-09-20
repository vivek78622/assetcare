'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Search, 
  Edit,
  Trash2,
  Eye,
  Calendar,
  Clock,
  Wrench,
  FileText,
  Camera,
  MessageSquare,
  GripVertical,
  X,
  Upload,
  Shield,
  CheckSquare,
  BarChart3,
  Loader2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { templateAPI, equipmentAPI, workersAPI, tasksAPI } from '@/lib/api'
import { PMTemplate, ChecklistStep, TemplateFormData } from '@/types/template'
import { toast } from '@/lib/utils'
import { useAuth } from '@/context/FirebaseAuthContext'
import { useConfirmDialog } from '@/hooks/useConfirmDialog'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'



const frequencies = ['All', 'Daily', 'Weekly', 'Monthly', 'Half-Yearly', 'Yearly']
const categories = ['All', 'HVAC', 'Electrical', 'Plumbing', 'Power', 'Safety', 'Mechanical']

export default function PMTemplateBuilder() {
  const { userProfile } = useAuth()
  const [templates, setTemplates] = useState<PMTemplate[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFrequency, setSelectedFrequency] = useState('All')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailDrawer, setShowDetailDrawer] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<PMTemplate | null>(null)
  const [editingTemplate, setEditingTemplate] = useState<PMTemplate | null>(null)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [templateToSchedule, setTemplateToSchedule] = useState<PMTemplate | null>(null)
  const [equipment, setEquipment] = useState<any[]>([])
  const [workers, setWorkers] = useState<any[]>([])
  const { isOpen, config, isLoading, showConfirmDialog, closeDialog, handleConfirm } = useConfirmDialog()
  
  // Form state
  const [formData, setFormData] = useState<TemplateFormData>({
    name: '',
    frequency: '',
    category: '',
    estimatedTime: '',
    checklistSteps: [],
    tools: '',
    safetyInstructions: ''
  })

  const loadTemplates = useCallback(async () => {
    if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
      setTemplates([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      const response = await templateAPI.getTemplates(userProfile.companyId)
      console.log('Raw templates from API:', response)
      const processedTemplates = Array.isArray(response) ? response.map(template => ({
        ...template,
        name: template.name || 'Untitled Template',
        category: template.category || 'Uncategorized',
        frequency: template.frequency || 'Monthly',
        estimatedTime: template.estimatedTime || 0,
        linkedEquipment: template.linkedEquipment || 0,
        completionRate: template.completionRate || 0,
        checklistSteps: template.checklistSteps || []
      })) : []
      console.log('Processed templates:', processedTemplates)
      setTemplates(processedTemplates)
    } catch (error) {
      console.error('Failed to load templates:', error)
      setTemplates([])
    } finally {
      setLoading(false)
    }
  }, [userProfile?.companyId])

  // Load templates and related data on component mount
  useEffect(() => {
    const companyId = userProfile?.companyId
    console.log('Templates page mounted, userProfile:', userProfile)
    if (companyId && companyId !== 'undefined') {
      console.log('Loading templates for company:', companyId)
      loadTemplates()
      loadEquipmentAndWorkers()
    } else {
      console.warn('No valid companyId found:', companyId)
      setLoading(false)
    }
  }, [userProfile?.companyId, loadTemplates])

  const loadEquipmentAndWorkers = async () => {
    if (!userProfile?.companyId) return
    
    try {
      const [equipmentData, workersData] = await Promise.all([
        equipmentAPI.getEquipment(userProfile.companyId),
        workersAPI.getWorkers(userProfile.companyId)
      ])
      setEquipment(equipmentData)
      setWorkers(workersData)
    } catch (error) {
      console.error('Failed to load equipment and workers:', error)
    }
  }

  const getFrequencyIcon = (freq: string) => {
    switch (freq) {
      case 'Daily': return '🗓️'
      case 'Weekly': return '📅'
      case 'Monthly': return '📆'
      case 'Half-Yearly': return '📋'
      case 'Yearly': return '🗂️'
      default: return '📄'
    }
  }

  const getFrequencyColor = (freq: string) => {
    switch (freq) {
      case 'Daily': return 'bg-blue-100 text-blue-700'
      case 'Weekly': return 'bg-green-100 text-green-700'
      case 'Monthly': return 'bg-purple-100 text-purple-700'
      case 'Half-Yearly': return 'bg-orange-100 text-orange-700'
      case 'Yearly': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const addChecklistStep = () => {
    const newStep: ChecklistStep = {
      id: `step-${Date.now()}`,
      description: '',
      requiresPhoto: false,
      requiresRemarks: false
    }
    setFormData(prev => ({
      ...prev,
      checklistSteps: [...prev.checklistSteps, newStep]
    }))
  }

  const updateChecklistStep = (id: string, field: keyof ChecklistStep, value: any) => {
    setFormData(prev => ({
      ...prev,
      checklistSteps: prev.checklistSteps.map(step => 
        step.id === id ? { ...step, [field]: value } : step
      )
    }))
  }

  const removeChecklistStep = (id: string) => {
    setFormData(prev => ({
      ...prev,
      checklistSteps: prev.checklistSteps.filter(step => step.id !== id)
    }))
  }

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = (template.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFrequency = selectedFrequency === 'All' || template.frequency === selectedFrequency
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory
    return matchesSearch && matchesFrequency && matchesCategory
  })

  const resetForm = () => {
    setFormData({
      name: '',
      frequency: '',
      category: '',
      estimatedTime: '',
      checklistSteps: [],
      tools: '',
      safetyInstructions: ''
    })
    setEditingTemplate(null)
  }

  const handleCreateTemplate = async () => {
    if (!userProfile?.companyId) {
      toast.error('Company ID not found. Please try logging in again.')
      return
    }
    
    if (!formData.name.trim()) {
      toast.error('Template name is required')
      return
    }
    
    try {
      setLoading(true)
      const templateData = {
        name: formData.name.trim(),
        category: formData.category || 'Uncategorized',
        frequency: formData.frequency || 'Monthly',
        estimatedTime: parseInt(formData.estimatedTime) || 0,
        checklistSteps: formData.checklistSteps || [],
        tools: formData.tools || '',
        safetyInstructions: formData.safetyInstructions || ''
      }
      
      console.log('Creating template with data:', templateData)
      const result = await templateAPI.createTemplate(userProfile.companyId, templateData)
      console.log('Template creation result:', result)
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to create template')
      }
      
      await loadTemplates()
      setShowCreateModal(false)
      resetForm()
      toast.success('Template created successfully!')
    } catch (error: any) {
      console.error('Failed to create template:', error)
      toast.error(`Failed to create template: ${error?.message || 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  const handleEditTemplate = (template: PMTemplate) => {
    setEditingTemplate(template)
    setFormData({
      name: template.name,
      category: template.category,
      frequency: template.frequency,
      estimatedTime: template.estimatedTime?.toString() || '',
      checklistSteps: template.checklistSteps || [],
      tools: template.tools || '',
      safetyInstructions: template.safetyInstructions || ''
    })
    setShowCreateModal(true)
  }

  const handleUpdateTemplate = async () => {
    if (!editingTemplate || !userProfile?.companyId) return
    
    try {
      setLoading(true)
      const templateData = {
        name: formData.name,
        category: formData.category,
        frequency: formData.frequency,
        estimatedTime: parseInt(formData.estimatedTime) || 0,
        checklistSteps: formData.checklistSteps,
        tools: formData.tools,
        safetyInstructions: formData.safetyInstructions
      }
      
      const result = await templateAPI.updateTemplate(editingTemplate.id || editingTemplate._id!, templateData)
      if (!result.success) {
        throw new Error(result.error)
      }
      await loadTemplates()
      setShowCreateModal(false)
      resetForm()
      toast.success('Template updated successfully!')
    } catch (error) {
      console.error('Failed to update template:', error)
      toast.error('Failed to update template. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTemplate = async (template: PMTemplate) => {
    showConfirmDialog({
      title: 'Delete Template',
      message: `Are you sure you want to delete "${template.name}"? This will remove the template and all its associated data permanently.`,
      confirmText: 'Delete Template',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: async () => {
        try {
          setLoading(true)
          const result = await templateAPI.deleteTemplate(template.id || template._id!)
          if (!result.success) {
            throw new Error(result.error)
          }
          await loadTemplates()
          toast.success('Template deleted successfully!')
        } catch (error) {
          console.error('Failed to delete template:', error)
          toast.error('Failed to delete template. Please try again.')
          throw error
        } finally {
          setLoading(false)
        }
      }
    })
  }

  const handleScheduleTemplate = (template: PMTemplate) => {
    setTemplateToSchedule(template)
    setShowScheduleModal(true)
  }

  const handleScheduleSubmit = async (scheduleData: any) => {
    if (!templateToSchedule || !userProfile?.companyId) return
    
    try {
      setLoading(true)
      
      // Get equipment and worker names
      const selectedEquipment = equipment.find(eq => eq.id === scheduleData.equipment)
      const selectedWorker = workers.find(w => w.id === scheduleData.assignedTo)
      
      // Create task from template
      const taskData = {
        taskName: templateToSchedule.name,
        title: templateToSchedule.name,
        equipment: selectedEquipment?.name || '',
        equipmentId: scheduleData.equipment,
        equipmentName: selectedEquipment?.name || '',
        assignedTo: scheduleData.assignedTo,
        assignedToName: selectedWorker?.name || '',
        assignedByName: `${userProfile?.firstName || ''} ${userProfile?.lastName || ''}`.trim(),
        priority: scheduleData.priority,
        dueDate: new Date(`${scheduleData.startDate}T${scheduleData.startTime}`),
        templateId: templateToSchedule.id || templateToSchedule._id,
        companyId: userProfile.companyId,
        location: scheduleData.location,
        description: scheduleData.notes,
        remarks: scheduleData.notes,
        checklistSteps: templateToSchedule.checklistSteps || [],
        checklist: templateToSchedule.checklistSteps || [],
        tools: templateToSchedule.tools || '',
        safetyInstructions: templateToSchedule.safetyInstructions || '',
        requirePhoto: templateToSchedule.checklistSteps?.some(step => step.requiresPhoto) || false,
        requireRemark: templateToSchedule.checklistSteps?.some(step => step.requiresRemarks) || false,
        estimatedTime: templateToSchedule.estimatedTime || 0
      }
      
      const { Timestamp } = await import('firebase/firestore')
      const result = await tasksAPI.createTask({
        ...taskData,
        dueDate: Timestamp.fromDate(taskData.dueDate)
      })
      
      if (result.success) {
        // If recurring, create additional tasks
        if (scheduleData.recurring && scheduleData.recurringType) {
          await createRecurringTasks(taskData, scheduleData)
        }
        
        toast.success('Template scheduled successfully!')
        setShowScheduleModal(false)
        setTemplateToSchedule(null)
      } else {
        throw new Error(result.error || 'Failed to schedule template')
      }
    } catch (error: any) {
      console.error('Failed to schedule template:', error)
      toast.error(error.message || 'Failed to schedule template')
    } finally {
      setLoading(false)
    }
  }
  
  const createRecurringTasks = async (baseTask: any, scheduleData: any) => {
    const { recurringType } = scheduleData
    const startDate = new Date(`${scheduleData.startDate}T${scheduleData.startTime}`)
    const tasks = []
    
    // Define time periods and max occurrences for each frequency
    let endDate = new Date(startDate)
    let maxOccurrences = 1
    
    switch (recurringType) {
      case 'daily':
        endDate.setDate(startDate.getDate() + 30) // 1 month (30 days)
        maxOccurrences = 30
        break
      case 'weekly':
        endDate.setDate(startDate.getDate() + 35) // 1 month (5 weeks)
        maxOccurrences = 5
        break
      case 'monthly':
        endDate.setMonth(startDate.getMonth() + 6) // 6 months
        maxOccurrences = 6
        break
      case 'quarterly':
      case 'half-yearly':
        endDate.setFullYear(startDate.getFullYear() + 2) // 2 years
        maxOccurrences = 8 // 2 years = 8 quarters
        break
      case 'yearly':
        endDate.setFullYear(startDate.getFullYear() + 3) // 3 years
        maxOccurrences = 3
        break
      default:
        endDate.setDate(startDate.getDate() + 30) // Default to 30 days
        maxOccurrences = 1
    }
    
    for (let i = 1; i < maxOccurrences; i++) {
      const nextDate = new Date(startDate)
      
      switch (recurringType) {
        case 'daily':
          nextDate.setDate(startDate.getDate() + i)
          break
        case 'weekly':
          nextDate.setDate(startDate.getDate() + (i * 7))
          break
        case 'monthly':
          nextDate.setMonth(startDate.getMonth() + i)
          break
        case 'quarterly':
          nextDate.setMonth(startDate.getMonth() + (i * 3))
          break
        case 'half-yearly':
          nextDate.setMonth(startDate.getMonth() + (i * 6))
          break
        case 'yearly':
          nextDate.setFullYear(startDate.getFullYear() + i)
          break
      }
      
      // Ensure we don't exceed the defined time period for this frequency
      if (nextDate > endDate) break
      
      tasks.push({
        ...baseTask,
        dueDate: nextDate,
        taskName: baseTask.taskName,
        title: baseTask.taskName
      })
    }
    
    // Create all recurring tasks with proper Timestamp format
    const { Timestamp } = await import('firebase/firestore')
    await Promise.all(tasks.map(task => tasksAPI.createTask({
      ...task,
      dueDate: Timestamp.fromDate(task.dueDate)
    })))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">PM Template Builder</h1>
          <p className="text-gray-600">Create and manage standardized maintenance templates</p>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create New Template
        </Button>
      </motion.div>

      {/* Analytics Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-4 md:grid-cols-4"
      >
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{templates.length}</p>
                <p className="text-sm text-gray-600">Total Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Calendar className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {templates.filter(t => t.frequency === 'Daily').length}
                </p>
                <p className="text-sm text-gray-600">Daily Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Wrench className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {templates.reduce((acc, t) => acc + (t.linkedEquipment || 0), 0)}
                </p>
                <p className="text-sm text-gray-600">Linked Equipment</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CheckSquare className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {templates.reduce((acc, t) => acc + (t.checklistSteps?.length || 0), 0)}
                </p>
                <p className="text-sm text-gray-600">Total Steps</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col lg:flex-row gap-4 p-6 bg-white rounded-xl shadow-sm border"
      >
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex gap-3">
          <Select value={selectedFrequency} onValueChange={setSelectedFrequency}>
            <SelectTrigger className="w-40" suppressHydrationWarning>
              <SelectValue placeholder="Frequency" />
            </SelectTrigger>
            <SelectContent>
              {frequencies.map(freq => (
                <SelectItem key={freq} value={freq}>{freq}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-40" suppressHydrationWarning>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Template Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {loading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <span className="ml-2 text-gray-600">Loading templates...</span>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-600 mb-4">Get started by creating your first PM template.</p>
            <Button 
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Template
            </Button>
          </div>
        ) : (
          filteredTemplates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.1 }}
          >
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-gray-900 mb-2">
                      {template.name || 'Untitled Template'}
                    </CardTitle>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getFrequencyColor(template.frequency)}`}>
                        <span>{getFrequencyIcon(template.frequency)}</span>
                        {template.frequency || 'Monthly'}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {template.category || 'Uncategorized'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => handleEditTemplate(template)}
                      disabled={loading}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-red-600"
                      onClick={() => handleDeleteTemplate(template)}
                      disabled={loading}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{template.linkedEquipment || 0} Equipment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{template.checklistSteps?.length || 0} Steps</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{template.estimatedTime || 0}m</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{template.completionRate || 0}%</span>
                  </div>
                </div>
                
                <div className="pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-3">
                    Last updated: {template.updatedAt ? new Date(template.updatedAt.toDate ? template.updatedAt.toDate() : template.updatedAt).toLocaleDateString() : new Date().toLocaleDateString()}
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1 text-xs"
                      onClick={() => {
                        setSelectedTemplate(template)
                        setShowDetailDrawer(true)
                      }}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1 text-xs"
                      onClick={() => handleEditTemplate(template)}
                      disabled={loading}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  </div>
                  <Button 
                    size="sm" 
                    className="w-full text-xs mt-2 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600"
                    onClick={() => handleScheduleTemplate(template)}
                    disabled={loading}
                  >
                    <Calendar className="h-3 w-3 mr-1" />
                    Schedule
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          ))
        )}
      </motion.div>

      {/* Create Template Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingTemplate ? 'Edit Template' : 'Create New Template'}
                </h2>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => {
                    setShowCreateModal(false)
                    resetForm()
                  }}
                  disabled={loading}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name *
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter template name"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency *
                  </label>
                  <Select 
                    value={formData.frequency} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, frequency: value }))}
                    disabled={loading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      {frequencies.slice(1).map(freq => (
                        <SelectItem key={freq} value={freq}>{freq}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                    disabled={loading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.slice(1).map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estimated Time (minutes)
                  </label>
                  <Input
                    type="number"
                    value={formData.estimatedTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimatedTime: e.target.value }))}
                    placeholder="30"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Checklist Builder */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Checklist Steps
                  </label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={addChecklistStep}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Step
                  </Button>
                </div>
                <div className="space-y-3">
                  {formData.checklistSteps.map((step, index) => (
                    <div key={step.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <GripVertical className="h-5 w-5 text-gray-400 mt-2 cursor-move" />
                        <div className="flex-1 space-y-3">
                          <Input
                            value={step.description}
                            onChange={(e) => updateChecklistStep(step.id, 'description', e.target.value)}
                            placeholder={`Step ${index + 1} description`}
                          />
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={step.requiresPhoto}
                                onChange={(e) => updateChecklistStep(step.id, 'requiresPhoto', e.target.checked)}
                                className="rounded"
                              />
                              <Camera className="h-4 w-4" />
                              Requires Photo
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={step.requiresRemarks}
                                onChange={(e) => updateChecklistStep(step.id, 'requiresRemarks', e.target.checked)}
                                className="rounded"
                              />
                              <MessageSquare className="h-4 w-4" />
                              Requires Remarks
                            </label>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeChecklistStep(step.id)}
                          className="text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tools and Safety */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Required Tools/Materials
                  </label>
                  <textarea
                    value={formData.tools}
                    onChange={(e) => setFormData(prev => ({ ...prev, tools: e.target.value }))}
                    placeholder="List required tools and materials..."
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none h-24"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Safety Instructions
                  </label>
                  <textarea
                    value={formData.safetyInstructions}
                    onChange={(e) => setFormData(prev => ({ ...prev, safetyInstructions: e.target.value }))}
                    placeholder="Safety precautions and instructions..."
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none h-24"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attach Documents
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Drop files here or click to upload
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button 
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false)
                  resetForm()
                }}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button 
                className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
                onClick={editingTemplate ? handleUpdateTemplate : handleCreateTemplate}
                disabled={loading || !formData.name.trim() || !formData.frequency || !formData.category || formData.checklistSteps.length === 0}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingTemplate ? 'Update Template' : 'Create Template'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Template Detail Drawer */}
      {showDetailDrawer && selectedTemplate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Template Details</h2>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setShowDetailDrawer(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">{selectedTemplate.name || 'Untitled Template'}</h3>
                <div className="flex gap-2 mb-4">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getFrequencyColor(selectedTemplate.frequency || 'Monthly')}`}>
                    {getFrequencyIcon(selectedTemplate.frequency || 'Monthly')} {selectedTemplate.frequency || 'Monthly'}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {selectedTemplate.category || 'Uncategorized'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-gray-400" />
                  <span>{selectedTemplate.linkedEquipment || 0} Equipment</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>{selectedTemplate.estimatedTime || 0} minutes</span>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Checklist Steps</h4>
                <div className="space-y-2">
                  {selectedTemplate.checklistSteps && selectedTemplate.checklistSteps.length > 0 ? (
                    selectedTemplate.checklistSteps.map((step, index) => (
                      <div key={step.id || index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <CheckSquare className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{step.description}</span>
                        <div className="ml-auto flex gap-2">
                          {step.requiresPhoto && <Camera className="h-3 w-3 text-blue-500" />}
                          {step.requiresRemarks && <MessageSquare className="h-3 w-3 text-green-500" />}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 p-3 bg-gray-50 rounded-lg">
                      No checklist steps defined
                    </div>
                  )}
                </div>
              </div>

              {selectedTemplate.tools && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Required Tools</h4>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">{selectedTemplate.tools}</p>
                  </div>
                </div>
              )}

              {selectedTemplate.safetyInstructions && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Safety Instructions</h4>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">{selectedTemplate.safetyInstructions}</p>
                  </div>
                </div>
              )}

              <TemplateEquipmentSection 
                template={selectedTemplate} 
                onEquipmentUpdate={loadTemplates}
              />
            </div>
          </motion.div>
        </div>
      )}

      {/* Schedule Template Modal */}
      {showScheduleModal && templateToSchedule && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  Schedule Template: {templateToSchedule.name}
                </h2>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => {
                    setShowScheduleModal(false)
                    setTemplateToSchedule(null)
                  }}
                  disabled={loading}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <ScheduleTemplateForm 
              template={templateToSchedule}
              onSubmit={handleScheduleSubmit}
              onCancel={() => {
                setShowScheduleModal(false)
                setTemplateToSchedule(null)
              }}
              loading={loading}
              equipment={equipment}
              workers={workers}
            />
          </motion.div>
        </div>
      )}
      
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

// Schedule Template Form Component
interface ScheduleTemplateFormProps {
  template: PMTemplate
  onSubmit: (data: any) => void
  onCancel: () => void
  loading: boolean
  equipment: any[]
  workers: any[]
}

function ScheduleTemplateForm({ template, onSubmit, onCancel, loading, equipment, workers }: ScheduleTemplateFormProps) {
  const [scheduleData, setScheduleData] = useState({
    startDate: '',
    startTime: '09:00',
    assignedTo: '',
    equipment: '',
    location: '',
    priority: 'medium',
    recurring: true,
    recurringType: template.frequency.toLowerCase(),
    notes: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(scheduleData)
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      {/* Template Info */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-medium text-gray-900 mb-2">Template Details</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <span>Duration: {template.estimatedTime || 30} minutes</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span>Frequency: {template.frequency}</span>
          </div>
        </div>
      </div>

      {/* Schedule Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date *
          </label>
          <Input
            type="date"
            value={scheduleData.startDate}
            onChange={(e) => setScheduleData(prev => ({ ...prev, startDate: e.target.value }))}
            required
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Time *
          </label>
          <Input
            type="time"
            value={scheduleData.startTime}
            onChange={(e) => setScheduleData(prev => ({ ...prev, startTime: e.target.value }))}
            required
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assigned To *
          </label>
          <Select 
            value={scheduleData.assignedTo} 
            onValueChange={(value) => setScheduleData(prev => ({ ...prev, assignedTo: value }))}
            disabled={loading}
          >
            <SelectTrigger>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Equipment *
          </label>
          <Select 
            value={scheduleData.equipment} 
            onValueChange={(value) => setScheduleData(prev => ({ ...prev, equipment: value }))}
            disabled={loading}
          >
            <SelectTrigger>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <Input
            value={scheduleData.location}
            onChange={(e) => setScheduleData(prev => ({ ...prev, location: e.target.value }))}
            placeholder="e.g., Building A - Floor 2"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Priority
          </label>
          <Select 
            value={scheduleData.priority} 
            onValueChange={(value) => setScheduleData(prev => ({ ...prev, priority: value }))}
            disabled={loading}
          >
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
        </div>
      </div>

      {/* Recurring Options */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="recurring"
            checked={scheduleData.recurring}
            onChange={(e) => setScheduleData(prev => ({ ...prev, recurring: e.target.checked }))}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            disabled={loading}
          />
          <label htmlFor="recurring" className="text-sm font-medium text-gray-700">
            Recurring task (recommended for templates)
          </label>
        </div>

        {scheduleData.recurring && (
          <Select 
            value={scheduleData.recurringType} 
            onValueChange={(value) => setScheduleData(prev => ({ ...prev, recurringType: value }))}
            disabled={loading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Additional Notes
        </label>
        <textarea
          value={scheduleData.notes}
          onChange={(e) => setScheduleData(prev => ({ ...prev, notes: e.target.value }))}
          placeholder="Any additional instructions or notes..."
          className="w-full p-3 border border-gray-300 rounded-lg resize-none h-20"
          disabled={loading}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button 
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button 
          type="submit"
          className="bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600"
          disabled={loading || !scheduleData.startDate || !scheduleData.assignedTo || !scheduleData.equipment}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Schedule Template
        </Button>
      </div>
    </form>
  )
}

// Template Equipment Section Component
interface TemplateEquipmentSectionProps {
  template: PMTemplate
  onEquipmentUpdate: () => void
}

function TemplateEquipmentSection({ template, onEquipmentUpdate }: TemplateEquipmentSectionProps) {
  const { userProfile } = useAuth()
  const [equipment, setEquipment] = useState<any[]>([])
  const [connectedEquipment, setConnectedEquipment] = useState<any[]>([])
  const [showConnectModal, setShowConnectModal] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadEquipment()
  }, [template.id, template._id, userProfile?.companyId])

  const loadEquipment = async () => {
    if (!userProfile?.companyId) return
    try {
      const allEquipment = await equipmentAPI.getEquipment(userProfile.companyId)
      setEquipment(allEquipment || [])
      
      // Filter connected equipment
      const templateId = template.id || template._id
      const connected = (allEquipment || []).filter(eq => 
        eq.templateId === templateId || 
        eq.connectedTemplateId === templateId ||
        eq.pmTemplateId === templateId
      )
      setConnectedEquipment(connected)
    } catch (error) {
      console.error('Failed to load equipment:', error)
      setEquipment([])
      setConnectedEquipment([])
    }
  }

  const connectEquipment = async (equipmentId: string) => {
    try {
      setLoading(true)
      const templateId = template.id || template._id
      const result = await equipmentAPI.updateEquipment(equipmentId, { 
        templateId,
        pmFrequency: template.frequency?.toLowerCase() || 'monthly'
      })
      if (result.success) {
        // Update template's linkedEquipment count
        const newCount = connectedEquipment.length + 1
        await templateAPI.updateTemplate(templateId!, { linkedEquipment: newCount })
        
        await loadEquipment()
        onEquipmentUpdate()
        toast.success('Equipment connected successfully!')
        setShowConnectModal(false)
      } else {
        toast.error(result.error || 'Failed to connect equipment')
      }
    } catch (error) {
      console.error('Failed to connect equipment:', error)
      toast.error('Failed to connect equipment')
    } finally {
      setLoading(false)
    }
  }

  const disconnectEquipment = async (equipmentId: string) => {
    try {
      setLoading(true)
      await equipmentAPI.updateEquipment(equipmentId, { templateId: null })
      
      // Update template's linkedEquipment count
      const templateId = template.id || template._id
      const newCount = Math.max(0, connectedEquipment.length - 1)
      await templateAPI.updateTemplate(templateId!, { linkedEquipment: newCount })
      
      await loadEquipment()
      onEquipmentUpdate()
      toast.success('Equipment disconnected successfully!')
    } catch (error) {
      console.error('Failed to disconnect equipment:', error)
      toast.error('Failed to disconnect equipment')
    } finally {
      setLoading(false)
    }
  }

  const availableEquipment = equipment.filter(eq => 
    !eq.templateId && 
    !eq.connectedTemplateId && 
    !eq.pmTemplateId
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-gray-900">Connected Equipment</h4>
        <Button 
          size="sm" 
          variant="outline"
          onClick={() => setShowConnectModal(true)}
          disabled={loading}
        >
          <Plus className="h-3 w-3 mr-1" />
          Connect
        </Button>
      </div>
      
      <div className="space-y-2">
        {connectedEquipment.length > 0 ? (
          connectedEquipment.map(eq => (
            <div key={eq.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
              <span>{eq.name}</span>
              <Button 
                size="sm" 
                variant="ghost"
                onClick={() => disconnectEquipment(eq.id)}
                disabled={loading}
                className="text-red-600 h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))
        ) : (
          <div className="text-sm text-gray-500 p-3 bg-gray-50 rounded-lg">
            No equipment connected
          </div>
        )}
      </div>

      {/* Connect Equipment Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Connect Equipment</h3>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setShowConnectModal(false)}
                  className="h-6 w-6"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="p-4 max-h-60 overflow-y-auto">
              {availableEquipment.length > 0 ? (
                <div className="space-y-2">
                  {availableEquipment.map(eq => (
                    <div key={eq.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="font-medium text-sm">{eq.name}</div>
                        <div className="text-xs text-gray-500">{eq.category}</div>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => connectEquipment(eq.id)}
                        disabled={loading}
                      >
                        Connect
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No available equipment to connect
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}