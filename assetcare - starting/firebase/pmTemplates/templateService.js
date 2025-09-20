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
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config';

// Create PM Template
export const createTemplate = async (companyId, templateData) => {
  try {
    const docRef = await addDoc(collection(db, 'pmTemplates'), {
      ...templateData,
      companyId,
      linkedEquipment: 0,
      completionRate: 0,
      steps: templateData.checklistSteps?.length || 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, templateId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update PM Template
export const updateTemplate = async (templateId, updates) => {
  try {
    const templateRef = doc(db, 'pmTemplates', templateId);
    await updateDoc(templateRef, {
      ...updates,
      steps: updates.checklistSteps?.length || updates.steps,
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete PM Template
export const deleteTemplate = async (templateId) => {
  try {
    await deleteDoc(doc(db, 'pmTemplates', templateId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get Templates with filters
export const getTemplates = async (companyId, filters = {}) => {
  try {
    let q = query(
      collection(db, 'pmTemplates'), 
      where('companyId', '==', companyId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const templates = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Apply filters
      if (filters.category && data.category !== filters.category) return;
      if (filters.frequency && data.frequency !== filters.frequency) return;
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        if (!data.name?.toLowerCase().includes(searchLower) &&
            !data.category?.toLowerCase().includes(searchLower)) return;
      }
      
      templates.push({ 
        id: doc.id, 
        ...data,
        createdAt: data.createdAt?.toDate?.() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt
      });
    });
    
    return { success: true, templates };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get Template by ID
export const getTemplateById = async (templateId) => {
  try {
    const docSnap = await getDoc(doc(db, 'pmTemplates', templateId));
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return { 
        success: true, 
        template: { 
          id: docSnap.id, 
          ...data,
          createdAt: data.createdAt?.toDate?.() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.() || data.updatedAt
        } 
      };
    } else {
      return { success: false, error: 'Template not found' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get Template Analytics
export const getTemplateAnalytics = async (companyId) => {
  try {
    const { success, templates } = await getTemplates(companyId);
    
    if (!success) return { success: false, error: 'Failed to fetch templates' };
    
    const totalTemplates = templates.length;
    const dailyTemplates = templates.filter(t => t.frequency === 'Daily').length;
    const avgDuration = templates.reduce((sum, t) => sum + (t.estimatedTime || 0), 0) / totalTemplates || 0;
    const avgCompletion = templates.reduce((sum, t) => sum + (t.completionRate || 0), 0) / totalTemplates || 0;
    
    return {
      success: true,
      analytics: {
        totalTemplates,
        dailyTemplates,
        avgDuration: Math.round(avgDuration),
        avgCompletion: Math.round(avgCompletion)
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};