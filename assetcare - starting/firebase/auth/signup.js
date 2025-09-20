import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config';

export const signupUser = async (userData) => {
  try {
    const { email, password, name, phone, role, companyId } = userData;
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    await setDoc(doc(db, 'users', user.uid), {
      name,
      email,
      phone,
      role,
      companyId,
      profilePicUrl: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, uid: user.uid };
  } catch (error) {
    return { success: false, error: error.message };
  }
};