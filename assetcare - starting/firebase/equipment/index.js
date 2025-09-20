// Export all equipment functions
export { addEquipment } from './addEquipmentV2';
export { updateEquipment } from './updateEquipment';
export { deleteEquipment } from './deleteEquipment';
export { 
  assignWorkerToEquipment as assignWorker, 
  unassignWorkerFromEquipment as unassignWorker 
} from './assignWorker';
export { 
  getEquipmentByCompany, 
  getEquipmentStats, 
  getWorkerEquipment 
} from './getEquipment';
export { getEquipmentHistory } from './getEquipmentHistory';
export { updateMaintenanceStatus } from './updateMaintenanceStatus';

// Re-export from comprehensive service
export * from './equipmentService';