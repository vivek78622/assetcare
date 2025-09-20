import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../config';

export const roleBasedLogin = async (email, password) => {
  try {


    // Demo users check
    const demoUsers = [
      { email: 'worker@demo.com', role: 'worker', name: 'John Smith', companyId: 'demo-company' },
      { email: 'manager@demo.com', role: 'manager', name: 'Jane Manager', companyId: 'demo-company' }
    ];

    const demoUser = demoUsers.find(u => u.email === email);
    if (demoUser) {
      return {
        success: true,
        user: {
          uid: `demo-${demoUser.role}`,
          ...demoUser
        }
      };
    }

    // Firebase authentication
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
    
    if (!userDoc.exists()) {
      return { success: false, error: 'User profile not found' };
    }

    const userData = userDoc.data();
    
    // Role-based validation
    if (!['manager', 'worker'].includes(userData.role)) {
      return { success: false, error: 'Invalid user role' };
    }

    return {
      success: true,
      user: {
        uid: userCredential.user.uid,
        ...userData
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const validateManagerRequest = async (email, password) => {
  try {
    // Check approved managers in localStorage (demo)
    const approvedManagers = JSON.parse(localStorage.getItem('approvedManagers') || '[]');
    const manager = approvedManagers.find(m => m.email === email && m.password === password);
    
    if (manager) {
      return { success: true, user: manager };
    }

    // Check Firebase for approved managers
    const q = query(
      collection(db, 'users'),
      where('email', '==', email),
      where('role', '==', 'manager')
    );
    
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const userData = querySnapshot.docs[0].data();
      return {
        success: true,
        user: {
          uid: querySnapshot.docs[0].id,
          ...userData
        }
      };
    }

    return { success: false, error: 'Manager not found or not approved' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};