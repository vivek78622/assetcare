import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const updateScheduleStatus = async (scheduleId, status, remarks = '') => {
  try {
    const updateData = {
      reportStatus: status,
      remarks,
      updatedAt: serverTimestamp()
    };
    
    if (status === 'Completed') {
      updateData.completionDate = serverTimestamp();
    }
    
    await updateDoc(doc(db, 'pmSchedules', scheduleId), updateData);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};