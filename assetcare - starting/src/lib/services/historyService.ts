import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  Timestamp 
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface HistoryEntry {
  id?: string
  workerId: string
  workerName: string
  taskId: string
  taskName: string
  equipmentId: string
  equipmentName: string
  status: 'completed' | 'overdue' | 'rescheduled'
  completedAt: Timestamp
  remarks?: string
  duration?: string
  companyId: string
}

export class HistoryService {
  static async logTaskCompletion(
    workerId: string,
    workerName: string,
    taskId: string,
    taskName: string,
    equipmentId: string,
    equipmentName: string,
    companyId: string,
    remarks?: string,
    duration?: string
  ) {
    try {
      const historyEntry: Omit<HistoryEntry, 'id'> = {
        workerId,
        workerName,
        taskId,
        taskName,
        equipmentId,
        equipmentName,
        status: 'completed',
        completedAt: Timestamp.now(),
        remarks,
        duration,
        companyId
      }

      const docRef = await addDoc(collection(db, 'history'), historyEntry)
      return { success: true, historyId: docRef.id }
    } catch (error) {
      console.error('Error logging task completion:', error)
      return { success: false, error: 'Failed to log completion' }
    }
  }

  static async getWorkerHistory(workerId: string) {
    try {
      const q = query(
        collection(db, 'history'),
        where('workerId', '==', workerId),
        orderBy('completedAt', 'desc')
      )

      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HistoryEntry[]
    } catch (error) {
      console.error('Error fetching worker history:', error)
      return []
    }
  }

  static async getCompanyHistory(companyId: string) {
    try {
      const q = query(
        collection(db, 'history'),
        where('companyId', '==', companyId),
        orderBy('completedAt', 'desc')
      )

      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HistoryEntry[]
    } catch (error) {
      console.error('Error fetching company history:', error)
      return []
    }
  }
}