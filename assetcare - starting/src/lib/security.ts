import SECURITY_CONFIG, { SecurityUtils } from './securityConfig';
import { InputSanitizer } from './sanitizer';
import path from 'path';

// Security utilities for input sanitization
export const sanitizeForLog = (input: unknown): string => {
  if (typeof input !== 'string') return '[non-string]';
  return input
    .replace(/[\r\n\t]/g, '_')
    .replace(/[\x00-\x1f\x7f-\x9f]/g, '')
    .replace(/[<>"'&\\]/g, (char) => {
      const entities: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;',
        '\\': '&#92;'
      };
      return entities[char] || char;
    })
    .substring(0, 100);
};

export const sanitizeForDisplay = InputSanitizer.sanitizeForDisplay;

export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/[<>"'&]/g, (char) => {
      const entities: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;'
      };
      return entities[char] || char;
    })
    .trim();
};

// Enhanced XSS protection for HTML output
export const sanitizeHtml = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/[<>"'&]/g, (char) => {
      const entities: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;'
      };
      return entities[char] || char;
    })
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
    .trim();
};

// Sanitize for JSON output to prevent XSS in API responses
export const sanitizeForJson = (obj: any): any => {
  if (typeof obj === 'string') {
    return sanitizeHtml(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForJson);
  }
  if (obj && typeof obj === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeForJson(value);
    }
    return sanitized;
  }
  return obj;
};

export const validateRole = (role: any): role is 'admin' | 'manager' | 'worker' => {
  return typeof role === 'string' && ['admin', 'manager', 'worker'].includes(role);
};

// Enhanced input validation
export const validateId = (id: any): boolean => {
  if (typeof id !== 'string') return false;
  if (id.length > SECURITY_CONFIG.INPUT_LIMITS.MAX_ID_LENGTH) return false;
  return SECURITY_CONFIG.VALIDATION_PATTERNS.ID.test(id);
};

export const validateEmail = (email: any): boolean => {
  if (typeof email !== 'string') return false;
  if (email.length > SECURITY_CONFIG.INPUT_LIMITS.MAX_EMAIL_LENGTH) return false;
  return SECURITY_CONFIG.VALIDATION_PATTERNS.EMAIL.test(email);
};

export const validateFileName = (filename: any): boolean => {
  if (typeof filename !== 'string') return false;
  if (filename.length > SECURITY_CONFIG.INPUT_LIMITS.MAX_FILENAME_LENGTH) return false;
  if (SecurityUtils.containsBlockedPattern(filename)) return false;
  return SECURITY_CONFIG.VALIDATION_PATTERNS.FILENAME.test(filename) && !filename.includes('..');
};

// Path traversal protection
export const sanitizePath = (inputPath: string): string => {
  if (!inputPath || typeof inputPath !== 'string') return '';
  const basename = path.basename(inputPath);
  return basename
    .replace(/[<>:"|?*]/g, '')
    .substring(0, SECURITY_CONFIG.INPUT_LIMITS.MAX_PATH_LENGTH);
};

export const isValidPath = (inputPath: string, allowedDir?: string): boolean => {
  if (!inputPath || typeof inputPath !== 'string') return false;
  if (inputPath.length > SECURITY_CONFIG.INPUT_LIMITS.MAX_PATH_LENGTH) return false;
  if (SecurityUtils.containsBlockedPattern(inputPath)) return false;
  if (inputPath.includes('..')) return false;
  
  if (allowedDir) {
    const resolvedPath = path.resolve(allowedDir, inputPath);
    const resolvedAllowedDir = path.resolve(allowedDir);
    return resolvedPath.startsWith(resolvedAllowedDir);
  }
  
  return true;
};

// Enhanced user input sanitization
export const sanitizeUserInput = (input: any): any => {
  if (typeof input === 'string') {
    if (input.length > SECURITY_CONFIG.INPUT_LIMITS.MAX_STRING_LENGTH) {
      input = input.substring(0, SECURITY_CONFIG.INPUT_LIMITS.MAX_STRING_LENGTH);
    }
    if (SecurityUtils.containsBlockedPattern(input)) {
      return '[BLOCKED_CONTENT]';
    }
    return sanitizeHtml(input);
  }
  if (Array.isArray(input)) {
    if (input.length > SECURITY_CONFIG.INPUT_LIMITS.MAX_ARRAY_SIZE) {
      input = input.slice(0, SECURITY_CONFIG.INPUT_LIMITS.MAX_ARRAY_SIZE);
    }
    return input.map(sanitizeUserInput);
  }
  if (input && typeof input === 'object') {
    const sanitized: any = {};
    const allowedKeys = ['id', 'name', 'email', 'role', 'companyId', 'taskName', 'equipment', 'category', 'priority', 'status', 'progress', 'assignedTo', 'dueDate', 'remarks', 'description', 'templateId', 'tools', 'safetyInstructions', 'attachments', 'firstName', 'lastName', 'title', 'value', 'type', 'message', 'data', 'metadata', 'createdAt', 'updatedAt'];
    for (const [key, value] of Object.entries(input)) {
      if (typeof key === 'string' && (allowedKeys.includes(key) || /^[a-zA-Z][a-zA-Z0-9_]{0,49}$/.test(key))) {
        sanitized[key] = sanitizeUserInput(value);
      }
    }
    return sanitized;
  }
  return input;
};

// Safe logging function
export const safeLog = (level: 'info' | 'warn' | 'error', message: string, data?: any) => {
  const sanitizedMessage = sanitizeForLog(message);
  let sanitizedData = '';
  
  if (data) {
    const dataString = typeof data === 'string' ? data : JSON.stringify(data);
    // Redact sensitive information
    if (SecurityUtils.containsSensitiveData(dataString)) {
      sanitizedData = '[SENSITIVE_DATA_REDACTED]';
    } else {
      sanitizedData = sanitizeForLog(dataString);
    }
  }
  
  const timestamp = new Date().toISOString();
  
  switch (level) {
    case 'info':
      console.info(`[${timestamp}] [INFO] ${sanitizedMessage}`, sanitizedData);
      break;
    case 'warn':
      console.warn(`[${timestamp}] [WARN] ${sanitizedMessage}`, sanitizedData);
      break;
    case 'error':
      console.error(`[${timestamp}] [ERROR] ${sanitizedMessage}`, sanitizedData);
      break;
  }
};

// Additional validation functions
export const validateUrl = (url: any): boolean => {
  if (typeof url !== 'string') return false;
  return SECURITY_CONFIG.VALIDATION_PATTERNS.URL.test(url);
};

export const validatePhone = (phone: any): boolean => {
  if (typeof phone !== 'string') return false;
  return SECURITY_CONFIG.VALIDATION_PATTERNS.PHONE.test(phone);
};

export const validateSafeString = (str: any): boolean => {
  if (typeof str !== 'string') return false;
  if (str.length > SECURITY_CONFIG.INPUT_LIMITS.MAX_STRING_LENGTH) return false;
  if (SecurityUtils.containsBlockedPattern(str)) return false;
  return SECURITY_CONFIG.VALIDATION_PATTERNS.SAFE_STRING.test(str);
};

// File upload validation
export const validateFileUpload = SecurityUtils.validateFileUpload;

// Authorization helper for API routes
export const verifyUserCompanyAccess = async (userUid: string, companyId: string): Promise<boolean> => {
  if (!userUid || !companyId) return false;
  
  try {
    const { doc, getDoc } = await import('firebase/firestore');
    const { db } = await import('./firebase');
    
    const userDoc = await getDoc(doc(db, 'users', userUid));
    if (!userDoc.exists()) return false;
    
    const userData = userDoc.data();
    return userData.companyId === companyId;
  } catch (error) {
    safeLog('error', 'Authorization check failed', error);
    return false;
  }
};

// Export security config for use in other modules
export { SECURITY_CONFIG, SecurityUtils };