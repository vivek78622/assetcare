import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  updateDoc,
  doc,
  getDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface RescheduleRequest {
  id?: string
  taskId: string
  taskName: string
  equipmentName: string
  equipmentId: string
  requestedBy: string
  workerRole: string
  companyId: string
  originalDate: any
  requestedDate: any
  submittedAt: any
  reason: string
  attachment?: string
  status: 'pending' | 'approved' | 'declined'
  managerRemarks?: string
  createdAt: any
  updatedAt: any
}

export class RescheduleService {
  static async createRescheduleRequest(
    workerId: string,
    companyId: string,
    data: {
      taskId: string
      taskName: string
      equipmentName: string
      equipmentId: string
      originalDate: any
      requestedDate: any
      reason: string
      requestedBy: string
      attachment?: File | null
    }
  ) {
    try {
      let attachmentUrl = ''
      if (data.attachment) {
        // For demo, just store filename
        attachmentUrl = data.attachment.name
      }

      const request: Omit<RescheduleRequest, 'id'> = {
        taskId: data.taskId,
        taskName: data.taskName,
        equipmentName: data.equipmentName,
        equipmentId: data.equipmentId,
        requestedBy: data.requestedBy,
        workerRole: 'Worker',
        companyId,
        originalDate: data.originalDate,
        requestedDate: data.requestedDate,
        submittedAt: serverTimestamp(),
        reason: data.reason,
        attachment: attachmentUrl || undefined,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }

      const docRef = await addDoc(collection(db, 'rescheduleRequests'), request)
      return { success: true, id: docRef.id }
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to create request' }
    }
  }

  static async updateRequestStatus(
    managerId: string,
    requestId: string,
    status: 'approved' | 'declined',
    comment?: string
  ) {
    try {
      // Get the reschedule request first
      const requestDoc = doc(db, 'rescheduleRequests', requestId)
      const requestSnapshot = await getDoc(requestDoc)
      const requestData = requestSnapshot.data() as RescheduleRequest

      // Update the reschedule request status
      await updateDoc(requestDoc, {
        status,
        managerRemarks: comment || '',
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })

      // If approved, update the task's due date
      if (status === 'approved' && requestData.taskId) {
        const taskDoc = doc(db, 'tasks', requestData.taskId)
        await updateDoc(taskDoc, {
          dueDate: requestData.requestedDate,
          updatedAt: serverTimestamp()
        })
      }

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to update request' }
    }
  }

  static subscribeToWorkerRequests(
    workerId: string,
    callback: (requests: RescheduleRequest[]) => void
  ) {
    const q = query(
      collection(db, 'rescheduleRequests'),
      where('workerId', '==', workerId)
    )

    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as RescheduleRequest[]
      
      // Sort by createdAt client-side to avoid index requirement
      requests.sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() || 0
        const bTime = b.createdAt?.toMillis?.() || 0
        return bTime - aTime
      })
      
      callback(requests)
    })
  }

  static subscribeToManagerRequests(
    companyId: string,
    callback: (requests: RescheduleRequest[]) => void
  ) {
    const q = query(
      collection(db, 'rescheduleRequests'),
      where('companyId', '==', companyId)
    )

    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as RescheduleRequest[]
      
      // Sort by createdAt client-side to avoid index requirement
      requests.sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() || 0
        const bTime = b.createdAt?.toMillis?.() || 0
        return bTime - aTime
      })
      
      callback(requests)
    })
  }
}