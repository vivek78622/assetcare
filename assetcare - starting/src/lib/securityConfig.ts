// Security Configuration
export const SECURITY_CONFIG = {
  // Input validation limits
  INPUT_LIMITS: {
    MAX_STRING_LENGTH: 1000,
    MAX_FILENAME_LENGTH: 255,
    MAX_PATH_LENGTH: 500,
    MAX_EMAIL_LENGTH: 254,
    MAX_ID_LENGTH: 50,
    MAX_DESCRIPTION_LENGTH: 2000,
    MAX_ARRAY_SIZE: 100
  },

  // File upload restrictions
  FILE_UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx', '.xls', '.xlsx'],
    ALLOWED_MIME_TYPES: [
      'image/jpeg',
      'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]
  },

  // Rate limiting
  RATE_LIMITS: {
    API_REQUESTS_PER_MINUTE: 100,
    LOGIN_ATTEMPTS_PER_HOUR: 5,
    REPORT_GENERATION_PER_HOUR: 10
  },

  // Content Security Policy
  CSP_DIRECTIVES: {
    'default-src': ["'self'"],
    'script-src': ["'self'", 'https://apis.google.com'],
    'style-src': ["'self'", 'https://fonts.googleapis.com'],
    'font-src': ["'self'", 'https://fonts.gstatic.com'],
    'img-src': ["'self'", 'data:', 'https:'],
    'connect-src': ["'self'", 'https://api.firebase.com', 'https://*.firebaseio.com'],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
    'media-src': ["'self'"]
  },

  // Security headers
  SECURITY_HEADERS: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
  },

  // Regex patterns for validation
  VALIDATION_PATTERNS: {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    ID: /^[a-zA-Z0-9_-]{1,50}$/,
    FILENAME: /^[a-zA-Z0-9._-]{1,255}$/,
    SAFE_STRING: /^[a-zA-Z0-9\s._-]{1,1000}$/,
    PHONE: /^\+?[\d\s-()]{10,15}$/,
    URL: /^https?:\/\/[^\s<>"{}|\\^`[\]]+$/
  },

  // Blocked patterns (potential attacks)
  BLOCKED_PATTERNS: [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /\.\.\//g,
    /\.\.\\/g,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /<object[^>]*>.*?<\/object>/gi,
    /<embed[^>]*>/gi,
    /eval\s*\(/gi,
    /expression\s*\(/gi
  ],

  // Sensitive data patterns to redact from logs
  SENSITIVE_PATTERNS: [
    /password/gi,
    /token/gi,
    /secret/gi,
    /key/gi,
    /credential/gi,
    /auth/gi,
    /session/gi
  ]
};

// Security utility functions
export const SecurityUtils = {
  // Check if content contains blocked patterns
  containsBlockedPattern: (content: string): boolean => {
    return SECURITY_CONFIG.BLOCKED_PATTERNS.some(pattern => pattern.test(content));
  },

  // Check if content contains sensitive data
  containsSensitiveData: (content: string): boolean => {
    return SECURITY_CONFIG.SENSITIVE_PATTERNS.some(pattern => pattern.test(content));
  },

  // Generate CSP header value
  generateCSPHeader: (): string => {
    return Object.entries(SECURITY_CONFIG.CSP_DIRECTIVES)
      .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
      .join('; ');
  },

  // Validate file upload
  validateFileUpload: (file: { name: string; size: number; type: string }): { valid: boolean; error?: string } => {
    const { MAX_FILE_SIZE, ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES } = SECURITY_CONFIG.FILE_UPLOAD;
    
    if (file.size > MAX_FILE_SIZE) {
      return { valid: false, error: 'File size exceeds limit' };
    }
    
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return { valid: false, error: 'File type not allowed' };
    }
    
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return { valid: false, error: 'MIME type not allowed' };
    }
    
    return { valid: true };
  }
};

export default SECURITY_CONFIG;