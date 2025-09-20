import { useState, useEffect } from 'react';

export const useCSRF = () => {
  const [csrfToken, setCsrfToken] = useState<string>('');

  useEffect(() => {
    // Get CSRF token from cookie
    const getCsrfToken = () => {
      const cookies = document.cookie.split(';');
      const csrfCookie = cookies.find(cookie => cookie.trim().startsWith('csrf-token='));
      return csrfCookie ? csrfCookie.split('=')[1] : '';
    };

    setCsrfToken(getCsrfToken());
  }, []);

  const getHeaders = () => ({
    'x-csrf-token': csrfToken,
    'Content-Type': 'application/json'
  });

  return { csrfToken, getHeaders };
};