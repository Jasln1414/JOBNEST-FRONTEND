// The backend address lives here only. Set VITE_API_BASEURL in .env to change it.
export const API_URL = (import.meta.env.VITE_API_BASEURL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

// http -> ws, https -> wss
export const WS_URL = API_URL.replace(/^http/, 'ws');

export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '197566497634-sq61a6un669r6v0kki3rp006kcgglnu9.apps.googleusercontent.com';
