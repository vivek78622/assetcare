'use client'

import { 
  doc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
  getDoc,
  setDoc,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { sanitizeForLog } from '@/lib/security'

interface WorkerCode {
  code: string
  status: 'unused' | 'used' | 'revoked' | 'expired'
  createdAt: any
  usedBy?: string
  expiryDate?: any
}

export class WorkerCodeService {
  static async createWorkerCode(
    companyId: string, 
    role: string = 'worker',
    expiryDate?: string,
    managerId?: string
  ): Promise<{ success: boolean; code?: string; error?: string }> {
    try {
      console.log('Creating worker code for company:', sanitizeForLog(companyId))
      
      if (!companyId || companyId.trim() === '') {
        return { success: false, error: 'Invalid company ID provided.' }
      }
      
      const code = this.generateCode(companyId)
      console.log('Generated worker code:', sanitizeForLog(code))
      
      const expiry = expiryDate ? new Date(expiryDate) : null
      
      const newCode: WorkerCode = {
        code,
        status: 'unused',
        createdAt: Timestamp.now(),
        ...(expiry && { expiryDate: Timestamp.fromDate(expiry) })
      }
      console.log('New code object:', sanitizeForLog(JSON.stringify(newCode)))

      const companyRef = doc(db, 'companies', companyId)
      let companyDoc = await getDoc(companyRef)
      
      if (!companyDoc.exists()) {
        // Try to create company if it doesn't exist and user is manager
        console.log('Company not found, creating new company:', sanitizeForLog(companyId))
        await setDoc(companyRef, {
          companyId,
          name: 'My Company',
          managerId: managerId || 'system',
          codes: [],
          workers: [],
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        })
        companyDoc = await getDoc(companyRef)
      }
      
      const companyData = companyDoc.data()
      if (!companyData) {
        return { success: false, error: 'Company data not found' }
      }
      console.log('Company data before update:', sanitizeForLog(JSON.stringify(companyData)))
      
      // Ensure codes array exists
      if (!companyData.codes) {
        console.log('Creating new codes array')
        await updateDoc(companyRef, {
          codes: [newCode],
          updatedAt: serverTimestamp()
        })
      } else {
        console.log('Adding to existing codes array')
        await updateDoc(companyRef, {
          codes: arrayUnion(newCode),
          updatedAt: serverTimestamp()
        })
      }

      // Verify the code was added
      const updatedCompanyDoc = await getDoc(companyRef)
      const updatedCompanyData = updatedCompanyDoc.data()
      if (updatedCompanyData) {
        console.log('Company data after update:', sanitizeForLog(JSON.stringify(updatedCompanyData)))
        console.log('All codes in company:', updatedCompanyData?.codes?.map((c: any) => sanitizeForLog(c.code)))
      }

      // Log the action
      try {
        const { AuditService } = await import('./auditService')
        await AuditService.logWorkerCodeGenerated(companyId, managerId || companyData.managerId || 'system', code)
      } catch (auditError) {
        console.warn('Failed to log audit action:', auditError)
      }

      console.log('Worker code created successfully:', sanitizeForLog(code))
      return { success: true, code }
    } catch (error: any) {
      console.error('Error creating worker code:', error)
      return { success: false, error: `Failed to create worker code: ${error.message}` }
    }
  }

  static async useWorkerCode(
    code: string, 
    workerUid: string, 
    workerName: string
  ): Promise<{ success: boolean; companyId?: string; error?: string }> {
    try {
      console.log('Using worker code:', sanitizeForLog(code))
      
      // Extract company ID from code format: C{timestamp}-{timestamp}-{random}
      const companyId = code.trim().split('-')[0]
      console.log('Extracted company ID:', sanitizeForLog(companyId))
      
      const companyRef = doc(db, 'companies', companyId)
      const companyDoc = await getDoc(companyRef)
      
      if (!companyDoc.exists()) {
        console.error('Company not found:', sanitizeForLog(companyId))
        return { success: false, error: 'Invalid worker code - company not found' }
      }

      const companyData = companyDoc.data()
      const codes = companyData.codes || []
      console.log('Available codes:', codes.map((c: any) => sanitizeForLog(c.code)))
      
      const codeIndex = codes.findIndex((c: WorkerCode) => c.code === code.trim())
      if (codeIndex === -1) {
        console.error('Worker code not found in company codes:', sanitizeForLog(code))
        return { success: false, error: 'Worker code not found' }
      }

      const workerCode = codes[codeIndex]
      console.log('Found worker code:', sanitizeForLog(JSON.stringify(workerCode)))
      
      if (workerCode.status !== 'unused') {
        return { success: false, error: 'Worker code already used or expired' }
      }

      if (workerCode.expiryDate && new Date() > workerCode.expiryDate.toDate()) {
        return { success: false, error: 'Worker code has expired' }
      }

      // Update code status
      const updatedCode = { ...workerCode, status: 'used', usedBy: workerUid }
      const updatedCodes = [...codes]
      updatedCodes[codeIndex] = updatedCode

      await updateDoc(companyRef, {
        codes: updatedCodes,
        workers: arrayUnion(workerUid),
        updatedAt: serverTimestamp()
      })

      // Log the action
      try {
        const { AuditService } = await import('./auditService')
        await AuditService.logWorkerJoined(companyId, workerUid, code)
      } catch (auditError) {
        console.warn('Failed to log audit action:', auditError)
      }

      return { success: true, companyId }
    } catch (error: any) {
      console.error('Error using worker code:', error)
      return { success: false, error: error.message }
    }
  }

  static async revokeCode(
    companyId: string, 
    code: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const companyRef = doc(db, 'companies', companyId)
      const companyDoc = await getDoc(companyRef)
      
      if (!companyDoc.exists()) {
        return { success: false, error: 'Company not found' }
      }

      const companyData = companyDoc.data()
      const codes = companyData.codes || []
      
      const updatedCodes = codes.map((c: WorkerCode) => 
        c.code === code ? { ...c, status: 'revoked' } : c
      )

      await updateDoc(companyRef, {
        codes: updatedCodes,
        updatedAt: serverTimestamp()
      })

      // Log the action
      try {
        const { AuditService } = await import('./auditService')
        await AuditService.logCodeRevoked(companyId, 'system', code)
      } catch (auditError) {
        console.warn('Failed to log audit action:', auditError)
      }

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  static async getCodes(companyId: string): Promise<WorkerCode[]> {
    try {
      const companyDoc = await getDoc(doc(db, 'companies', companyId))
      if (!companyDoc.exists()) return []
      
      const companyData = companyDoc.data()
      return companyData.codes || []
    } catch (error) {
      console.error('Error fetching codes:', error)
      return []
    }
  }

  private static generateCode(companyId: string): string {
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `${companyId}-${timestamp}-${random}`
  }
}