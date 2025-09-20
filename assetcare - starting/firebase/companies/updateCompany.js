import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const updateCompanySettings = async (companyId, settings) => {
  try {
    if (!companyId) {
      return { success: false, error: 'Company ID is required' };
    }

    await updateDoc(doc(db, 'companies', companyId), {
      settings: {
        timezone: settings.timezone || 'UTC',
        workingHours: settings.workingHours || { start: '09:00', end: '17:00' },
        notifications: settings.notifications !== undefined ? settings.notifications : true
      },
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};