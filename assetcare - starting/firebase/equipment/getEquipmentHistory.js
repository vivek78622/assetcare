import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config';

export const getEquipmentHistory = async (equipmentId) => {
  try {
    const q = query(
      collection(db, 'pmSchedules'),
      where('equipmentId', '==', equipmentId),
      orderBy('completionDate', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const history = [];
    
    querySnapshot.forEach((doc) => {
      history.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, history };
  } catch (error) {
    return { success: false, error: error.message };
  }
};