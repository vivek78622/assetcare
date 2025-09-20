import { doc, updateDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const createRescheduleRequest = async (requestData) => {
  try {
    const { scheduleId, workerId, requestedDate, reason } = requestData;
    
    const docRef = await addDoc(collection(db, 'rescheduleRequests'), {
      scheduleId,
      workerId,
      requestedDate,
      reason,
      status: 'Pending',
      managerRemark: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    await updateDoc(doc(db, 'pmSchedules', scheduleId), {
      rescheduleStatus: 'Pending',
      rescheduleReason: reason,
      updatedAt: serverTimestamp()
    });
    
    return { success: true, requestId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const approveReschedule = async (requestId, scheduleId, managerRemark = '') => {
  try {
    await updateDoc(doc(db, 'rescheduleRequests', requestId), {
      status: 'Approved',
      managerRemark,
      updatedAt: serverTimestamp()
    });
    
    await updateDoc(doc(db, 'pmSchedules', scheduleId), {
      rescheduleStatus: 'Approved',
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};