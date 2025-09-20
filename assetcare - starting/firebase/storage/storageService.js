import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { storage } from '../config';

// Upload file to Firebase Storage
export const uploadFile = async (file, path) => {
  try {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return { success: true, url: downloadURL };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete file from Firebase Storage
export const deleteFile = async (filePath) => {
  try {
    const fileRef = ref(storage, filePath);
    await deleteObject(fileRef);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Upload multiple files
export const uploadMultipleFiles = async (files, basePath) => {
  try {
    const uploadPromises = files.map(async (file, index) => {
      const fileName = `${Date.now()}_${index}_${file.name}`;
      const filePath = `${basePath}/${fileName}`;
      return uploadFile(file, filePath);
    });
    
    const results = await Promise.all(uploadPromises);
    const urls = results.filter(r => r.success).map(r => r.url);
    
    return { success: true, urls };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete all files in a folder
export const deleteFolder = async (folderPath) => {
  try {
    const folderRef = ref(storage, folderPath);
    const listResult = await listAll(folderRef);
    
    const deletePromises = listResult.items.map(itemRef => deleteObject(itemRef));
    await Promise.all(deletePromises);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};