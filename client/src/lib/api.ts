// Centralized API configuration
// Uses environment variables for deployment flexibility

const getApiUrl = () => {
  // In browser, use NEXT_PUBLIC_API_URL or fallback to localhost for dev
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  }
  // Server-side (SSR) - use same env var
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
};

export const API_URL = getApiUrl();
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

