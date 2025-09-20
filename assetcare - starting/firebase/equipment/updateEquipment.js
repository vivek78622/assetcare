import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const updateEquipment = async (equipmentId, updateData) => {
  try {
    await updateDoc(doc(db, 'equipment', equipmentId), {
      ...updateData,
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};