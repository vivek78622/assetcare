import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const addAuditLog = async (logData) => {
  try {
    const { userId, action, target, details } = logData;
    
    const docRef = await addDoc(collection(db, 'auditLogs'), {
      userId,
      action,
      target,
      details,
      timestamp: serverTimestamp()
    });
    
    return { success: true, logId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};