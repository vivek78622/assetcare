import { NextRequest, NextResponse } from 'next/server';
import { NotificationService } from '@/lib/services/notificationService';
import { sanitizeUserInput, validateId, safeLog } from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json();
    const sanitizedBody = sanitizeUserInput(rawBody);
    const { companyId, userId, type, title, description, priority, actionUrl, metadata } = sanitizedBody;
    
    // Validate required IDs
    if (!validateId(companyId)) {
      return NextResponse.json({ error: 'Invalid company ID' }, { status: 400 });
    }
    if (!validateId(userId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    await NotificationService.sendNotification(
      companyId,
      userId,
      type,
      title,
      description,
      priority,
      actionUrl,
      metadata
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    safeLog('error', 'Notification API error', error);
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 });
  }
}