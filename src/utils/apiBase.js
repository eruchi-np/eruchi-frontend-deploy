const configured = String(import.meta.env.VITE_API_BASE_URL || '').trim();

/**
 * Preview hosts call /api on themselves. Vercel forwards that to the API,
 * so the login cookie stays on the preview host.
 * eruchi.com.np keeps VITE_API_BASE_URL.
 */
export const API_BASE_URL = (() => {
  if (typeof window !== 'undefined' && /(^|\.)vercel\.app$/i.test(window.location.hostname)) {
    return '/api';
  }
  return configured || 'http://localhost:5000/api';
})();
