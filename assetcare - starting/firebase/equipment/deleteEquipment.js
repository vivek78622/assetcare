import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../config';

export const deleteEquipment = async (equipmentId) => {
  try {
    await deleteDoc(doc(db, 'equipment', equipmentId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};