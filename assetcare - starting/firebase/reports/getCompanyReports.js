import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config';

export const getCompanyReports = async (companyId) => {
  try {
    const schedulesQuery = query(
      collection(db, 'pmSchedules'),
      where('managerId', '==', companyId)
    );
    
    const querySnapshot = await getDocs(schedulesQuery);
    const schedules = [];
    
    querySnapshot.forEach((doc) => {
      schedules.push({ id: doc.id, ...doc.data() });
    });
    
    const completed = schedules.filter(s => s.reportStatus === 'Completed').length;
    const pending = schedules.filter(s => s.reportStatus === 'Pending').length;
    const overdue = schedules.filter(s => s.reportStatus === 'Overdue').length;
    
    return {
      success: true,
      reports: {
        totalTasks: schedules.length,
        completed,
        pending,
        overdue,
        completionRate: schedules.length > 0 ? (completed / schedules.length) * 100 : 0
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};