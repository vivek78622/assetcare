import { addDays, addMonths } from 'date-fns'
import { Timestamp } from 'firebase/firestore'

export interface ScheduleTemplate {
  id: string
  name: string
  checklist: string[]
  tools: string[]
  safetyInstructions: string
  requirePhoto: boolean
  requireRemark: boolean
}

export interface GeneratedSchedule {
  id: string
  templateId: string
  equipmentId: string
  equipmentName: string
  assignedTo: string
  dueDate: Timestamp
  checklist: string[]
  tools: string[]
  safetyInstructions: string
  requirePhoto: boolean
  requireRemark: boolean
  status: 'pending'
  taskName: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  companyId: string
}

export type Frequency = 'daily' | 'weekly' | 'monthly' | 'half-yearly' | 'yearly'

const FREQUENCY_RULES = {
  daily: { count: 30, increment: (date: Date, i: number) => addDays(date, i) },
  weekly: { count: 4, increment: (date: Date, i: number) => addDays(date, i * 7) },
  monthly: { count: 6, increment: (date: Date, i: number) => addMonths(date, i) },
  'half-yearly': { count: 4, increment: (date: Date, i: number) => addMonths(date, i * 6) },
  yearly: { count: 3, increment: (date: Date, i: number) => addMonths(date, i * 12) }
}

export function generateSchedulesFromTemplate(
  template: ScheduleTemplate,
  frequency: Frequency,
  startDate: Date,
  equipmentId: string,
  equipmentName: string,
  assignedTo: string,
  companyId: string,
  priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
): GeneratedSchedule[] {
  const rule = FREQUENCY_RULES[frequency]
  const schedules: GeneratedSchedule[] = []

  for (let i = 0; i < rule.count; i++) {
    const dueDate = rule.increment(startDate, i)
    
    schedules.push({
      id: `schedule-${template.id}-${Date.now()}-${i}`,
      templateId: template.id,
      equipmentId,
      equipmentName,
      assignedTo,
      dueDate: Timestamp.fromDate(dueDate),
      checklist: [...template.checklist],
      tools: [...template.tools],
      safetyInstructions: template.safetyInstructions,
      requirePhoto: template.requirePhoto,
      requireRemark: template.requireRemark,
      status: 'pending',
      taskName: template.name,
      priority,
      companyId
    })
  }

  return schedules
}

export function getSchedulePreview(frequency: Frequency, startDate: Date) {
  const rule = FREQUENCY_RULES[frequency]
  const endDate = rule.increment(startDate, rule.count - 1)
  
  return {
    count: rule.count,
    endDate,
    description: `${rule.count} tasks from ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`
  }
}