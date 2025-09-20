import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const addPMTemplate = async (templateData) => {
  try {
    const { name, companyId, tasks } = templateData;
    
    const docRef = await addDoc(collection(db, 'pmTemplates'), {
      name,
      companyId,
      tasks,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, templateId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};