export type EquipmentStatus = 'Active' | 'In Maintenance' | 'Out of Service' | 'available' | 'in-use' | 'maintenance' | 'retired'
export type Criticality = 'High' | 'Medium' | 'Low'

export interface Equipment {
  id: string
  _id?: string
  name: string
  equipmentId: string
  category: string
  location: string
  status: EquipmentStatus
  criticality?: Criticality
  vendor?: string
  model?: string
  imageUrl?: string
  nextPMDue?: string
  lastMaintenance?: string
  pmFrequency?: string
  assignedWorkerId?: string | null
  assignedTo?: string | null
  condition?: string
}

export interface PMTask {
  id: string
  equipmentId: string
  title: string
  description: string
  status: 'Pending' | 'In Progress' | 'Completed'
  dueDate: string
  estimatedDuration: number
  priority: 'High' | 'Medium' | 'Low'
}