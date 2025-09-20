import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config';

export const getRescheduleRequestsByManager = async (managerId) => {
  try {
    const q = query(
      collection(db, 'rescheduleRequests'),
      where('status', '==', 'Pending'),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const requests = [];
    
    querySnapshot.forEach((doc) => {
      requests.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, requests };
  } catch (error) {
    return { success: false, error: error.message };
  }
};