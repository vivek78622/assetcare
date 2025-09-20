import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  getDocs, 
  orderBy,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { uploadBytes, ref, getDownloadURL } from 'firebase/storage'
import { storage } from '@/lib/firebase'

export interface TaskSubmission {
  id?: string
  taskId: string
  submittedBy: string
  submittedAt: Timestamp
  checklist: Array<{
    id: string
    description: string
    completed: boolean
  }>
  photos: string[]
  remark: string
  attachments: Array<{
    name: string
    url: string
  }>
  status: 'submitted' | 'approved' | 'rejected'
  managerComment?: string
  approvedBy?: string
  approvedAt?: Timestamp
  rejectedBy?: string
  rejectedAt?: Timestamp
}

export class TaskValidationService {
  
  static async submitTask(
    taskId: string,
    submissionData: {
      checklist: Array<{ id: string; description: string; completed: boolean }>
      photos: File[]
      remark: string
      attachments: File[]
      submittedBy: string
    }
  ) {
    try {
      // Upload photos
      const photoUrls = await Promise.all(
        submissionData.photos.map(async (photo) => {
          const photoRef = ref(storage, `task-photos/${taskId}/${Date.now()}-${photo.name}`)
          const snapshot = await uploadBytes(photoRef, photo)
          return await getDownloadURL(snapshot.ref)
        })
      )

      // Upload attachments
      const attachmentData = await Promise.all(
        submissionData.attachments.map(async (file) => {
          const fileRef = ref(storage, `task-attachments/${taskId}/${Date.now()}-${file.name}`)
          const snapshot = await uploadBytes(fileRef, file)
          const url = await getDownloadURL(snapshot.ref)
          return { name: file.name, url }
        })
      )

      // Create submission record
      const submission: Omit<TaskSubmission, 'id'> = {
        taskId,
        submittedBy: submissionData.submittedBy,
        submittedAt: serverTimestamp() as Timestamp,
        checklist: submissionData.checklist,
        photos: photoUrls,
        remark: submissionData.remark,
        attachments: attachmentData,
        status: 'submitted'
      }

      const docRef = await addDoc(collection(db, 'taskSubmissions'), submission)

      // Update task status
      await updateDoc(doc(db, 'tasks', taskId), {
        status: 'submitted',
        submissionId: docRef.id,
        updatedAt: serverTimestamp()
      })

      return { success: true, submissionId: docRef.id }
    } catch (error) {
      console.error('Error submitting task:', error)
      return { success: false, error: 'Failed to submit task' }
    }
  }

  static async getSubmissions(companyId: string, filters?: { status?: string; workerId?: string }) {
    try {
      let q = query(
        collection(db, 'taskSubmissions'),
        orderBy('submittedAt', 'desc')
      )

      if (filters?.status) {
        q = query(q, where('status', '==', filters.status))
      }

      if (filters?.workerId) {
        q = query(q, where('submittedBy', '==', filters.workerId))
      }

      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TaskSubmission[]
    } catch (error) {
      console.error('Error fetching submissions:', error)
      return []
    }
  }

  static async approveSubmission(
    submissionId: string,
    managerId: string,
    managerComment?: string
  ) {
    try {
      const submissionRef = doc(db, 'taskSubmissions', submissionId)
      
      await updateDoc(submissionRef, {
        status: 'approved',
        approvedBy: managerId,
        approvedAt: serverTimestamp(),
        managerComment: managerComment || ''
      })

      // Get submission to update related task
      const submissionDoc = await getDocs(
        query(collection(db, 'taskSubmissions'), where('__name__', '==', submissionId))
      )
      
      if (!submissionDoc.empty) {
        const submission = submissionDoc.docs[0].data()
        await updateDoc(doc(db, 'tasks', submission.taskId), {
          status: 'completed',
          completedAt: serverTimestamp(),
          approvedBy: managerId
        })
      }

      return { success: true }
    } catch (error) {
      console.error('Error approving submission:', error)
      return { success: false, error: 'Failed to approve submission' }
    }
  }

  static async rejectSubmission(
    submissionId: string,
    managerId: string,
    managerComment: string
  ) {
    try {
      const submissionRef = doc(db, 'taskSubmissions', submissionId)
      
      await updateDoc(submissionRef, {
        status: 'rejected',
        rejectedBy: managerId,
        rejectedAt: serverTimestamp(),
        managerComment
      })

      // Get submission to update related task
      const submissionDoc = await getDocs(
        query(collection(db, 'taskSubmissions'), where('__name__', '==', submissionId))
      )
      
      if (!submissionDoc.empty) {
        const submission = submissionDoc.docs[0].data()
        await updateDoc(doc(db, 'tasks', submission.taskId), {
          status: 'rework-required',
          rejectedAt: serverTimestamp(),
          rejectedBy: managerId,
          managerComment
        })
      }

      return { success: true }
    } catch (error) {
      console.error('Error rejecting submission:', error)
      return { success: false, error: 'Failed to reject submission' }
    }
  }

  static async getSubmissionById(submissionId: string) {
    try {
      const submissionDoc = await getDocs(
        query(collection(db, 'taskSubmissions'), where('__name__', '==', submissionId))
      )
      
      if (submissionDoc.empty) {
        return null
      }

      return {
        id: submissionDoc.docs[0].id,
        ...submissionDoc.docs[0].data()
      } as TaskSubmission
    } catch (error) {
      console.error('Error fetching submission:', error)
      return null
    }
  }

  static async getWorkerSubmissions(workerId: string) {
    try {
      const q = query(
        collection(db, 'taskSubmissions'),
        where('submittedBy', '==', workerId),
        orderBy('submittedAt', 'desc')
      )

      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TaskSubmission[]
    } catch (error) {
      console.error('Error fetching worker submissions:', error)
      return []
    }
  }
}