import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config';

export const getEquipmentByWorker = async (workerId) => {
  try {
    const q = query(
      collection(db, 'equipment'), 
      where('assignedWorkerId', '==', workerId)
    );
    const querySnapshot = await getDocs(q);
    
    const equipment = [];
    querySnapshot.forEach((doc) => {
      equipment.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, equipment };
  } catch (error) {
    return { success: false, error: error.message };
  }
};