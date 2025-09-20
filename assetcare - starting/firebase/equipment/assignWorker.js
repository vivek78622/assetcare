import { doc, updateDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db } from '../config';

export const assignWorkerToEquipment = async (equipmentId, workerId) => {
  try {
    // Validate equipment exists
    const equipmentDoc = await getDoc(doc(db, 'equipment', equipmentId));
    if (!equipmentDoc.exists()) {
      return { success: false, error: 'Equipment not found' };
    }
    
    // Validate worker exists and belongs to same company
    const workerDoc = await getDoc(doc(db, 'users', workerId));
    if (!workerDoc.exists()) {
      return { success: false, error: 'Worker not found' };
    }
    
    const equipment = equipmentDoc.data();
    const worker = workerDoc.data();
    
    if (equipment.companyId !== worker.companyId) {
      return { success: false, error: 'Worker and equipment must belong to same company' };
    }
    
    await updateDoc(doc(db, 'equipment', equipmentId), {
      assignedWorkerId: workerId,
      status: 'in-use',
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const unassignWorkerFromEquipment = async (equipmentId) => {
  try {
    await updateDoc(doc(db, 'equipment', equipmentId), {
      assignedWorkerId: null,
      status: 'available',
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const assignWorker = assignWorkerToEquipment;
export const unassignWorker = unassignWorkerFromEquipment;