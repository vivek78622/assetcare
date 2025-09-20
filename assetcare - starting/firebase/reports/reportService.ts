import { db } from '../config';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';

export interface ReportData {
  summary: {
    totalTasks: number;
    completed: number;
    overdue: number;
    rescheduled: number;
    completionRate: number;
  };
  details: Array<{
    equipmentName: string;
    category: string;
    serialNumber: string;
    assignedWorker: string;
    frequency: string;
    scheduledDate: string;
    dueDate: string;
    completionDate: string;
    status: string;
    remarks: string;
    attachments: string[];
  }>;
  companyName: string;
  reportPeriod: string;
  generatedBy: string;
}

export async function getReportData(
  companyId: string,
  startDate: string,
  endDate: string,
  filters: any = {}
): Promise<ReportData> {
  try {
    const start = Timestamp.fromDate(new Date(startDate));
    const end = Timestamp.fromDate(new Date(endDate));
    
    // Get schedules
    const schedulesRef = collection(db, 'pmSchedules');
    let schedulesQuery = query(
      schedulesRef,
      where('companyId', '==', companyId),
      where('dueDate', '>=', start),
      where('dueDate', '<=', end),
      orderBy('dueDate', 'desc')
    );
    
    const schedulesSnapshot = await getDocs(schedulesQuery);
    const schedules = schedulesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Get equipment data
    const equipmentRef = collection(db, 'equipment');
    const equipmentQuery = query(equipmentRef, where('companyId', '==', companyId));
    const equipmentSnapshot = await getDocs(equipmentQuery);
    const equipment = equipmentSnapshot.docs.reduce((acc, doc) => {
      acc[doc.id] = doc.data();
      return acc;
    }, {} as any);
    
    // Get workers data
    const workersRef = collection(db, 'users');
    const workersQuery = query(workersRef, where('companyId', '==', companyId), where('role', '==', 'worker'));
    const workersSnapshot = await getDocs(workersQuery);
    const workers = workersSnapshot.docs.reduce((acc, doc) => {
      acc[doc.id] = doc.data();
      return acc;
    }, {} as any);
    
    // Calculate summary
    const totalTasks = schedules.length;
    const completed = schedules.filter(s => s.status === 'completed').length;
    const overdue = schedules.filter(s => s.status === 'overdue').length;
    const rescheduled = schedules.filter(s => s.status === 'rescheduled').length;
    const completionRate = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;
    
    // Build detailed data
    const details = schedules.map(schedule => {
      const eq = equipment[schedule.equipmentId] || {};
      const worker = workers[schedule.workerId] || {};
      
      return {
        equipmentName: eq.name || 'Unknown',
        category: eq.category || 'N/A',
        serialNumber: eq.serialNumber || 'N/A',
        assignedWorker: worker.name || 'Unknown',
        frequency: schedule.frequency || 'N/A',
        scheduledDate: schedule.scheduledDate?.toDate?.()?.toLocaleDateString() || 'N/A',
        dueDate: schedule.dueDate?.toDate?.()?.toLocaleDateString() || 'N/A',
        completionDate: schedule.completionDate?.toDate?.()?.toLocaleDateString() || '-',
        status: schedule.status || 'pending',
        remarks: schedule.remarks || '-',
        attachments: schedule.attachments || []
      };
    });
    
    return {
      summary: {
        totalTasks,
        completed,
        overdue,
        rescheduled,
        completionRate
      },
      details,
      companyName: 'AssetCare PM',
      reportPeriod: `${startDate} to ${endDate}`,
      generatedBy: 'Manager'
    };
  } catch (error) {
    console.error('Error fetching report data:', error);
    throw new Error('Failed to fetch report data');
  }
}