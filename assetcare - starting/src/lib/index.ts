// Export all services and APIs
export * from './api'
export * from './dashboardService'
export * from './equipmentService'
export * from './taskService'
export * from './reportService'
export * from './scheduleService'
export * from './utils'
export * from './services/notificationService'
export * from './services/workerCodeService'
export * from './services/auditService'

// Re-export services for compatibility
export { DashboardService, ReportService } from './dashboardService'
export { WorkerCodeService } from './services/workerCodeService'
export { AuditService } from './services/auditService'