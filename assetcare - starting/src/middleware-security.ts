import { NextRequest, NextResponse } from 'next/server';
import { SECURITY_CONFIG, SecurityUtils } from './src/lib/securityConfig';

// Enhanced security middleware
export function securityMiddleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Add security headers
  Object.entries(SECURITY_CONFIG.SECURITY_HEADERS).forEach(([header, value]) => {
    response.headers.set(header, value);
  });
  
  // Add Content Security Policy
  response.headers.set('Content-Security-Policy', SecurityUtils.generateCSPHeader());
  
  // Add CORS headers for API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    response.headers.set('Access-Control-Allow-Origin', process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-role, x-company-id');
    response.headers.set('Access-Control-Max-Age', '86400');
  }
  
  // Add cache control for sensitive routes
  if (request.nextUrl.pathname.includes('/admin') || 
      request.nextUrl.pathname.includes('/manager') ||
      request.nextUrl.pathname.includes('/api/')) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
  }
  
  return response;
}

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function rateLimitMiddleware(request: NextRequest): NextResponse | null {
  const ip = request.ip || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const limit = SECURITY_CONFIG.RATE_LIMITS.API_REQUESTS_PER_MINUTE;
  
  const key = `${ip}:${Math.floor(now / windowMs)}`;
  const current = rateLimitStore.get(key) || { count: 0, resetTime: now + windowMs };
  
  if (current.count >= limit) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { 
        status: 429,
        headers: {
          'Retry-After': Math.ceil((current.resetTime - now) / 1000).toString(),
          'X-RateLimit-Limit': limit.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': current.resetTime.toString()
        }
      }
    );
  }
  
  current.count++;
  rateLimitStore.set(key, current);
  
  // Clean up old entries
  if (Math.random() < 0.01) { // 1% chance to clean up
    for (const [k, v] of rateLimitStore.entries()) {
      if (v.resetTime < now) {
        rateLimitStore.delete(k);
      }
    }
  }
  
  return null; // Continue processing
}

// Request validation middleware
export function validateRequestMiddleware(request: NextRequest): NextResponse | null {
  // Check request size
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength) > 10 * 1024 * 1024) { // 10MB limit
    return NextResponse.json(
      { error: 'Request too large' },
      { status: 413 }
    );
  }
  
  // Validate Content-Type for POST/PUT requests
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    const contentType = request.headers.get('content-type');
    if (!contentType || (!contentType.includes('application/json') && !contentType.includes('multipart/form-data'))) {
      return NextResponse.json(
        { error: 'Invalid content type' },
        { status: 400 }
      );
    }
  }
  
  // Check for suspicious patterns in URL
  const url = request.nextUrl.pathname + request.nextUrl.search;
  if (SecurityUtils.containsBlockedPattern(url)) {
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
  
  return null; // Continue processing
}

export default {
  securityMiddleware,
  rateLimitMiddleware,
  validateRequestMiddleware
};