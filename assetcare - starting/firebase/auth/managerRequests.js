import { collection, addDoc, getDocs, doc, updateDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { db } from '../config';

export const submitManagerRequest = async (requestData) => {
  try {
    const { name, email, password, companyName, phone, address, businessType, reason } = requestData;
    
    const docRef = await addDoc(collection(db, 'managerRequests'), {
      name,
      email,
      password,
      companyName,
      phone: phone || '',
      address: address || '',
      businessType: businessType || '',
      reason: reason || '',
      status: 'pending',
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, requestId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getManagerRequests = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'managerRequests'));
    const requests = [];
    
    querySnapshot.forEach((doc) => {
      requests.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, requests };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const approveManagerRequest = async (requestId, requestData) => {
  try {
    // Update request status
    await updateDoc(doc(db, 'managerRequests', requestId), {
      status: 'approved',
      approvedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    // Create manager user
    const managerDoc = await addDoc(collection(db, 'users'), {
      name: requestData.name,
      email: requestData.email,
      role: 'manager',
      companyId: `company-${Date.now()}`,
      phone: requestData.phone || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    // Create company
    await addDoc(collection(db, 'companies'), {
      name: requestData.companyName,
      managerId: managerDoc.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const rejectManagerRequest = async (requestId, reason = '') => {
  try {
    await updateDoc(doc(db, 'managerRequests', requestId), {
      status: 'rejected',
      rejectionReason: reason,
      rejectedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};