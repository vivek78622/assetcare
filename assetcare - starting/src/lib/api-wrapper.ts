import { handleApiError, createError } from './error-handler';
import { NextRequest, NextResponse } from 'next/server';

export const withErrorHandling = (handler: Function) => {
  return async (request: NextRequest, ...args: any[]) => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
};

export const validateRequest = (request: NextRequest, requiredFields: string[]) => {
  const body = request.body;
  if (!body) {
    throw createError.badRequest('Request body is required');
  }
  
  // Additional validation logic here
  return true;
};