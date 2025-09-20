import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const updateUserProfile = async (userId, profileData) => {
  try {
    if (!userId) {
      return { success: false, error: 'User ID is required' };
    }

    const updateData = {
      ...profileData,
      updatedAt: serverTimestamp()
    };

    Object.keys(updateData).forEach(key => 
      updateData[key] === undefined && delete updateData[key]
    );

    await updateDoc(doc(db, 'users', userId), updateData);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};