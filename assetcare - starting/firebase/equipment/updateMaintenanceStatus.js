import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const updateMaintenanceStatus = async (equipmentId, status, nextPMDue = null) => {
  try {
    const updateData = {
      status,
      lastMaintenance: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    if (nextPMDue) {
      updateData.nextPMDue = nextPMDue;
    }
    
    await updateDoc(doc(db, 'equipment', equipmentId), updateData);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};