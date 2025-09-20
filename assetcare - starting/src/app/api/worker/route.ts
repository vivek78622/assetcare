import { NextRequest, NextResponse } from 'next/server';
import { joinCompany } from '../../../../firebase/auth/joinCompany';
import { sanitizeUserInput, validateId, safeLog } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();
    const sanitizedData = sanitizeUserInput(rawData);
    const { action, ...data } = sanitizedData;
    
    if (action === 'join') {
      const { workerId, joinCode } = data;
      if (!validateId(workerId)) {
        return NextResponse.json({ error: 'Invalid worker ID' }, { status: 400 });
      }
      if (!joinCode || typeof joinCode !== 'string' || joinCode.length > 20) {
        return NextResponse.json({ error: 'Invalid join code' }, { status: 400 });
      }
      const result = await joinCompany(workerId, joinCode);
      return NextResponse.json(result);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    safeLog('error', 'Worker API error', error);
    return NextResponse.json({ error: 'Failed to process worker request' }, { status: 500 });
  }
}