import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const assignRole = async (userId, role, managerId) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      role,
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};