import { 
  addVendor, 
  updateVendor, 
  deleteVendor, 
  getVendors, 
  getVendorById, 
  uploadContract,
  linkVendorToEquipment,
  getVendorAnalytics 
} from '../../firebase/vendors/vendorService';
import { Vendor, VendorFilters, VendorAnalytics } from '../types/vendor';

export class VendorService {
  static async addVendor(companyId: string, vendorData: Partial<Vendor>) {
    return await addVendor(companyId, vendorData);
  }

  static async updateVendor(vendorId: string, updates: Partial<Vendor>) {
    return await updateVendor(vendorId, updates);
  }

  static async deleteVendor(vendorId: string) {
    return await deleteVendor(vendorId);
  }

  static async getVendors(companyId: string, filters?: VendorFilters) {
    return await getVendors(companyId, filters);
  }

  static async getVendorById(vendorId: string) {
    return await getVendorById(vendorId);
  }

  static async uploadContract(vendorId: string, file: File) {
    return await uploadContract(vendorId, file);
  }

  static async linkToEquipment(vendorId: string, equipmentId: string) {
    return await linkVendorToEquipment(vendorId, equipmentId);
  }

  static async getAnalytics(companyId: string): Promise<{ success: boolean; analytics?: VendorAnalytics; error?: string }> {
    return await getVendorAnalytics(companyId);
  }
}