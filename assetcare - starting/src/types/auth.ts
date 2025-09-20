export interface UserProfile {
  uid: string
  name: string
  email: string
  role: 'manager' | 'worker'
  companyId: string
  phone?: string
  companyName?: string
  createdAt?: any
  updatedAt?: any
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface JoinCompanyCredentials {
  email: string
  password: string
  name: string
  companyId: string
  joinCode: string
}

export interface Company {
  id: string
  name: string
  managerId: string
  createdAt: any
  updatedAt: any
}