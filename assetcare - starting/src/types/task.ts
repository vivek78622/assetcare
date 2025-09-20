export interface Task {
  id: string
  equipmentName: string
  equipmentId: string
  taskType: string
  assignedDate: string
  dueDate: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue'
  progress: number
  description: string
  checklist: string[]
  notes: string
  attachments: string[]
}

export interface TaskFilters {
  search: string
  activeFilter: 'today' | 'week' | 'completed' | 'overdue' | 'all'
}