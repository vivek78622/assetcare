import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config';

export const getWorkersByCompany = async (companyId) => {
  try {
    const q = query(
      collection(db, 'users'), 
      where('companyId', '==', companyId),
      where('role', '==', 'worker')
    );
    const querySnapshot = await getDocs(q);
    
    const workers = [];
    querySnapshot.forEach((doc) => {
      workers.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, workers };
  } catch (error) {
    return { success: false, error: error.message };
  }
};