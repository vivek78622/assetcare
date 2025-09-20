import { 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  doc,
  Timestamp
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { NotificationService } from './notificationService'

export class OverdueTaskService {
  // Check and update overdue tasks
  static async checkOverdueTasks() {
    try {
      const now = Timestamp.now()
      
      // Query tasks that are past due date and not completed
      const q = query(
        collection(db, 'tasks'),
        where('dueDate', '<', now),
        where('status', 'in', ['pending', 'in-progress'])
      )
      
      const snapshot = await getDocs(q)
      const overdueTasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      
      // Update status to overdue and create notifications
      for (const task of overdueTasks) {
        // Update task status
        await updateDoc(doc(db, 'tasks', task.id), {
          status: 'overdue'
        })
        
        // Notify assigned worker
        await NotificationService.createNotification({
          userId: task.assignedTo,
          type: 'task-overdue',
          message: `Task is overdue: ${task.title}`,
          read: false
        })
        
        // Notify manager
        await NotificationService.createNotification({
          userId: task.createdBy,
          type: 'task-overdue',
          message: `Task is overdue: ${task.title} (assigned to worker)`,
          read: false
        })
      }
      
      return { success: true, updatedCount: overdueTasks.length }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }
}