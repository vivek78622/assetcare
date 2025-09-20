import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config';

export const getSchedulesByWorker = async (workerId) => {
  try {
    if (!workerId) {
      return { success: false, error: 'Worker ID is required' };
    }
    
    const q = query(
      collection(db, 'pmSchedules'), 
      where('workerId', '==', workerId),
      orderBy('scheduledDate', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const schedules = [];
    querySnapshot.forEach((doc) => {
      schedules.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, schedules };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getSchedulesByManager = async (managerId) => {
  try {
    if (!managerId) {
      return { success: false, error: 'Manager ID is required' };
    }
    
    const q = query(
      collection(db, 'pmSchedules'), 
      where('managerId', '==', managerId),
      orderBy('scheduledDate', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    const schedules = [];
    querySnapshot.forEach((doc) => {
      schedules.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, schedules };
  } catch (error) {
    return { success: false, error: error.message };
  }
};