import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config';

// Create Schedule from Template
export const createSchedule = async (scheduleData) => {
  try {
    const docRef = await addDoc(collection(db, 'pmSchedules'), {
      ...scheduleData,
      status: 'pending',
      progress: 0,
      completionDate: null,
      checklist: [],
      totalTime: 0,
      remarks: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, scheduleId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update Schedule Status
export const updateScheduleStatus = async (scheduleId, status, progress = null) => {
  try {
    const updates = {
      status,
      updatedAt: serverTimestamp()
    };
    
    if (progress !== null) updates.progress = progress;
    if (status === 'completed') updates.completionDate = serverTimestamp();
    
    const scheduleRef = doc(db, 'pmSchedules', scheduleId);
    await updateDoc(scheduleRef, updates);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Complete Checklist Step
export const completeChecklistStep = async (scheduleId, stepId, data) => {
  try {
    const scheduleRef = doc(db, 'pmSchedules', scheduleId);
    const scheduleSnap = await getDoc(scheduleRef);
    
    if (!scheduleSnap.exists()) {
      return { success: false, error: 'Schedule not found' };
    }
    
    const currentChecklist = scheduleSnap.data().checklist || [];
    const updatedChecklist = [...currentChecklist];
    
    const stepIndex = updatedChecklist.findIndex(step => step.stepId === stepId);
    if (stepIndex >= 0) {
      updatedChecklist[stepIndex] = { ...updatedChecklist[stepIndex], ...data, completed: true };
    } else {
      updatedChecklist.push({ stepId, ...data, completed: true });
    }
    
    // Calculate progress
    const totalSteps = scheduleSnap.data().totalSteps || updatedChecklist.length;
    const completedSteps = updatedChecklist.filter(step => step.completed).length;
    const progress = Math.round((completedSteps / totalSteps) * 100);
    
    await updateDoc(scheduleRef, {
      checklist: updatedChecklist,
      progress,
      status: progress === 100 ? 'completed' : 'in-progress',
      completionDate: progress === 100 ? serverTimestamp() : null,
      updatedAt: serverTimestamp()
    });
    
    return { success: true, progress };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get Worker Schedules
export const getWorkerSchedules = async (workerId, filters = {}) => {
  try {
    let q = query(
      collection(db, 'pmSchedules'), 
      where('assignedTo', '==', workerId),
      orderBy('scheduledDate', 'desc')
    );
    
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    
    const querySnapshot = await getDocs(q);
    const schedules = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      schedules.push({ 
        id: doc.id, 
        ...data,
        scheduledDate: data.scheduledDate?.toDate?.() || data.scheduledDate,
        completionDate: data.completionDate?.toDate?.() || data.completionDate,
        createdAt: data.createdAt?.toDate?.() || data.createdAt
      });
    });
    
    return { success: true, schedules };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get Manager Schedules
export const getManagerSchedules = async (companyId, filters = {}) => {
  try {
    let q = query(
      collection(db, 'pmSchedules'), 
      where('companyId', '==', companyId),
      orderBy('scheduledDate', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const schedules = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Apply filters
      if (filters.status && data.status !== filters.status) return;
      if (filters.priority && data.priority !== filters.priority) return;
      if (filters.workerId && data.assignedTo !== filters.workerId) return;
      
      schedules.push({ 
        id: doc.id, 
        ...data,
        scheduledDate: data.scheduledDate?.toDate?.() || data.scheduledDate,
        completionDate: data.completionDate?.toDate?.() || data.completionDate,
        createdAt: data.createdAt?.toDate?.() || data.createdAt
      });
    });
    
    return { success: true, schedules };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get Schedule Analytics
export const getScheduleAnalytics = async (companyId) => {
  try {
    const { success, schedules } = await getManagerSchedules(companyId);
    
    if (!success) return { success: false, error: 'Failed to fetch schedules' };
    
    const totalSchedules = schedules.length;
    const pendingSchedules = schedules.filter(s => s.status === 'pending').length;
    const completedSchedules = schedules.filter(s => s.status === 'completed').length;
    const overdueSchedules = schedules.filter(s => 
      s.status !== 'completed' && new Date(s.scheduledDate) < new Date()
    ).length;
    
    return {
      success: true,
      analytics: {
        totalSchedules,
        pendingSchedules,
        completedSchedules,
        overdueSchedules,
        completionRate: totalSchedules > 0 ? Math.round((completedSchedules / totalSchedules) * 100) : 0
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};