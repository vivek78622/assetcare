// PM Service - Frontend integration for PM Templates and Schedules
import { PMTemplate, TemplateSchedule } from '@/types/template';

const API_BASE = '/api';

// Template API calls
export const templateAPI = {
  async create(companyId: string, templateData: Omit<PMTemplate, 'id' | 'companyId'>) {
    const response = await fetch(`${API_BASE}/templates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companyId, ...templateData })
    });
    return response.json();
  },

  async getAll(companyId: string, filters?: { category?: string; frequency?: string; search?: string }) {
    const params = new URLSearchParams({ companyId });
    if (filters?.category) params.append('category', filters.category);
    if (filters?.frequency) params.append('frequency', filters.frequency);
    if (filters?.search) params.append('search', filters.search);
    
    const response = await fetch(`${API_BASE}/templates?${params}`);
    return response.json();
  },

  async getById(templateId: string) {
    const response = await fetch(`${API_BASE}/templates/${templateId}`);
    return response.json();
  },

  async update(templateId: string, updates: Partial<PMTemplate>) {
    const response = await fetch(`${API_BASE}/templates/${templateId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    return response.json();
  },

  async delete(templateId: string) {
    const response = await fetch(`${API_BASE}/templates/${templateId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  async getAnalytics(companyId: string) {
    const response = await fetch(`${API_BASE}/templates?companyId=${companyId}&analytics=true`);
    return response.json();
  }
};

// Schedule API calls
export const scheduleAPI = {
  async create(scheduleData: TemplateSchedule) {
    const response = await fetch(`${API_BASE}/schedules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(scheduleData)
    });
    return response.json();
  },

  async getWorkerSchedules(workerId: string, status?: string) {
    const params = new URLSearchParams({ workerId });
    if (status) params.append('status', status);
    
    const response = await fetch(`${API_BASE}/schedules?${params}`);
    return response.json();
  },

  async getManagerSchedules(companyId: string, filters?: { status?: string; priority?: string; workerId?: string }) {
    const params = new URLSearchParams({ companyId });
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.workerId) params.append('filterWorkerId', filters.workerId);
    
    const response = await fetch(`${API_BASE}/schedules?${params}`);
    return response.json();
  },

  async updateStatus(scheduleId: string, status: string, progress?: number) {
    const response = await fetch(`${API_BASE}/schedules/${scheduleId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateStatus', status, progress })
    });
    return response.json();
  },

  async completeStep(scheduleId: string, stepId: string, stepData: any) {
    const response = await fetch(`${API_BASE}/schedules/${scheduleId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'completeStep', stepId, ...stepData })
    });
    return response.json();
  },

  async getAnalytics(companyId: string) {
    const response = await fetch(`${API_BASE}/schedules?companyId=${companyId}&analytics=true`);
    return response.json();
  }
};

// Dashboard API calls
export const dashboardAPI = {
  async getManagerDashboard(companyId: string) {
    const response = await fetch(`${API_BASE}/dashboard?role=manager&companyId=${companyId}`);
    return response.json();
  },

  async getWorkerDashboard(userId: string) {
    const response = await fetch(`${API_BASE}/dashboard?role=worker&userId=${userId}`);
    return response.json();
  }
};

// Company API calls
export const companyAPI = {
  async create(managerId: string, companyName: string) {
    const response = await fetch(`${API_BASE}/company`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', managerId, companyName })
    });
    return response.json();
  },

  async generateJoinCode(companyId: string) {
    const response = await fetch(`${API_BASE}/company`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'generateCode', companyId })
    });
    return response.json();
  }
};

// Worker API calls
export const workerAPI = {
  async joinCompany(workerId: string, joinCode: string) {
    const response = await fetch(`${API_BASE}/worker`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'join', workerId, joinCode })
    });
    return response.json();
  }
};