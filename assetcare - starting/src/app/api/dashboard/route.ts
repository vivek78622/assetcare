import { NextRequest, NextResponse } from 'next/server';
import { getTemplateAnalytics } from '../../../../firebase/pmTemplates/templateService';
import { getScheduleAnalytics, getWorkerSchedules, getManagerSchedules } from '../../../../firebase/pmSchedules/scheduleService';
import { sanitizeForJson, validateRole, validateId, safeLog } from '@/lib/security';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const userId = searchParams.get('userId');
    const companyId = searchParams.get('companyId');
    
    // Validate inputs
    if (role && !validateRole(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }
    if (userId && !validateId(userId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }
    if (companyId && !validateId(companyId)) {
      return NextResponse.json({ error: 'Invalid company ID' }, { status: 400 });
    }
    
    if (role === 'manager' && companyId) {
      const [templateAnalytics, scheduleAnalytics, recentSchedules] = await Promise.all([
        getTemplateAnalytics(companyId),
        getScheduleAnalytics(companyId),
        getManagerSchedules(companyId, {})
      ]);
      
      const responseData = {
        success: true,
        data: {
          templates: templateAnalytics.success ? templateAnalytics.analytics : {},
          schedules: scheduleAnalytics.success ? scheduleAnalytics.analytics : {},
          recentSchedules: recentSchedules.success ? recentSchedules.schedules.slice(0, 10) : []
        }
      };
      
      return NextResponse.json(sanitizeForJson(responseData));
    }
    
    if (role === 'worker' && userId) {
      const workerSchedules = await getWorkerSchedules(userId);
      
      const todaySchedules = workerSchedules.success ? 
        workerSchedules.schedules.filter(s => {
          const today = new Date().toDateString();
          return new Date(s.scheduledDate).toDateString() === today;
        }) : [];
      
      const upcomingSchedules = workerSchedules.success ?
        workerSchedules.schedules.filter(s => 
          new Date(s.scheduledDate) > new Date() && s.status === 'pending'
        ).slice(0, 5) : [];
      
      const responseData = {
        success: true,
        data: {
          todaySchedules,
          upcomingSchedules,
          totalPending: workerSchedules.success ? 
            workerSchedules.schedules.filter(s => s.status === 'pending').length : 0
        }
      };
      
      return NextResponse.json(sanitizeForJson(responseData));
    }
    
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  } catch (error) {
    safeLog('error', 'Dashboard API error', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}