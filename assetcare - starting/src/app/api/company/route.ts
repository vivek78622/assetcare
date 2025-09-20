import { NextRequest, NextResponse } from 'next/server';
import { createCompany } from '../../../../firebase/companies/createCompany';
import { generateJoinCode } from '../../../../firebase/companies/generateJoinCode';
import { sanitizeUserInput, validateId, safeLog } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();
    const sanitizedData = sanitizeUserInput(rawData);
    const { action, ...data } = sanitizedData;
    
    if (action === 'create') {
      const { managerId, companyName } = data;
      if (!validateId(managerId)) {
        return NextResponse.json({ error: 'Invalid manager ID' }, { status: 400 });
      }
      if (!companyName || typeof companyName !== 'string' || companyName.length > 100) {
        return NextResponse.json({ error: 'Invalid company name' }, { status: 400 });
      }
      const result = await createCompany(managerId, companyName);
      return NextResponse.json(result);
    }
    
    if (action === 'generateCode') {
      const { companyId } = data;
      if (!validateId(companyId)) {
        return NextResponse.json({ error: 'Invalid company ID' }, { status: 400 });
      }
      const result = await generateJoinCode(companyId);
      return NextResponse.json(result);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    safeLog('error', 'Company API error', error);
    return NextResponse.json({ error: 'Failed to process company request' }, { status: 500 });
  }
}