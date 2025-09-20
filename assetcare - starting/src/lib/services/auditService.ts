import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  serverTimestamp 
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

interface AuditLog {
  logId: string
  companyId: string
  actorId: string
  action: string
  metadata: any
  createdAt: any
}

export class AuditService {
  static async logAction(
    companyId: string,
    actorId: string,
    action: string,
    metadata: any = {}
  ): Promise<void> {
    try {
      if (!companyId || !actorId || !action) {
        console.warn('logAction called with undefined parameters:', { companyId, actorId, action })
        return
      }
      
      await addDoc(collection(db, 'auditLogs'), {
        companyId,
        actorId,
        action,
        metadata,
        createdAt: serverTimestamp()
      })
    } catch (error) {
      console.error('Failed to log audit action:', error)
    }
  }

  static async getActivityLogs(
    companyId: string, 
    limitCount: number = 10
  ): Promise<AuditLog[]> {
    try {
      if (!companyId) {
        console.warn('getActivityLogs called with undefined companyId')
        return []
      }
      
      // Simple query without orderBy to avoid index requirement
      const q = query(
        collection(db, 'auditLogs'),
        where('companyId', '==', companyId),
        limit(limitCount)
      )
      
      const snapshot = await getDocs(q)
      const logs = snapshot.docs.map(doc => ({
        logId: doc.id,
        ...doc.data()
      })) as AuditLog[]
      
      // Sort in memory instead
      return logs.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(0)
        const bTime = b.createdAt?.toDate?.() || new Date(0)
        return bTime.getTime() - aTime.getTime()
      })
    } catch (error) {
      console.error('Failed to fetch activity logs:', error)
      return []
    }
  }

  static async logWorkerCodeGenerated(companyId: string, managerId: string, code: string): Promise<void> {
    await this.logAction(companyId, managerId, 'generated_worker_code', { code })
  }

  static async logWorkerJoined(companyId: string, workerId: string, code: string): Promise<void> {
    await this.logAction(companyId, workerId, 'worker_joined', { code })
  }

  static async logCodeRevoked(companyId: string, managerId: string, code: string): Promise<void> {
    await this.logAction(companyId, managerId, 'revoked_worker_code', { code })
  }

  static async logWorkerRemoved(companyId: string, managerId: string, workerId: string, workerName: string): Promise<void> {
    await this.logAction(companyId, managerId, 'worker_removed', { workerId, workerName })
  }
}