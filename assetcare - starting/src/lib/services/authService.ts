import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
  User
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { UserProfile, LoginCredentials, JoinCompanyCredentials } from '@/types/auth';
import { sanitizeForLog, sanitizeUserInput } from '@/lib/security';

export class AuthService {
  // Login with email and password
  static async login(credentials: LoginCredentials): Promise<UserProfile> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth, 
        credentials.email, 
        credentials.password
      );
      
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      
      if (!userDoc.exists()) {
        throw new Error('User profile not found. Please contact your administrator.');
      }
      
      const userData = { uid: userCredential.user.uid, ...userDoc.data() } as UserProfile;
      
      // Update last login
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        ...userDoc.data(),
        lastLogin: serverTimestamp()
      }, { merge: true });
      
      return userData;
    } catch (error: any) {
      const errorMessages: { [key: string]: string } = {
        'auth/user-not-found': 'Authentication failed.',
        'auth/wrong-password': 'Authentication failed.',
        'auth/invalid-email': 'Authentication failed.',
        'auth/invalid-credential': 'Authentication failed.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.'
      };
      // Clean up Firebase error messages for user display
      let userMessage = errorMessages[error.code];
      if (!userMessage) {
        // Remove Firebase prefixes and technical details
        userMessage = error.message
          .replace(/^Firebase: Error \([^)]+\)\.?\s*/i, '')
          .replace(/^Error: /i, '')
          .trim();
        
        // Default fallback for unknown errors
        if (!userMessage || userMessage.includes('auth/')) {
          userMessage = 'Login failed. Please check your credentials and try again.';
        }
      }
      throw new Error(userMessage);
    }
  }

  // Google Sign In
  static async signInWithGoogle(): Promise<UserProfile> {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      
      const result = await signInWithPopup(auth, provider);
      
      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      
      if (userDoc.exists()) {
        const userData = { uid: result.user.uid, ...userDoc.data() } as UserProfile;
        
        // Update last login
        await setDoc(doc(db, 'users', result.user.uid), {
          ...userDoc.data(),
          lastLogin: serverTimestamp()
        }, { merge: true });
        
        return userData;
      } else {
        // Sign out the user since they don't have a profile
        await signOut(auth);
        throw new Error('No account found. Please contact your administrator to create an account.');
      }
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in cancelled');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Popup blocked. Please allow popups and try again.');
      } else if (error.code === 'auth/cancelled-popup-request') {
        throw new Error('Sign-in cancelled');
      } else {
        throw new Error(error.message || 'Google sign-in failed');
      }
    }
  }

  // Join Company (Sign Up)
  static async joinCompany(credentials: JoinCompanyCredentials): Promise<UserProfile> {
    try {
      // Verify company and join code exist
      const companyDoc = await getDoc(doc(db, 'companies', credentials.companyId));
      if (!companyDoc.exists()) {
        throw new Error('Company not found');
      }
      
      const company = companyDoc.data();
      const sanitizedJoinCode = sanitizeUserInput(credentials.joinCode);
      if (company.joinCode !== sanitizedJoinCode) {
        throw new Error('Invalid join code');
      }
      
      // Check if join code is expired
      if (company.joinCodeExpiry && new Date() > company.joinCodeExpiry.toDate()) {
        throw new Error('Join code has expired');
      }
      
      // Create user account
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        credentials.email, 
        credentials.password
      );
      
      // Update Firebase Auth profile
      await updateProfile(userCredential.user, {
        displayName: credentials.name
      });
      
      // Create user profile in Firestore
      const userData = {
        name: sanitizeUserInput(credentials.name),
        email: sanitizeUserInput(credentials.email),
        role: 'worker',
        companyId: sanitizeUserInput(credentials.companyId),
        joinCode: sanitizedJoinCode,
        joinedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        isActive: true
      };
      
      await setDoc(doc(db, 'users', userCredential.user.uid), userData);
      
      return { uid: userCredential.user.uid, ...userData } as UserProfile;
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('An account with this email already exists');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters');
      } else {
        throw new Error(error.message || 'Failed to join company');
      }
    }
  }

  // Logout
  static async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  }

  // Reset Password
  static async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      const errorMessages: { [key: string]: string } = {
        'auth/user-not-found': 'Password reset failed.',
        'auth/invalid-email': 'Password reset failed.'
      };
      throw new Error(errorMessages[error.code] || error.message || 'Failed to send reset email');
    }
  }

  // Get User Profile
  static async getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return { uid, ...userDoc.data() } as UserProfile;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', sanitizeForLog(error instanceof Error ? error.message : String(error)));
      return null;
    }
  }

  // Update User Profile
  static async updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
    try {
      await setDoc(doc(db, 'users', uid), {
        ...updates,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update profile');
    }
  }

  // Check if email exists
  static async checkEmailExists(email: string): Promise<boolean> {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Error checking email:', sanitizeForLog(error instanceof Error ? error.message : String(error)));
      return false;
    }
  }
}