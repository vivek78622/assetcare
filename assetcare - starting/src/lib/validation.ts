// Input validation utilities to prevent XSS and injection attacks

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
};

export const validateString = (input: string, maxLength = 255): string => {
  if (!input || typeof input !== 'string') return '';
  return input.trim().substring(0, maxLength);
};

export const validateAlphanumeric = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  return input.replace(/[^a-zA-Z0-9\s-_]/g, '').trim();
};

export const validateId = (id: string): boolean => {
  return /^[a-zA-Z0-9_-]+$/.test(id) && id.length <= 50;
};

export const validateUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

// Validate and sanitize user input for safe database storage
export const sanitizeUserInput = (input: any): any => {
  if (typeof input === 'string') {
    return input
      .replace(/[<>\"'&]/g, (char) => {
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
  }
  
  if (Array.isArray(input)) {
    return input.map(sanitizeUserInput);
  }
  
  if (input && typeof input === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeUserInput(value);
    }
    return sanitized;
  }
  
  return input;
};