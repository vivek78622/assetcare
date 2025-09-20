import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config';

export const getCompany = async (companyId) => {
  try {
    const docSnap = await getDoc(doc(db, 'companies', companyId));
    
    if (docSnap.exists()) {
      return { success: true, company: { id: docSnap.id, ...docSnap.data() } };
    }
    
    return { success: false, error: 'Company not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};