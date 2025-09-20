import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  Timestamp,
  getDoc,
  getDocs,
  writeBatch
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { NotificationService } from './notificationService'
import { HistoryService } from './historyService'
// import { RecurringScheduleService } from './recurringScheduleService'
import { ChecklistItem, WorkerSubmission, ManagerApproval } from '@/types/taskValidation'

export interface PMTask {
  id?: string
  companyId: string
  taskName: string
  equipment: string
  equipmentId?: string
  equipmentName?: string
  category?: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'submitted' | 'approved' | 'rejected'
  progress: number
  assignedTo: string
  assignedToName?: string
  assignedBy: string
  assignedByName?: string
  dueDate: Timestamp
  remarks?: string
  description?: string
  templateId?: string
  serialNumber?: string
  frequency?: string
  completedAt?: Timestamp
  
  // Enhanced validation fields
  checklist?: ChecklistItem[]
  checklistSteps?: ChecklistItem[]
  tools?: string
  safetyInstructions?: string
  attachments?: string[]
  requirePhoto?: boolean
  requireRemark?: boolean
  
  // Worker submission data
  workerSubmission?: WorkerSubmission
  
  // Manager approval data
  managerApproval?: ManagerApproval
  
  createdAt: Timestamp
  updatedAt: Timestamp
  completionDate?: Timestamp
}

export interface TaskFilters {
  assignedTo?: string
  status?: string
  priority?: string
  equipment?: string
}

export class TaskService {
  // Create new task (Manager only)
  static async createTask(managerUid: string, companyId: string, taskData: any) {
    try {
      const task = {
        taskName: taskData.title || taskData.taskName,
        equipment: taskData.equipment || taskData.equipmentId || '',
        equipmentId: taskData.equipmentId || '',
        equipmentName: taskData.equipmentName || taskData.equipment || '',
        category: taskData.category || 'General',
        priority: taskData.priority || 'medium',
        status: 'not-started',
        progress: 0,
        assignedTo: taskData.assignedTo,
        assignedToName: taskData.assignedToName || '',
        assignedBy: managerUid,
        assignedByName: taskData.assignedByName || '',
        dueDate: taskData.dueDate,
        remarks: taskData.description || taskData.remarks || '',
        
        // Enhanced validation fields from template or direct input
        checklist: taskData.checklist || taskData.checklistSteps || [],
        checklistSteps: taskData.checklistSteps || taskData.checklist || [],
        tools: taskData.tools || '',
        safetyInstructions: taskData.safetyInstructions || '',
        attachments: taskData.attachments || [],
        requirePhoto: taskData.requirePhoto || false,
        requireRemark: taskData.requireRemark || false,
        templateId: taskData.templateId || '',
        
        companyId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      }
      
      console.log('Creating task with template data:', {
        taskName: task.taskName,
        checklist: task.checklist,
        tools: task.tools,
        safetyInstructions: task.safetyInstructions,
        templateId: task.templateId,
        originalTaskData: {
          tools: taskData.tools,
          safetyInstructions: taskData.safetyInstructions,
          checklist: taskData.checklist,
          checklistSteps: taskData.checklistSteps
        }
      })

      const docRef = await addDoc(collection(db, 'tasks'), task)
      
      // Create notification for worker
      try {
        await NotificationService.createNotification({
          userId: taskData.assignedTo,
          companyId,
          type: 'task',
          title: 'New Task Assigned',
          description: `You have been assigned: ${task.taskName}`,
          priority: 'medium',
          actionUrl: '/worker/tasks',
          metadata: { taskId: docRef.id }
        })
      } catch (notifError) {
        console.warn('Failed to send notification:', notifError)
      }

      return { success: true, taskId: docRef.id }
    } catch (error: any) {
      console.error('Task creation error:', error)
      return { success: false, error: error.message }
    }
  }

  // Create recurring schedule
  static async createRecurringSchedule(managerUid: string, config: any) {
    try {
      // Inline recurring schedule logic with 30-day limit for daily tasks
      const schedules = []
      const startDate = new Date(config.startDate)
      const frequency = config.frequency
      
      let occurrences = config.occurrences || 12
      if (frequency === 'daily') occurrences = Math.min(occurrences, 30)
      else occurrences = Math.min(occurrences, 1) // Limit non-daily to 1 task
      
      for (let i = 0; i < occurrences; i++) {
        const dueDate = new Date(startDate)
        
        switch (frequency) {
          case 'daily':
            dueDate.setDate(startDate.getDate() + i)
            break
          case 'weekly':
            dueDate.setDate(startDate.getDate() + (i * 7))
            break
          case 'monthly':
            dueDate.setMonth(startDate.getMonth() + i)
            break
        }
        
        const task = {
          ...config,
          dueDate: Timestamp.fromDate(dueDate),
          status: 'not-started',
          progress: 0,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        }
        
        const docRef = await addDoc(collection(db, 'tasks'), task)
        schedules.push(docRef.id)
      }
      
      return { success: true, count: schedules.length, taskIds: schedules }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Get all company tasks (Manager)
  static subscribeToTasks(companyId: string, callback: (tasks: PMTask[]) => void, filters?: TaskFilters) {
    if (!companyId || companyId === 'undefined') {
      callback([])
      return () => {}
    }

    let q = query(
      collection(db, 'tasks'),
      where('companyId', '==', companyId)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let tasks = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          title: data.taskName || data.title,
          companyId: data.companyId || '',
          taskName: data.taskName || '',
          equipment: data.equipment || '',
          priority: data.priority || 'medium',
          status: data.status || 'not-started',
          progress: data.progress || 0,
          assignedTo: data.assignedTo || '',
          assignedBy: data.assignedBy || '',
          dueDate: data.dueDate,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          ...data
        } as PMTask
      })

      // Check for overdue tasks and update status
      const now = new Date()
      tasks = tasks.map(task => {
        if (task.status !== 'completed' && task.dueDate) {
          const dueDate = task.dueDate instanceof Timestamp ? task.dueDate.toDate() : new Date(task.dueDate)
          if (dueDate < now) {
            return { ...task, status: 'overdue' as const }
          }
        }
        return task
      })

      // Apply filters
      if (filters?.equipment && filters.equipment !== 'all') {
        tasks = tasks.filter(task => task.equipmentId === filters.equipment)
      }
      if (filters?.status && filters.status !== 'all') {
        tasks = tasks.filter(task => task.status === filters.status)
      }
      if (filters?.priority && filters.priority !== 'all') {
        tasks = tasks.filter(task => task.priority === filters.priority)
      }
      if (filters?.assignedTo && filters.assignedTo !== 'all') {
        tasks = tasks.filter(task => task.assignedTo === filters.assignedTo)
      }

      // Sort by creation date (newest first)
      tasks.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())

      callback(tasks)
    }, (error) => {
      console.error('Error fetching tasks:', error)
      callback([])
    })
    
    return unsubscribe
  }

  // Get worker's tasks only
  static subscribeToWorkerTasks(workerUid: string, callback: (tasks: PMTask[]) => void, filters?: TaskFilters) {
    if (!workerUid) {
      callback([])
      return () => {}
    }

    let q = query(
      collection(db, 'tasks'),
      where('assignedTo', '==', workerUid)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let tasks = snapshot.docs.map(doc => {
        const data = doc.data()
        const task = {
          id: doc.id,
          title: data.taskName || data.title,
          companyId: data.companyId || '',
          taskName: data.taskName || '',
          equipment: data.equipment || '',
          priority: data.priority || 'medium',
          status: data.status || 'not-started',
          progress: data.progress || 0,
          assignedTo: data.assignedTo || '',
          assignedBy: data.assignedBy || '',
          dueDate: data.dueDate,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          ...data
        } as PMTask
        
        return task
      })

      // Check for overdue tasks and update status
      const now = new Date()
      tasks = tasks.map(task => {
        if (task.status !== 'completed' && task.dueDate) {
          const dueDate = task.dueDate.toDate()
          if (dueDate < now) {
            return { ...task, status: 'overdue' as const }
          }
        }
        return task
      })

      // Apply filters
      if (filters?.status && filters.status !== 'all') {
        tasks = tasks.filter(task => task.status === filters.status)
      }

      // Sort by creation date (newest first)
      tasks.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())

      callback(tasks)
    }, (error) => {
      console.error('Error fetching worker tasks:', error)
      callback([])
    })
    
    return unsubscribe
  }

  // Update task (Role-based permissions)
  static async updateTask(taskId: string, updates: Partial<PMTask>, userUid: string) {
    try {
      // Get user role
      const userDoc = await getDoc(doc(db, 'users', userUid))
      const userRole = userDoc.data()?.role

      // Get current task
      const taskDoc = await getDoc(doc(db, 'tasks', taskId))
      const task = taskDoc.data() as PMTask

      if (userRole === 'worker' && task.assignedTo !== userUid) {
        return { success: false, error: 'Not authorized to update this task' }
      }

      // Worker can only update specific fields
      if (userRole === 'worker') {
        const allowedFields = ['status', 'progress', 'remarks']
        const filteredUpdates = Object.keys(updates)
          .filter(key => allowedFields.includes(key))
          .reduce((obj, key) => {
            obj[key] = updates[key as keyof PMTask]
            return obj
          }, {} as any)
        
        updates = filteredUpdates
      }

      await updateDoc(doc(db, 'tasks', taskId), {
        ...updates,
        updatedAt: Timestamp.now()
      })

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Reassign task (Manager only)
  static async reassignTask(taskId: string, newWorkerUid: string, managerUid: string) {
    try {
      // Get task details for notification
      const taskDoc = await getDoc(doc(db, 'tasks', taskId))
      const task = taskDoc.data() as PMTask

      await updateDoc(doc(db, 'tasks', taskId), {
        assignedTo: newWorkerUid,
        progress: 0,
        status: 'not-started',
        updatedAt: Timestamp.now()
      })

      // Notify new worker
      await NotificationService.createNotification({
        userId: newWorkerUid,
        companyId: task.companyId,
        type: 'task',
        title: 'Task Reassigned',
        description: `You have been assigned: ${task.taskName}`,
        priority: 'medium',
        actionUrl: '/worker/tasks',
        metadata: { taskId }
      })

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Mark task complete (Worker)
  static async markTaskComplete(taskId: string, workerUid: string, remarks?: string) {
    try {
      // Get task details first
      const taskDoc = await getDoc(doc(db, 'tasks', taskId))
      const task = taskDoc.data() as PMTask

      const updates: any = {
        status: 'completed',
        progress: 100,
        completionDate: Timestamp.now(),
        updatedAt: Timestamp.now()
      }

      if (remarks) {
        updates.remarks = remarks
      }

      await updateDoc(doc(db, 'tasks', taskId), updates)

      // Log completion to history
      const workerDoc = await getDoc(doc(db, 'users', workerUid))
      const workerName = `${workerDoc.data()?.firstName || ''} ${workerDoc.data()?.lastName || ''}`.trim() || workerDoc.data()?.name || 'Worker'
      
      await HistoryService.logTaskCompletion(
        workerUid,
        workerName,
        taskId,
        task.taskName || 'Task',
        task.equipmentId || '',
        task.equipmentName || 'Equipment',
        task.companyId,
        remarks
      )

      // If task is completed, notify manager
      if (updates.status === 'completed' && task.assignedBy) {
        await NotificationService.createNotification({
          userId: task.assignedBy,
          companyId: task.companyId,
          type: 'task',
          title: 'Task Completed',
          description: `${workerName} completed: ${task.taskName}`,
          priority: 'medium',
          actionUrl: '/manager/worker-tasks',
          metadata: { taskId, workerId: workerUid, workerName }
        })
      }

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Delete task (Manager only)
  static async deleteTask(taskId: string, managerUid: string) {
    try {
      const { deleteDoc } = await import('firebase/firestore')
      await deleteDoc(doc(db, 'tasks', taskId))
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Get task statistics for dashboard
  static getTaskStats(tasks: PMTask[]) {
    const now = new Date()
    return {
      total: tasks.length,
      notStarted: tasks.filter(t => t.status === 'not-started').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      overdue: tasks.filter(t => {
        if (t.status === 'overdue') return true
        if (t.status !== 'completed' && t.dueDate) {
          const dueDate = t.dueDate.toDate()
          return dueDate < now
        }
        return false
      }).length,
      activeWorkers: new Set(tasks.filter(t => t.status !== 'completed').map(t => t.assignedTo)).size,
      completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0
    }
  }

  // Submit task with validation data (Worker)
  static async submitTask(taskId: string, submissionData: {
    checklist: ChecklistItem[]
    photos: File[]
    remark: string
    attachments: File[]
    safetyAcknowledged?: boolean
  }, workerUid?: string) {
    try {
      // Upload files to Firebase Storage
      const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage')
      const { storage } = await import('@/lib/firebase')
      
      const photoUrls = await Promise.all(
        submissionData.photos.map(async (file) => {
          const storageRef = ref(storage, `task-photos/${taskId}/${Date.now()}-${file.name}`)
          await uploadBytes(storageRef, file)
          return await getDownloadURL(storageRef)
        })
      )
      
      const attachmentUrls = await Promise.all(
        submissionData.attachments.map(async (file) => {
          const storageRef = ref(storage, `task-attachments/${taskId}/${Date.now()}-${file.name}`)
          await uploadBytes(storageRef, file)
          return await getDownloadURL(storageRef)
        })
      )
      
      const workerSubmission: WorkerSubmission = {
        checklistCompleted: submissionData.checklist,
        photos: photoUrls,
        remark: submissionData.remark,
        attachments: attachmentUrls,
        submittedAt: Timestamp.now()
      }

      await updateDoc(doc(db, 'tasks', taskId), {
        status: 'submitted',
        progress: 100,
        workerSubmission,
        managerApproval: { status: 'pending' },
        safetyAcknowledged: submissionData.safetyAcknowledged || false,
        updatedAt: Timestamp.now()
      })

      // Notify manager of task submission
      const taskDoc = await getDoc(doc(db, 'tasks', taskId))
      const task = taskDoc.data() as PMTask
      
      if (task.assignedBy) {
        const workerDoc = await getDoc(doc(db, 'users', workerUid || ''))
        const workerName = `${workerDoc.data()?.firstName || ''} ${workerDoc.data()?.lastName || ''}`.trim() || workerDoc.data()?.name || 'Worker'
        
        await NotificationService.createNotification({
          userId: task.assignedBy,
          companyId: task.companyId,
          type: 'task',
          title: 'Task Submitted for Review',
          description: `${workerName} submitted "${task.taskName}" for your approval`,
          priority: 'medium',
          actionUrl: '/manager/worker-tasks',
          metadata: { taskId, workerId: workerUid, workerName, status: 'submitted' }
        })
      }

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }



  // Bulk update overdue tasks (can be called periodically)
  static async updateOverdueTasks(companyId: string) {
    try {
      const q = query(
        collection(db, 'tasks'),
        where('companyId', '==', companyId),
        where('status', 'in', ['not-started', 'in-progress'])
      )
      
      const snapshot = await getDocs(q)
      const now = new Date()
      const batch = writeBatch(db)
      
      snapshot.docs.forEach(doc => {
        const task = doc.data() as PMTask
        if (task.dueDate) {
          const dueDate = task.dueDate.toDate()
          if (dueDate < now) {
            batch.update(doc.ref, { 
              status: 'overdue',
              updatedAt: Timestamp.now()
            })
          }
        }
      })
      
      await batch.commit()
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Approve/Reject task (Manager)
  static async reviewTask(taskId: string, decision: 'approved' | 'rejected', comment?: string, managerUid?: string) {
    try {
      const managerApproval = {
        status: decision,
        comment: comment || '',
        reviewedAt: Timestamp.now(),
        reviewedBy: managerUid || ''
      }

      const updates: any = {
        managerApproval,
        updatedAt: Timestamp.now()
      }

      // Set final task status
      if (decision === 'approved') {
        updates.status = 'completed'
        updates.completionDate = Timestamp.now()
      } else {
        updates.status = 'rejected'
      }

      await updateDoc(doc(db, 'tasks', taskId), updates)

      // Get task and worker info for notification
      const taskDoc = await getDoc(doc(db, 'tasks', taskId))
      const task = taskDoc.data() as PMTask

      // Notify worker of decision
      if (task.assignedTo) {
        if (decision === 'approved') {
          await NotificationService.createNotification({
            userId: task.assignedTo,
            companyId: task.companyId,
            type: 'task',
            title: 'Task Approved',
            description: `Your task "${task.taskName}" has been approved`,
            priority: 'medium',
            actionUrl: '/worker/tasks',
            metadata: { taskId }
          })
        } else {
          await NotificationService.createNotification({
            userId: task.assignedTo,
            companyId: task.companyId,
            type: 'task',
            title: 'Task Rejected',
            description: `Your task "${task.taskName}" was rejected: ${comment || 'No reason provided'}`,
            priority: 'high',
            actionUrl: '/worker/tasks',
            metadata: { taskId }
          })
        }
      }

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }
}