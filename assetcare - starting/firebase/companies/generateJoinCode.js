import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const generateJoinCode = async (companyId) => {
  try {
    const joinCode = `${companyId}-WRK-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    
    await updateDoc(doc(db, 'companies', companyId), {
      joinCode,
      joinCodeExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      updatedAt: serverTimestamp()
    });
    
    return { success: true, joinCode };
  } catch (error) {
    return { success: false, error: error.message };
  }
};