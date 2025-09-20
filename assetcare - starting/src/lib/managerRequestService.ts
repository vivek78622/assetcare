import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  addDoc
} from 'firebase/firestore'
import { db } from './firebase'

export interface ManagerRequest {
  id?: string
  email: string
  firstName: string
  lastName: string
  companyName: string
  password: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: any
  updatedAt: any
}

export class ManagerRequestService {
  
  // Submit manager request
  static async submitRequest(
    email: string,
    firstName: string,
    lastName: string,
    companyName: string,
    password: string
  ): Promise<void> {
    try {
      const request = {
        email,
        firstName,
        lastName,
        companyName,
        password,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }
      
      await addDoc(collection(db, 'managerRequests'), request)
    } catch (error: any) {
      console.error('Error submitting manager request:', error)
      throw new Error(error.message || 'Failed to submit manager request')
    }
  }
  
  // Get all pending requests (admin only)
  static async getPendingRequests(): Promise<ManagerRequest[]> {
    try {
      const q = query(
        collection(db, 'managerRequests'),
        where('status', '==', 'pending')
      )
      
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date()
      })) as ManagerRequest[]
    } catch (error: any) {
      console.error('Error getting pending requests:', error)
      throw new Error(error.message || 'Failed to get pending requests')
    }
  }
  
  // Approve manager request
  static async approveRequest(requestId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'managerRequests', requestId), {
        status: 'approved',
        updatedAt: serverTimestamp()
      })
    } catch (error: any) {
      console.error('Error approving manager request:', error)
      throw new Error(error.message || 'Failed to approve manager request')
    }
  }
  
  // Reject manager request
  static async rejectRequest(requestId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'managerRequests', requestId), {
        status: 'rejected',
        updatedAt: serverTimestamp()
      })
    } catch (error: any) {
      console.error('Error rejecting manager request:', error)
      throw new Error(error.message || 'Failed to reject manager request')
    }
  }
  
  // Check if user has pending request
  static async hasPendingRequest(email: string): Promise<boolean> {
    try {
      const q = query(
        collection(db, 'managerRequests'),
        where('email', '==', email),
        where('status', '==', 'pending')
      )
      
      const snapshot = await getDocs(q)
      return !snapshot.empty
    } catch (error: any) {
      console.error('Error checking pending request:', error)
      return false
    }
  }
  
  // Check if user is approved
  static async isApproved(email: string): Promise<ManagerRequest | null> {
    try {
      const q = query(
        collection(db, 'managerRequests'),
        where('email', '==', email),
        where('status', '==', 'approved')
      )
      
      const snapshot = await getDocs(q)
      if (snapshot.empty) return null
      
      const docData = snapshot.docs[0]
      return {
        id: docData.id,
        ...docData.data(),
        createdAt: docData.data().createdAt?.toDate() || new Date(),
        updatedAt: docData.data().updatedAt?.toDate() || new Date()
      } as ManagerRequest
    } catch (error: any) {
      console.error('Error checking approved request:', error)
      return null
    }
  }
}