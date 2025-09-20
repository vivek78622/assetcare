import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  Timestamp,
  getDoc
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface TaskSubmission {
  id?: string
  taskId: string
  taskName: string
  equipmentId: string
  equipmentName: string
  assignedTo: string
  assignedToName: string
  companyId: string
  
  // Worker submission data
  workerSubmission?: {
    checklistCompleted: Array<{ id: string; completed: boolean; notes?: string }>
    photos: string[]
    remark: string
    attachments: string[]
    submittedAt: Timestamp
    submittedBy: string
  }
  
  // Original task data
  checklist: Array<{ id: string; description: string; required: boolean }>
  tools?: string[]
  safetyInstructions?: string[]
  
  // Manager review
  managerApproval?: {
    status: 'pending' | 'approved' | 'rejected'
    comment?: string
    reviewedAt?: Timestamp
    reviewedBy?: string
  }
  
  status: 'assigned' | 'in-progress' | 'submitted' | 'approved' | 'rejected' | 'completed'
  priority: 'low' | 'medium' | 'high' | 'critical'
  dueDate: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export class TaskSubmissionService {
  
  // Submit task with worker data
  static async submitTask(
    taskId: string,
    workerId: string,
    submissionData: {
      checklistCompleted: Array<{ id: string; completed: boolean; notes?: string }>
      photos: string[]
      remark: string
      attachments: string[]
    }
  ) {
    try {
      const taskRef = doc(db, 'tasks', taskId)
      const taskDoc = await getDoc(taskRef)
      
      if (!taskDoc.exists()) {
        return { success: false, error: 'Task not found' }
      }
      
      const taskData = taskDoc.data()
      
      await updateDoc(taskRef, {
        workerSubmission: {
          ...submissionData,
          submittedAt: Timestamp.now(),
          submittedBy: workerId
        },
        status: 'submitted',
        updatedAt: Timestamp.now()
      })
      
      return { success: true }
    } catch (error) {
      console.error('Error submitting task:', error)
      return { success: false, error: 'Failed to submit task' }
    }
  }
  
  // Get submissions for manager review
  static async getSubmissionsForReview(companyId: string) {
    try {
      const q = query(
        collection(db, 'tasks'),
        where('companyId', '==', companyId)
      )
      
      const snapshot = await getDocs(q)
      const allTasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TaskSubmission[]
      
      // Filter in memory to avoid index requirement
      return allTasks.filter(task => 
        ['submitted', 'approved', 'rejected'].includes(task.status)
      ).sort((a, b) => {
        const aTime = a.updatedAt?.toMillis?.() || 0
        const bTime = b.updatedAt?.toMillis?.() || 0
        return bTime - aTime
      })
    } catch (error) {
      console.error('Error fetching submissions:', error)
      return []
    }
  }
  
  // Subscribe to submissions for real-time updates
  static subscribeToSubmissions(
    companyId: string,
    callback: (submissions: TaskSubmission[]) => void
  ) {
    const q = query(
      collection(db, 'tasks'),
      where('companyId', '==', companyId)
    )
    
    return onSnapshot(q, (snapshot) => {
      const allTasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TaskSubmission[]
      
      // Filter and sort in memory
      const submissions = allTasks
        .filter(task => ['submitted', 'approved', 'rejected'].includes(task.status))
        .sort((a, b) => {
          const aTime = a.updatedAt?.toMillis?.() || 0
          const bTime = b.updatedAt?.toMillis?.() || 0
          return bTime - aTime
        })
      
      callback(submissions)
    })
  }
  
  // Manager approve task
  static async approveTask(
    taskId: string,
    managerId: string,
    comment?: string
  ) {
    try {
      const taskRef = doc(db, 'tasks', taskId)
      
      await updateDoc(taskRef, {
        'managerApproval.status': 'approved',
        'managerApproval.comment': comment || '',
        'managerApproval.reviewedAt': Timestamp.now(),
        'managerApproval.reviewedBy': managerId,
        status: 'completed',
        updatedAt: Timestamp.now()
      })
      
      return { success: true }
    } catch (error) {
      console.error('Error approving task:', error)
      return { success: false, error: 'Failed to approve task' }
    }
  }
  
  // Manager reject task
  static async rejectTask(
    taskId: string,
    managerId: string,
    comment: string
  ) {
    try {
      const taskRef = doc(db, 'tasks', taskId)
      
      await updateDoc(taskRef, {
        'managerApproval.status': 'rejected',
        'managerApproval.comment': comment,
        'managerApproval.reviewedAt': Timestamp.now(),
        'managerApproval.reviewedBy': managerId,
        status: 'rejected',
        updatedAt: Timestamp.now()
      })
      
      return { success: true }
    } catch (error) {
      console.error('Error rejecting task:', error)
      return { success: false, error: 'Failed to reject task' }
    }
  }
  
  // Get single submission by ID
  static async getSubmissionById(taskId: string) {
    try {
      const taskDoc = await getDoc(doc(db, 'tasks', taskId))
      
      if (!taskDoc.exists()) {
        return null
      }
      
      return {
        id: taskDoc.id,
        ...taskDoc.data()
      } as TaskSubmission
    } catch (error) {
      console.error('Error fetching submission:', error)
      return null
    }
  }
}