// Simple in-memory rate limiter
const requests = new Map<string, { count: number; resetTime: number }>();

export const rateLimit = (
  identifier: string,
  maxRequests: number = 100,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): { success: boolean; remaining: number; resetTime: number } => {
  const now = Date.now();
  const key = identifier;
  
  const record = requests.get(key);
  
  if (!record || now > record.resetTime) {
    // New window or expired
    requests.set(key, { count: 1, resetTime: now + windowMs });
    return { success: true, remaining: maxRequests - 1, resetTime: now + windowMs };
  }
  
  if (record.count >= maxRequests) {
    return { success: false, remaining: 0, resetTime: record.resetTime };
  }
  
  record.count++;
  return { success: true, remaining: maxRequests - record.count, resetTime: record.resetTime };
};

export const strictRateLimit = (identifier: string) => 
  rateLimit(identifier, 5, 60 * 1000); // 5 requests per minute

export const authRateLimit = (identifier: string) => 
  rateLimit(identifier, 10, 15 * 60 * 1000); // 10 auth attempts per 15 minutes