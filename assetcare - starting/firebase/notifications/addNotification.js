import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config';

export const addNotification = async (notificationData) => {
  try {
    const { userId, type, message, link = '' } = notificationData;
    
    const docRef = await addDoc(collection(db, 'notifications'), {
      userId,
      type,
      message,
      read: false,
      link,
      createdAt: serverTimestamp()
    });
    
    return { success: true, notificationId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};