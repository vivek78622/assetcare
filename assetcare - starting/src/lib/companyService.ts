import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs 
} from 'firebase/firestore'
import { db } from './firebase'

export interface Company {
  companyId: string
  name: string
  managerId: string
  joinCode: string
  createdAt: Date
  updatedAt: Date
}

export class CompanyService {
  
  // Generate unique company code
  static generateCompanyCode(companyId: string): string {
    const randomString = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `${companyId}-${randomString}`
  }
  
  // Create new company (for managers)
  static async createCompany(
    name: string, 
    managerId: string
  ): Promise<Company> {
    try {
      const companyId = `C${Date.now()}`
      const joinCode = this.generateCompanyCode(companyId)
      
      const company: Company = {
        companyId,
        name,
        managerId,
        joinCode,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      // Initialize with empty codes array for worker codes
      await setDoc(doc(db, 'companies', companyId), {
        ...company,
        codes: [],
        workers: []
      })
      
      return company
      
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create company')
    }
  }
  
  // Get company by join code
  static async getCompanyByJoinCode(joinCode: string | undefined | null): Promise<Company | null> {
    try {
      // Comprehensive validation for joinCode
      if (!joinCode || 
          typeof joinCode !== 'string' || 
          joinCode === 'undefined' || 
          joinCode === 'null' || 
          joinCode.trim().length === 0) {
        return null
      }
      
      const trimmedCode = joinCode.trim()
      
      const companyQuery = query(
        collection(db, 'companies'), 
        where('joinCode', '==', trimmedCode)
      )
      const companySnapshot = await getDocs(companyQuery)
      
      if (companySnapshot.empty) {
        return null
      }
      
      const companyData = companySnapshot.docs[0].data()
      return {
        companyId: companyData.companyId,
        name: companyData.name,
        managerId: companyData.managerId,
        joinCode: companyData.joinCode,
        createdAt: companyData.createdAt?.toDate() || new Date(),
        updatedAt: companyData.updatedAt?.toDate() || new Date()
      }
      
    } catch (error) {
      console.error('Error fetching company:', error)
      return null
    }
  }
  
  // Validate company code
  static async validateCompanyCode(joinCode: string | undefined | null): Promise<boolean> {
    try {
      if (!joinCode) return false
      const company = await this.getCompanyByJoinCode(joinCode)
      return company !== null
    } catch (error) {
      console.error('Error validating company code:', error)
      return false
    }
  }
}