import { NextRequest, NextResponse } from 'next/server';
import { updateScheduleStatus, completeChecklistStep } from '../../../../../firebase/pmSchedules/scheduleService';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { action, ...data } = await request.json();
    
    if (action === 'updateStatus') {
      const { status, progress } = data;
      const result = await updateScheduleStatus(params.id, status, progress);
      return NextResponse.json(result);
    }
    
    if (action === 'completeStep') {
      const { stepId, ...stepData } = data;
      const result = await completeChecklistStep(params.id, stepId, stepData);
      return NextResponse.json(result);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update schedule' }, { status: 500 });
  }
}