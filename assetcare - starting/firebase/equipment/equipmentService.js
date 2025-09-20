import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
  query, 
  where, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config';

// Create Equipment
export const createEquipment = async (companyId, equipmentData) => {
  try {
    const { name, category, location } = equipmentData;
    
    if (!name || !companyId || !category || !location || companyId === 'undefined' || companyId === 'null') {
      return { success: false, error: 'Required fields missing: name, companyId, category, location' };
    }

    const equipmentId = `EQ-${Date.now().toString().slice(-6)}`;
    
    const cleanData = {
      equipmentId,
      name: name || '',
      category: category || '',
      model: equipmentData.model || '',
      serialNumber: equipmentData.serialNumber || '',
      companyId: companyId,
      vendorId: equipmentData.vendorId || null,
      location: location || '',
      status: 'available',
      condition: equipmentData.condition || 'new',
      assignedWorkerId: null,
      pmFrequency: equipmentData.pmFrequency || 'monthly',
      lastMaintenance: null,
      nextPMDue: equipmentData.nextPMDue || null,
      specifications: equipmentData.specifications || {},
      manuals: equipmentData.manuals || [],
      notes: equipmentData.notes || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    const docRef = await addDoc(collection(db, 'equipment'), cleanData);
    
    return { success: true, equipmentId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update Equipment
export const updateEquipment = async (equipmentId, updates) => {
  try {
    await updateDoc(doc(db, 'equipment', equipmentId), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete Equipment
export const deleteEquipment = async (equipmentId) => {
  try {
    await deleteDoc(doc(db, 'equipment', equipmentId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Assign Worker
export const assignWorker = async (equipmentId, workerId) => {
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

// Unassign Worker
export const unassignWorker = async (equipmentId) => {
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

// Get Equipment by Company
export const getEquipmentByCompany = async (companyId) => {
  try {
    const q = query(collection(db, 'equipment'), where('companyId', '==', companyId));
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

// Get Equipment Stats
export const getEquipmentStats = async (companyId) => {
  try {
    const { success, equipment } = await getEquipmentByCompany(companyId);
    if (!success) return { success: false, error: 'Failed to fetch equipment' };
    
    const stats = {
      total: equipment.length,
      available: equipment.filter(e => e.status === 'available' || e.status === 'Active').length,
      assigned: equipment.filter(e => e.assignedWorkerId && (e.status === 'in-use' || e.status === 'Active')).length,
      maintenance: equipment.filter(e => e.status === 'maintenance' || e.status === 'In Maintenance').length,
      outOfService: equipment.filter(e => e.status === 'retired' || e.status === 'Out of Service').length
    };
    
    return { success: true, stats };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get Worker Equipment
export const getWorkerEquipment = async (workerId) => {
  try {
    const q = query(collection(db, 'equipment'), where('assignedWorkerId', '==', workerId));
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