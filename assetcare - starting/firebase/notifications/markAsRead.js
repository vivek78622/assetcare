import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../config';

export const markNotificationAsRead = async (notificationId) => {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};