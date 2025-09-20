import { Timestamp } from 'firebase/firestore'

export interface ChecklistItem {
  id: string
  description: string
  completed: boolean
}

export interface WorkerSubmission {
  checklistCompleted: ChecklistItem[]
  photos: string[]
  remark: string
  attachments: string[]
  submittedAt: Timestamp
}

export interface ManagerApproval {
  status: 'pending' | 'approved' | 'rejected'
  comment?: string
  reviewedAt?: Timestamp
  reviewedBy?: string
}