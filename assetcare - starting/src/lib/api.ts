import { collection, getDocs, query, where, orderBy, updateDoc, doc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { sanitizeForLog } from '@/lib/security'

export const equipmentAPI = {
  async createEquipment(equipmentData: any) {
    try {
      const { addDoc } = await import('firebase/firestore')
      const docRef = await addDoc(collection(db, 'equipment'), {
        ...equipmentData,
        status: 'Active',
        createdAt: new Date(),
        updatedAt: new Date()
      })
      
      // Update vendor equipment count if vendor is linked
      if (equipmentData.vendorId) {
        await vendorsAPI.updateVendorEquipmentCount(equipmentData.vendorId)
      }
      
      return { success: true, equipmentId: docRef.id }
    } catch (error) {
      console.error('Error creating equipment:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Failed to create equipment' }
    }
  },

  async getEquipment(companyId: string) {
    if (!companyId || typeof companyId !== 'string' || companyId.trim() === '' || companyId === 'undefined' || companyId === 'null') {
      console.warn('Invalid companyId provided to getEquipment:', sanitizeForLog(companyId))
      return []
    }
    
    try {
      const q = query(collection(db, 'equipment'), where('companyId', '==', companyId))
      const snapshot = await getDocs(q)
      const equipment = snapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name, ...doc.data() }))
      
      // Fetch vendor names for equipment with vendorId
      const vendors = await vendorsAPI.getVendors(companyId)
      const vendorMap = new Map(vendors.map(v => [v.id, v.name]))
      
      return equipment.map((eq: any) => ({
        ...eq,
        vendorName: eq.vendorId ? vendorMap.get(eq.vendorId) || 'Unknown Vendor' : null
      }))
    } catch (error) {
      console.error('Error fetching equipment:', error)
      throw new Error(error instanceof Error ? error.message : 'Failed to fetch equipment')
    }
  },
  
  async getEquipmentStats(companyId: string) {
    if (!companyId || companyId === 'undefined') {
      return { available: 0, assigned: 0, maintenance: 0, outOfService: 0, total: 0 }
    }
    
    try {
      const equipment = await this.getEquipment(companyId)
      const stats = {
        available: 0,
        assigned: 0,
        maintenance: 0,
        outOfService: 0,
        total: equipment.length
      }
      
      equipment.forEach((eq: any) => {
        switch (eq.status?.toLowerCase()) {
          case 'active':
            if (eq.assignedWorkerId) stats.assigned++
            else stats.available++
            break
          case 'in maintenance':
          case 'maintenance':
            stats.maintenance++
            break
          case 'out of service':
          case 'retired':
            stats.outOfService++
            break
          default:
            stats.available++
        }
      })
      
      return stats
    } catch (error) {
      console.error('Error fetching equipment stats:', error)
      return { available: 0, assigned: 0, maintenance: 0, outOfService: 0, total: 0 }
    }
  },
  
  async assignWorker(equipmentId: string, workerId: string) {
    try {
      await updateDoc(doc(db, 'equipment', equipmentId), {
        assignedWorkerId: workerId,
        status: 'Active',
        updatedAt: new Date()
      })
      return { success: true }
    } catch (error) {
      console.error('Error assigning worker:', error)
      return { success: false, error: 'Failed to assign worker' }
    }
  },
  
  async updateEquipment(equipmentId: string, updates: any) {
    try {
      await updateDoc(doc(db, 'equipment', equipmentId), {
        ...updates,
        updatedAt: new Date()
      })
      return { success: true }
    } catch (error) {
      console.error('Error updating equipment:', error)
      return { success: false, error: 'Failed to update equipment' }
    }
  },

  async getEquipmentByVendor(vendorId: string) {
    try {
      const q = query(collection(db, 'equipment'), where('vendorId', '==', vendorId))
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error fetching equipment by vendor:', error)
      return []
    }
  },

  async deleteEquipment(equipmentId: string) {
    try {
      const { deleteDoc } = await import('firebase/firestore')
      await deleteDoc(doc(db, 'equipment', equipmentId))
      return { success: true }
    } catch (error) {
      console.error('Error deleting equipment:', error)
      return { success: false, error: 'Failed to delete equipment' }
    }
  }
}

export const workersAPI = {
  async getWorkers(companyId: string) {
    if (!companyId || companyId === 'undefined' || companyId === undefined) {
      console.warn('Invalid companyId provided to getWorkers:', sanitizeForLog(companyId))
      return []
    }
    
    try {
      const q = query(
        collection(db, 'users'), 
        where('companyId', '==', companyId), 
        where('role', '==', 'worker')
      )
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => {
        const data = doc.data()
        const fullName = `${data.firstName || ''} ${data.lastName || ''}`.trim()
        return {
          id: doc.id,
          uid: data.uid || doc.id,
          name: data.name || fullName || data.email?.split('@')[0] || 'Worker',
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          role: data.role || 'worker',
          companyId: data.companyId || '',
          isActive: data.isActive !== false,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          lastLogin: data.lastLogin,
          joinedAt: data.joinedAt || data.createdAt
        }
      })
    } catch (error) {
      console.error('Error fetching workers:', error)
      throw new Error(error instanceof Error ? error.message : 'Failed to fetch workers')
    }
  },

  async removeWorker(workerId: string) {
    try {
      const { deleteDoc } = await import('firebase/firestore')
      await deleteDoc(doc(db, 'users', workerId))
      return { success: true }
    } catch (error) {
      console.error('Error removing worker:', error)
      return { success: false, error: 'Failed to remove worker' }
    }
  }
}

export const notificationsAPI = {
  async getNotifications(userId: string) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId)
      )
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => {
          const aTime = a.timestamp?.toMillis?.() || a.createdAt?.toMillis?.() || 0
          const bTime = b.timestamp?.toMillis?.() || b.createdAt?.toMillis?.() || 0
          return bTime - aTime
        })
    } catch (error) {
      console.error('Error fetching notifications:', error)
      return []
    }
  },

  async markAsRead(notificationId: string) {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), { read: true })
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  },

  async createNotification(notificationData: any) {
    try {
      const { addDoc, serverTimestamp } = await import('firebase/firestore')
      const docRef = await addDoc(collection(db, 'notifications'), {
        ...notificationData,
        timestamp: serverTimestamp(),
        createdAt: serverTimestamp(),
        isRead: false
      })
      return { success: true, id: docRef.id }
    } catch (error) {
      console.error('Error creating notification:', error)
      return { success: false, error: 'Failed to create notification' }
    }
  }
}

export const reportsAPI = {
  async getReports(companyId: string) {
    const { ReportService } = await import('./reportService')
    return await ReportService.getCompanyReports(companyId)
  },

  async getDashboardStats(companyId: string) {
    const { ReportService } = await import('./reportService')
    return await ReportService.getDashboardStats(companyId)
  },

  async getTaskHistory(companyId: string, equipmentId?: string) {
    const { ReportService } = await import('./reportService')
    return await ReportService.getTaskHistory(companyId, equipmentId)
  },

  async exportReports(companyId: string, format: 'csv' | 'json') {
    const { ReportService } = await import('./reportService')
    return await ReportService.exportReports(companyId, format)
  }
}

export const vendorsAPI = {
  async getVendors(companyId: string) {
    if (!companyId || companyId === 'undefined') {
      return []
    }
    try {
      const q = query(collection(db, 'vendors'), where('companyId', '==', companyId))
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name, ...doc.data() }))
    } catch (error) {
      console.error('Error fetching vendors:', error)
      return []
    }
  },

  async getVendorAnalytics(companyId: string) {
    try {
      const vendors = await this.getVendors(companyId)
      const analytics = {
        totalVendors: vendors.length,
        activeVendors: vendors.filter((v: any) => v.status === 'active').length,
        inactiveVendors: vendors.filter((v: any) => v.status === 'inactive').length,
        mostUsedVendor: vendors.length > 0 ? vendors[0].name : 'None'
      }
      return { success: true, analytics }
    } catch (error) {
      console.error('Error getting vendor analytics:', error)
      return { success: false, error: 'Failed to get analytics' }
    }
  },

  async createVendor(companyId: string, vendorData: any) {
    try {
      const { addDoc } = await import('firebase/firestore')
      const docRef = await addDoc(collection(db, 'vendors'), {
        ...vendorData,
        companyId,
        linkedEquipment: 0,
        avgResponseTime: 0,
        tasksCompleted: 0,
        reliability: 100,
        contracts: [],
        createdAt: new Date(),
        updatedAt: new Date()
      })
      return { success: true, id: docRef.id }
    } catch (error) {
      console.error('Error creating vendor:', error)
      return { success: false, error: 'Failed to create vendor' }
    }
  },

  async updateVendor(vendorId: string, updates: any) {
    try {
      await updateDoc(doc(db, 'vendors', vendorId), {
        ...updates,
        updatedAt: new Date()
      })
      return { success: true }
    } catch (error) {
      console.error('Error updating vendor:', error)
      return { success: false, error: 'Failed to update vendor' }
    }
  },

  async deleteVendor(vendorId: string) {
    try {
      const { deleteDoc } = await import('firebase/firestore')
      await deleteDoc(doc(db, 'vendors', vendorId))
      return { success: true }
    } catch (error) {
      console.error('Error deleting vendor:', error)
      return { success: false, error: 'Failed to delete vendor' }
    }
  },

  async updateVendorEquipmentCount(vendorId: string) {
    try {
      const equipmentCount = await equipmentAPI.getEquipmentByVendor(vendorId)
      await updateDoc(doc(db, 'vendors', vendorId), {
        linkedEquipment: equipmentCount.length,
        updatedAt: new Date()
      })
      return { success: true }
    } catch (error) {
      console.error('Error updating vendor equipment count:', error)
      return { success: false }
    }
  }
}

export const tasksAPI = {
  async getTasks(companyId: string) {
    if (!companyId || companyId === 'undefined' || companyId === undefined) {
      console.warn('Invalid companyId provided to getTasks:', sanitizeForLog(companyId))
      return []
    }
    
    try {
      const q = query(collection(db, 'tasks'), where('companyId', '==', companyId))
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error fetching tasks:', error)
      return []
    }
  },
  
  async createTask(taskData: any) {
    try {
      const { addDoc, serverTimestamp } = await import('firebase/firestore')
      const docRef = await addDoc(collection(db, 'tasks'), {
        ...taskData,
        status: taskData.status || 'not-started',
        progress: taskData.progress || 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
      return { success: true, id: docRef.id }
    } catch (error) {
      console.error('Error creating task:', error)
      return { success: false, error: 'Failed to create task' }
    }
  },
  
  async updateTask(taskId: string, updates: any) {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        ...updates,
        updatedAt: new Date()
      })
      return { success: true }
    } catch (error) {
      console.error('Error updating task:', error)
      return { success: false, error: 'Failed to update task' }
    }
  }
}

export const templateAPI = {
  async getTemplates(companyId: string) {
    if (!companyId || companyId === 'undefined' || companyId === 'null') {
      console.warn('Invalid companyId provided to getTemplates:', sanitizeForLog(companyId))
      return []
    }
    
    try {
      console.log('Fetching templates for companyId:', sanitizeForLog(companyId))
      const q = query(collection(db, 'templates'), where('companyId', '==', companyId))
      const snapshot = await getDocs(q)
      const templates = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      console.log('Templates fetched:', templates.length)
      return templates
    } catch (error) {
      console.error('Error fetching templates:', error)
      return []
    }
  },

  async createTemplate(companyId: string, templateData: any) {
    try {
      const { addDoc, serverTimestamp } = await import('firebase/firestore')
      const docRef = await addDoc(collection(db, 'templates'), {
        ...templateData,
        companyId,
        linkedEquipment: 0,
        completionRate: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
      return { success: true, id: docRef.id }
    } catch (error) {
      console.error('Error creating template:', error)
      return { success: false, error: 'Failed to create template' }
    }
  },

  async updateTemplate(templateId: string, templateData: any) {
    try {
      const { serverTimestamp } = await import('firebase/firestore')
      await updateDoc(doc(db, 'templates', templateId), {
        ...templateData,
        updatedAt: serverTimestamp()
      })
      return { success: true }
    } catch (error) {
      console.error('Error updating template:', error)
      return { success: false, error: 'Failed to update template' }
    }
  },

  async deleteTemplate(templateId: string) {
    try {
      const { deleteDoc } = await import('firebase/firestore')
      await deleteDoc(doc(db, 'templates', templateId))
      return { success: true }
    } catch (error) {
      console.error('Error deleting template:', error)
      return { success: false, error: 'Failed to delete template' }
    }
  },

  async scheduleTemplate(templateId: string, scheduleData: any) {
    try {
      const { addDoc, serverTimestamp } = await import('firebase/firestore')
      const docRef = await addDoc(collection(db, 'schedules'), {
        templateId,
        ...scheduleData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
      return { success: true, id: docRef.id }
    } catch (error) {
      console.error('Error scheduling template:', error)
      return { success: false, error: 'Failed to schedule template' }
    }
  }
}