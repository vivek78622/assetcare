import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User
} from 'firebase/auth'
import { 
  doc, 
  setDoc, 
  getDoc,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore'
import { auth, db } from './firebase'
import { CompanyService } from './companyService'
import { ManagerRequestService } from './managerRequestService'
import { sanitizeForLog, validateRole } from './security'

export interface UserProfile {
  uid: string
  email: string
  role: 'admin' | 'manager' | 'worker'
  companyId?: string
  firstName?: string
  lastName?: string
  createdAt: Date
  updatedAt: Date
}

export class AuthService {
  
  // Helper method to map user profile
  private static mapUserProfile(user: User, userData: any): UserProfile {
    if (!user.email) {
      throw new Error('User email is required')
    }
    
    return {
      uid: user.uid,
      email: user.email,
      role: userData.role,
      companyId: userData.companyId,
      firstName: userData.firstName,
      lastName: userData.lastName,
      createdAt: userData.createdAt?.toDate() || new Date(),
      updatedAt: userData.updatedAt?.toDate() || new Date()
    }
  }
  
  // Login with email and password
  static async login(email: string, password: string): Promise<UserProfile> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      if (!user.email) {
        throw new Error('User email is required')
      }
      
      // Fetch user profile from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      
      if (!userDoc.exists()) {
        throw new Error('User profile not found')
      }
      
      const userData = userDoc.data()
      if (!validateRole(userData.role)) {
        throw new Error('Invalid user role')
      }
      return this.mapUserProfile(user, userData)
      
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Login failed'
      throw new Error(message)
    }
  }
  
  // Register new user
  static async register(
    email: string, 
    password: string, 
    role: 'admin' | 'manager' | 'worker',
    companyCode?: string,
    firstName?: string,
    lastName?: string
  ): Promise<UserProfile> {
    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user
      
      if (!user.email) {
        throw new Error('User email is required')
      }
      
      let companyId: string | undefined
      
      // If worker with worker code, validate and get company ID
      if (role === 'worker' && companyCode) {
        try {
          // Import worker service
          const { joinCompanyWithCode } = await import('./services/workerService.js')
          
          const result = await joinCompanyWithCode(
            user.uid,
            { firstName, lastName, email: user.email },
            companyCode
          )
          
          if (!result.success) {
            throw new Error(result.error || 'Invalid worker code')
          }
          
          // For workers, the user profile is created in joinCompanyWithCode
          // Return the profile data
          return {
            uid: user.uid,
            email: user.email,
            role,
            companyId: result.companyId,
            firstName,
            lastName,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        } catch (error: any) {
          throw new Error(error.message || 'Failed to validate worker code')
        }
      }
      
      // If manager, create company (admins don't need companies)
      if (role === 'manager') {
        const company = await CompanyService.createCompany(
          `${firstName} ${lastName}'s Company`,
          user.uid
        )
        companyId = company.companyId
      }
      
      // Create user profile in Firestore (for non-workers)
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        role,
        firstName,
        lastName,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      // Only add companyId if it exists
      if (companyId) {
        userProfile.companyId = companyId
      }
      
      await setDoc(doc(db, 'users', user.uid), userProfile)
      
      return userProfile
      
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed')
    }
  }
  
  // Logout
  static async logout(): Promise<void> {
    try {
      await signOut(auth)
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed')
    }
  }
  
  // Reset password
  static async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (error: any) {
      throw new Error(error.message || 'Password reset failed')
    }
  }
  
  // Get current user profile
  static async getCurrentUserProfile(user: User): Promise<UserProfile | null> {
    try {
      if (!user || !user.uid || !user.email) {
        return null
      }
      
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      
      if (!userDoc.exists()) {
        return null
      }
      
      const userData = userDoc.data()
      const userProfile = this.mapUserProfile(user, userData)
      
      // If user is a manager but doesn't have a companyId, create a company
      if (userProfile.role === 'manager' && !userProfile.companyId) {
        try {
          const company = await CompanyService.createCompany(
            `${userProfile.firstName || ''} ${userProfile.lastName || ''}'s Company`.trim() || 'My Company',
            user.uid
          )
          
          // Update user profile with companyId
          await setDoc(doc(db, 'users', user.uid), {
            ...userData,
            companyId: company.companyId,
            updatedAt: new Date()
          }, { merge: true })
          
          userProfile.companyId = company.companyId
        } catch (error) {
          console.warn('Error creating company for manager - user may need manual setup')
        }
      }
      
      return userProfile
      
    } catch (error) {
      console.error('Error fetching user profile:', error)
      return null
    }
  }
  
  // Validate worker code
  static async validateWorkerCode(workerCode: string): Promise<boolean> {
    try {
      console.log('Validating worker code:', sanitizeForLog(workerCode))
      
      if (!workerCode || !workerCode.trim()) {
        console.log('Worker code is empty or invalid')
        return false
      }
      
      // Extract company ID from code format: C{timestamp}-{timestamp}-{random}
      const companyId = workerCode.trim().split('-')[0]
      console.log('Extracted company ID for validation:', sanitizeForLog(companyId))
      
      const companyDoc = await getDoc(doc(db, 'companies', companyId))
      if (!companyDoc.exists()) {
        console.log('Company not found during validation:', sanitizeForLog(companyId))
        return false
      }

      const companyData = companyDoc.data()
      const codes = companyData.codes || []
      console.log('Available codes for validation:', codes.length)
      
      interface WorkerCodeData {
        code: string;
        status: string;
        expiryDate?: { toDate(): Date };
      }
      
      const workerCodeData = codes.find((c: WorkerCodeData) => c.code === workerCode.trim())
      if (!workerCodeData) {
        console.log('Worker code not found in company codes during validation')
        return false
      }

      console.log('Found worker code data: [REDACTED]')

      // Check if code is unused and not expired
      if (workerCodeData.status !== 'unused') {
        console.log('Worker code is not unused, status:', sanitizeForLog(workerCodeData.status))
        return false
      }

      if (workerCodeData.expiryDate && new Date() > workerCodeData.expiryDate.toDate()) {
        console.log('Worker code has expired')
        return false
      }
      
      console.log('Worker code validation successful')
      return true
    } catch (error) {
      console.error('Error validating worker code:', error)
      return false
    }
  }
}