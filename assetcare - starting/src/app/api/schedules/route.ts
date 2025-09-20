import { NextRequest, NextResponse } from 'next/server';
import { createSchedule, getWorkerSchedules, getManagerSchedules, getScheduleAnalytics } from '../../../../firebase/pmSchedules/scheduleService';
import { sanitizeForJson, sanitizeUserInput, validateId, safeLog, verifyUserCompanyAccess } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();
    const scheduleData = sanitizeUserInput(rawData);
    
    const result = await createSchedule(scheduleData);
    
    if (result.success) {
      return NextResponse.json(sanitizeForJson(result));
    } else {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
  } catch (error) {
    safeLog('error', 'Schedule creation error', error);
    return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get('workerId');
    const companyId = searchParams.get('companyId');
    const analytics = searchParams.get('analytics');
    
    // Get user from auth header
    const authHeader = request.headers.get('authorization');
    const userUid = request.headers.get('x-user-uid');
    
    if (!authHeader || !userUid) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Validate inputs
    if (workerId && !validateId(workerId)) {
      return NextResponse.json({ error: 'Invalid worker ID' }, { status: 400 });
    }
    if (companyId && !validateId(companyId)) {
      return NextResponse.json({ error: 'Invalid company ID' }, { status: 400 });
    }
    
    // Verify user has access to the company data
    if (companyId && !(await verifyUserCompanyAccess(userUid, companyId))) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    if (analytics === 'true' && companyId) {
      const result = await getScheduleAnalytics(companyId);
      return NextResponse.json(sanitizeForJson(result));
    }
    
    if (workerId) {
      const filters = {
        status: searchParams.get('status') || undefined
      };
      const result = await getWorkerSchedules(workerId, filters);
      return NextResponse.json(sanitizeForJson(result));
    }
    
    if (companyId) {
      const filters = {
        status: searchParams.get('status') || undefined,
        priority: searchParams.get('priority') || undefined,
        workerId: searchParams.get('filterWorkerId') || undefined
      };
      const result = await getManagerSchedules(companyId, filters);
      return NextResponse.json(sanitizeForJson(result));
    }
    
    return NextResponse.json({ error: 'Worker ID or Company ID is required' }, { status: 400 });
  } catch (error) {
    safeLog('error', 'Schedule fetch error', error);
    return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 });
  }
}