// Comprehensive input sanitization utilities
export class InputSanitizer {
  // Sanitize HTML content
  static sanitizeHtml(input: string): string {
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
      .replace(/<object[^>]*>.*?<\/object>/gi, '')
      .replace(/<embed[^>]*>/gi, '')
      .trim();
  }

  // Sanitize for display (removes all HTML)
  static sanitizeForDisplay(input: string): string {
    if (!input || typeof input !== 'string') return '';
    return input.replace(/[<>"'&]/g, (char) => {
      const entities: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;'
      };
      return entities[char] || char;
    });
  }

  // Sanitize for logging
  static sanitizeForLog(input: unknown): string {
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
  }

  // Sanitize user input recursively
  static sanitizeUserInput(input: any): any {
    if (typeof input === 'string') {
      return this.sanitizeForDisplay(input).trim();
    }
    if (Array.isArray(input)) {
      return input.map(item => this.sanitizeUserInput(item));
    }
    if (input && typeof input === 'object') {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(input)) {
        sanitized[key] = this.sanitizeUserInput(value);
      }
      return sanitized;
    }
    return input;
  }

  // Validate and sanitize file paths
  static sanitizePath(inputPath: string): string {
    if (!inputPath || typeof inputPath !== 'string') return '';
    return inputPath
      .replace(/\.\./g, '')
      .replace(/[<>:"|?*]/g, '')
      .replace(/^[\/\\]+/, '')
      .replace(/[\/\\]+$/, '')
      .substring(0, 255);
  }

  // Safe logging function
  static safeLog(level: 'info' | 'warn' | 'error', message: string, data?: any) {
    const sanitizedMessage = this.sanitizeForLog(message);
    let sanitizedData = '';
    
    if (data) {
      const dataString = typeof data === 'string' ? data : JSON.stringify(data);
      // Check for sensitive data patterns
      if (/password|token|secret|key|credential|auth|session/gi.test(dataString)) {
        sanitizedData = '[SENSITIVE_DATA_REDACTED]';
      } else {
        sanitizedData = this.sanitizeForLog(dataString);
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
  }
}