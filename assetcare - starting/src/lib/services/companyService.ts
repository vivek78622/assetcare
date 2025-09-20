import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  addDoc,
  updateDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface Company {
  id: string;
  name: string;
  joinCode: string;
  joinCodeExpiry?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  isActive: boolean;
  settings?: {
    allowWorkerSelfRegistration: boolean;
    maxWorkers?: number;
  };
}

export class CompanyService {
  // Create a new company
  static async createCompany(companyData: {
    name: string;
    adminEmail: string;
    adminName: string;
  }): Promise<{ company: Company; joinCode: string }> {
    try {
      const joinCode = this.generateJoinCode();
      const companyRef = doc(collection(db, 'companies'));
      
      const company: Omit<Company, 'id'> = {
        name: companyData.name,
        joinCode,
        joinCodeExpiry: Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)), // 30 days
        createdAt: serverTimestamp() as Timestamp,
        updatedAt: serverTimestamp() as Timestamp,
        isActive: true,
        settings: {
          allowWorkerSelfRegistration: true,
          maxWorkers: 100
        }
      };
      
      await setDoc(companyRef, company);
      
      return {
        company: { id: companyRef.id, ...company },
        joinCode
      };
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create company');
    }
  }

  // Get company by ID
  static async getCompany(companyId: string): Promise<Company | null> {
    try {
      const companyDoc = await getDoc(doc(db, 'companies', companyId));
      if (companyDoc.exists()) {
        return { id: companyId, ...companyDoc.data() } as Company;
      }
      return null;
    } catch (error) {
      console.error('Error fetching company:', error);
      return null;
    }
  }

  // Verify join code
  static async verifyJoinCode(companyId: string, joinCode: string): Promise<boolean> {
    try {
      const company = await this.getCompany(companyId);
      if (!company) return false;
      
      // Check if join code matches
      if (company.joinCode !== joinCode) return false;
      
      // Check if join code is expired
      if (company.joinCodeExpiry && new Date() > company.joinCodeExpiry.toDate()) {
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error verifying join code:', error);
      return false;
    }
  }

  // Generate new join code
  static async regenerateJoinCode(companyId: string): Promise<string> {
    try {
      const newJoinCode = this.generateJoinCode();
      const newExpiry = Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)); // 30 days
      
      await updateDoc(doc(db, 'companies', companyId), {
        joinCode: newJoinCode,
        joinCodeExpiry: newExpiry,
        updatedAt: serverTimestamp()
      });
      
      return newJoinCode;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to regenerate join code');
    }
  }

  // Update company settings
  static async updateCompany(companyId: string, updates: Partial<Company>): Promise<void> {
    try {
      await updateDoc(doc(db, 'companies', companyId), {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update company');
    }
  }

  // Generate a random join code
  private static generateJoinCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // Demo company creation method removed - use real companies only
}