export interface Vendor {
  id: string;
  companyId: string;
  name: string;
  serviceType: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  status: 'active' | 'inactive' | 'blacklisted';
  linkedEquipment: number;
  avgResponseTime: number;
  tasksCompleted: number;
  reliability: number;
  contracts: string[];
  notes: string;
  createdAt: any;
  updatedAt: any;
}

export interface VendorFilters {
  status?: string;
  serviceType?: string;
  searchTerm?: string;
}

export interface VendorAnalytics {
  totalVendors: number;
  activeVendors: number;
  inactiveVendors: number;
  mostUsedVendor: string;
}