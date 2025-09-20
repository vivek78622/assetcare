import { NextRequest, NextResponse } from 'next/server';
import { safeLog, sanitizePath, isValidPath } from './src/lib/security';

// JWT format validation helper
function isValidJWTFormat(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  
  try {
    // Validate each part is valid base64
    parts.forEach(part => {
      if (!part || !/^[A-Za-z0-9_-]+$/.test(part)) throw new Error('Invalid base64');
    });
    
    // Decode and validate payload structure
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    
    // Check required JWT claims
    if (!payload.exp || !payload.iat || !payload.sub) return false;
    
    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) return false;
    
    return true;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Path traversal protection
  if (!isValidPath(pathname)) {
    safeLog('warn', 'Path traversal attempt detected', { pathname });
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }
  
  // API routes that require authentication
  if (pathname.startsWith('/api/')) {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Extract and validate JWT token
    const token = authHeader.substring(7);
    if (!token || !isValidJWTFormat(token)) {
      return NextResponse.json({ error: 'Invalid token format' }, { status: 401 });
    }
    
    // Extract role from custom header for role-based access
    const userRole = request.headers.get('x-user-role');
    const companyId = request.headers.get('x-company-id');
    
    // Additional security headers validation
    const userAgent = request.headers.get('user-agent');
    if (!userAgent || userAgent.length > 500) {
      safeLog('warn', 'Suspicious user agent detected', { userAgent });
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    
    // Validate role
    if (userRole && !['admin', 'manager', 'worker'].includes(userRole)) {
      safeLog('warn', 'Invalid role attempted', { role: userRole });
      return NextResponse.json({ error: 'Invalid role' }, { status: 403 });
    }
    
    // Manager-only routes
    if (pathname.includes('/templates') && request.method !== 'GET') {
      if (userRole !== 'manager') {
        safeLog('warn', 'Unauthorized template access attempt', { role: userRole, method: request.method });
        return NextResponse.json({ error: 'Manager access required' }, { status: 403 });
      }
    }
    
    // Company-scoped routes
    if (pathname.includes('/schedules') || pathname.includes('/templates')) {
      if (!companyId) {
        safeLog('warn', 'Missing company ID for protected route', { pathname });
        return NextResponse.json({ error: 'Company ID required' }, { status: 400 });
      }
    }
    
    // Rate limiting headers (basic implementation)
    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', '100');
    response.headers.set('X-RateLimit-Remaining', '99');
    
    return response;
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*']
};