import { collection, query, orderBy, getDocs, limit } from 'firebase/firestore';
import { db } from '../config';

export const getAuditLogs = async (limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'auditLogs'),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const logs = [];
    
    querySnapshot.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, logs };
  } catch (error) {
    return { success: false, error: error.message };
  }
};