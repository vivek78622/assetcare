import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const addEquipment = async (equipmentData) => {
  try {
    // Input validation
    const { name, companyId, category, model, serialNumber, location, pmFrequency } = equipmentData;
    
    if (!name || !companyId || !category || !location) {
      return { success: false, error: 'Required fields missing: name, companyId, category, location' };
    }

    // Generate equipment ID
    const equipmentId = `EQ-${Date.now().toString().slice(-6)}`;
    
    const docRef = await addDoc(collection(db, 'equipment'), {
      equipmentId,
      name,
      category,
      model: model || '',
      serialNumber: serialNumber || '',
      companyId,
      vendorId: equipmentData.vendorId || null,
      location,
      status: 'active',
      condition: 'new',
      assignedWorkerId: null,
      pmFrequency: pmFrequency || 'monthly',
      lastMaintenance: null,
      nextPMDue: null,
      specifications: equipmentData.specifications || {},
      manuals: equipmentData.manuals || [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, equipmentId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};