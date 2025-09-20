export interface ChecklistStep {
  id: string
  description: string
  requiresPhoto: boolean
  requiresRemarks: boolean
}

export interface PMTemplate {
  id?: string
  _id?: string
  companyId: string
  name: string
  frequency: string
  category: string
  linkedEquipment?: number
  lastUpdated?: string
  steps?: number
  estimatedTime?: number
  completionRate?: number
  checklistSteps: ChecklistStep[]
  tools?: string
  safetyInstructions?: string
  createdAt?: any
  updatedAt?: any
}

export interface TemplateFormData {
  name: string
  frequency: string
  category: string
  estimatedTime: string
  checklistSteps: ChecklistStep[]
  tools: string
  safetyInstructions: string
}

export interface TemplateSchedule {
  id?: string
  templateId: string
  assignedTo: string
  equipment: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  startDate: string
  recurring: boolean
  recurringType?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  status: 'pending' | 'in-progress' | 'completed'
  companyId: string
}