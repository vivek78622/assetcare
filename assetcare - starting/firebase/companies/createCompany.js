import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const createCompany = async (companyData) => {
  try {
    const { name, managerId } = companyData;
    
    const docRef = await addDoc(collection(db, 'companies'), {
      name,
      managerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, companyId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};