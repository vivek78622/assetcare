import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config';

export const getTemplatesByCompany = async (companyId) => {
  try {
    const q = query(collection(db, 'pmTemplates'), where('companyId', '==', companyId));
    const querySnapshot = await getDocs(q);
    
    const templates = [];
    querySnapshot.forEach((doc) => {
      templates.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, templates };
  } catch (error) {
    return { success: false, error: error.message };
  }
};