import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy,
  serverTimestamp,
  increment 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../config';

// Add new vendor
export const addVendor = async (companyId, vendorData) => {
  try {
    const docRef = await addDoc(collection(db, 'vendors'), {
      ...vendorData,
      companyId,
      linkedEquipment: 0,
      avgResponseTime: 0,
      tasksCompleted: 0,
      reliability: 100,
      contracts: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, vendorId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update vendor
export const updateVendor = async (vendorId, updates) => {
  try {
    const vendorRef = doc(db, 'vendors', vendorId);
    await updateDoc(vendorRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete vendor
export const deleteVendor = async (vendorId) => {
  try {
    await deleteDoc(doc(db, 'vendors', vendorId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get vendors with filters
export const getVendors = async (companyId, filters = {}) => {
  try {
    let q = query(collection(db, 'vendors'), where('companyId', '==', companyId));
    
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    if (filters.serviceType) {
      q = query(q, where('serviceType', '==', filters.serviceType));
    }
    
    const querySnapshot = await getDocs(q);
    const vendors = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (!filters.searchTerm || 
          data.name?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
          data.contactPerson?.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
        vendors.push({ id: doc.id, ...data });
      }
    });
    
    return { success: true, vendors };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get vendor by ID
export const getVendorById = async (vendorId) => {
  try {
    const docSnap = await getDoc(doc(db, 'vendors', vendorId));
    
    if (docSnap.exists()) {
      return { success: true, vendor: { id: docSnap.id, ...docSnap.data() } };
    } else {
      return { success: false, error: 'Vendor not found' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Upload contract file
export const uploadContract = async (vendorId, file) => {
  try {
    const fileName = `${Date.now()}_${file.name}`;
    const storageRef = ref(storage, `vendors/${vendorId}/contracts/${fileName}`);
    
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    // Update vendor with new contract URL
    const vendorRef = doc(db, 'vendors', vendorId);
    const vendorSnap = await getDoc(vendorRef);
    
    if (vendorSnap.exists()) {
      const currentContracts = vendorSnap.data().contracts || [];
      await updateDoc(vendorRef, {
        contracts: [...currentContracts, downloadURL],
        updatedAt: serverTimestamp()
      });
    }
    
    return { success: true, url: downloadURL };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Link vendor to equipment
export const linkVendorToEquipment = async (vendorId, equipmentId) => {
  try {
    const vendorRef = doc(db, 'vendors', vendorId);
    await updateDoc(vendorRef, {
      linkedEquipment: increment(1),
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get vendor analytics
export const getVendorAnalytics = async (companyId) => {
  try {
    const { success, vendors } = await getVendors(companyId);
    
    if (!success) return { success: false, error: 'Failed to fetch vendors' };
    
    const totalVendors = vendors.length;
    const activeVendors = vendors.filter(v => v.status === 'active').length;
    const inactiveVendors = vendors.filter(v => v.status === 'inactive').length;
    const mostUsedVendor = vendors.reduce((prev, current) => 
      (prev.linkedEquipment > current.linkedEquipment) ? prev : current, vendors[0]
    );
    
    return {
      success: true,
      analytics: {
        totalVendors,
        activeVendors,
        inactiveVendors,
        mostUsedVendor: mostUsedVendor?.name || 'N/A'
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};