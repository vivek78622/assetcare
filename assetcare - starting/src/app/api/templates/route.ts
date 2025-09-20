import { NextRequest, NextResponse } from 'next/server';
import { templateAPI } from '@/lib/api';
import { sanitizeForJson, sanitizeUserInput, validateId, safeLog, verifyUserCompanyAccess } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();
    const { companyId, ...templateData } = sanitizeUserInput(rawData);
    const userUid = request.headers.get('x-user-uid');
    
    if (!userUid) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    if (!companyId || !validateId(companyId)) {
      return NextResponse.json({ error: 'Valid company ID is required' }, { status: 400 });
    }
    
    if (!(await verifyUserCompanyAccess(userUid, companyId))) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const result = await templateAPI.createTemplate(companyId, templateData);
    
    if (result.success) {
      return NextResponse.json(sanitizeForJson(result));
    } else {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
  } catch (error) {
    safeLog('error', 'Template creation error', error);
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
    const userUid = request.headers.get('x-user-uid');
    
    if (!userUid) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    if (!companyId || !validateId(companyId)) {
      return NextResponse.json({ error: 'Valid company ID is required' }, { status: 400 });
    }
    
    if (!(await verifyUserCompanyAccess(userUid, companyId))) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const result = await templateAPI.getTemplates(companyId);
    return NextResponse.json(sanitizeForJson(result));
  } catch (error) {
    safeLog('error', 'Template fetch error', error);
    return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 });
  }
}