import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  updateDoc,
  doc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface EquipmentReport {
  id?: string
  companyId: string
  equipmentId: string
  equipmentName: string
  reportedBy: string
  reportedByName: string
  issueType: 'mechanical' | 'electrical' | 'performance' | 'safety' | 'maintenance' | 'other'
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  immediateAction?: string
  status: 'open' | 'in-progress' | 'resolved' | 'closed'
  reportedAt: Timestamp
  updatedAt?: Timestamp
  resolvedBy?: string
  resolvedAt?: Timestamp
  managerNotes?: string
}

export class EquipmentReportService {
  static async createReport(reportData: Omit<EquipmentReport, 'id' | 'reportedAt' | 'updatedAt'>) {
    try {
      const docRef = await addDoc(collection(db, 'equipmentReports'), {
        ...reportData,
        reportedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
      return { success: true, reportId: docRef.id }
    } catch (error) {
      console.error('Error creating equipment report:', error)
      return { success: false, error: 'Failed to create report' }
    }
  }

  static async getOpenReports(companyId: string) {
    try {
      // Simple query without composite index
      const q = query(
        collection(db, 'equipmentReports'),
        where('companyId', '==', companyId),
        limit(50)
      )
      
      const snapshot = await getDocs(q)
      const reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as EquipmentReport[]
      
      // Filter open reports client-side to avoid index requirements
      return reports.filter(report => 
        report.status === 'open' || report.status === 'in-progress'
      ).sort((a, b) => {
        const timeA = a.reportedAt?.toMillis?.() || 0
        const timeB = b.reportedAt?.toMillis?.() || 0
        return timeB - timeA
      })
    } catch (error) {
      console.error('Error fetching open reports:', error)
      return []
    }
  }

  static subscribeToOpenReports(
    companyId: string,
    callback: (reports: EquipmentReport[]) => void
  ) {
    // For now, use polling instead of real-time subscription to avoid index issues
    const fetchReports = async () => {
      const reports = await this.getOpenReports(companyId)
      callback(reports)
    }

    fetchReports()
    const interval = setInterval(fetchReports, 30000) // Poll every 30 seconds

    return () => clearInterval(interval)
  }

  static async updateReportStatus(
    reportId: string,
    status: EquipmentReport['status'],
    resolvedBy: string,
    managerNotes?: string
  ) {
    try {
      const updateData: any = {
        status,
        updatedAt: serverTimestamp()
      }

      if (status === 'resolved' || status === 'closed') {
        updateData.resolvedBy = resolvedBy
        updateData.resolvedAt = serverTimestamp()
      }

      if (managerNotes) {
        updateData.managerNotes = managerNotes
      }

      await updateDoc(doc(db, 'equipmentReports', reportId), updateData)
      return { success: true }
    } catch (error) {
      console.error('Error updating report status:', error)
      return { success: false, error: 'Failed to update report' }
    }
  }
}