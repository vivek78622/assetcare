import { NextResponse } from 'next/server';

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: any;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const handleApiError = (error: unknown): NextResponse => {
  // Log error for monitoring
  console.error('API Error:', error);

  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode }
    );
  }

  if (error instanceof Error) {
    // Don't expose internal errors in production
    const message = process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : error.message;
    
    return NextResponse.json(
      { error: message, code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { error: 'Unknown error occurred', code: 'UNKNOWN_ERROR' },
    { status: 500 }
  );
};

export const createError = {
  badRequest: (message: string) => new AppError(message, 400, 'BAD_REQUEST'),
  unauthorized: (message: string = 'Unauthorized') => new AppError(message, 401, 'UNAUTHORIZED'),
  forbidden: (message: string = 'Forbidden') => new AppError(message, 403, 'FORBIDDEN'),
  notFound: (message: string = 'Not found') => new AppError(message, 404, 'NOT_FOUND'),
  rateLimit: (message: string = 'Too many requests') => new AppError(message, 429, 'RATE_LIMIT'),
  internal: (message: string = 'Internal server error') => new AppError(message, 500, 'INTERNAL_ERROR')
};