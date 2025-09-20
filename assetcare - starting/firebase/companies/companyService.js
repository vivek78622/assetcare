import { doc, setDoc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore'
import { db } from '../config'
import { logAction } from '../audit/auditService'

export const createCompany = async (managerUid, companyName) => {
  try {
    const companyId = `C${Date.now()}`
    
    const companyDoc = {
      companyId,
      name: companyName,
      managerId: managerUid,
      workers: [],
      codes: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    await setDoc(doc(db, 'companies', companyId), companyDoc)
    await logAction(companyId, managerUid, 'company_created', { companyName })
    
    return { success: true, companyId }
  } catch (error) {
    throw new Error(error.message)
  }
}

export const generateWorkerCode = async (managerUid, companyId, expiryDate = null) => {
  try {
    const companyRef = doc(db, 'companies', companyId)
    const companyDoc = await getDoc(companyRef)
    
    if (!companyDoc.exists()) throw new Error('Company not found')
    if (companyDoc.data().managerId !== managerUid) throw new Error('Unauthorized')
    
    const code = `${companyId}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    
    const codeData = {
      code,
      type: 'worker',
      status: 'unused',
      createdAt: new Date(),
      usedBy: null,
      expiryDate: expiryDate ? new Date(expiryDate) : null
    }
    
    await updateDoc(companyRef, {
      codes: arrayUnion(codeData),
      updatedAt: new Date()
    })
    
    await logAction(companyId, managerUid, 'generated_worker_code', { code })
    
    return { success: true, code }
  } catch (error) {
    throw new Error(error.message)
  }
}

export const getCompanyWorkers = async (companyId) => {
  try {
    const { query, collection, where, getDocs } = await import('firebase/firestore')
    
    const q = query(collection(db, 'users'), where('companyId', '==', companyId), where('role', '==', 'worker'))
    const snapshot = await getDocs(q)
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    throw new Error(error.message)
  }
}