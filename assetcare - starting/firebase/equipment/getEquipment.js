import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../config';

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