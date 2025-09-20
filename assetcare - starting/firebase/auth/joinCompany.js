import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config';

export const joinCompany = async (joinData) => {
  try {
    const { companyId, joinCode, email, password, name } = joinData;
    
    // Verify company and join code
    const companyDoc = await getDoc(doc(db, 'companies', companyId));
    if (!companyDoc.exists()) {
      return { success: false, error: 'Company not found' };
    }
    
    const company = companyDoc.data();
    if (company.joinCode !== joinCode) {
      return { success: false, error: 'Invalid join code' };
    }
    
    // Check if join code is expired
    if (company.joinCodeExpiry && new Date() > company.joinCodeExpiry.toDate()) {
      return { success: false, error: 'Join code has expired' };
    }
    
    // Create user account
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Create user profile
    await setDoc(doc(db, 'users', user.uid), {
      name,
      email,
      role: 'worker',
      companyId,
      joinCode, // Store which code was used
      joinedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, uid: user.uid };
  } catch (error) {
    return { success: false, error: error.message };
  }
};