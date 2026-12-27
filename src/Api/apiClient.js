// Shared axios instance. Import this instead of 'axios' for backend calls:
// it adds the login token and renews it once when the backend answers 401.
import axios from 'axios';
import { API_URL } from './config';
import { announceLocalCode } from '../utils/localCode';

export const SESSION_EXPIRED_EVENT = 'worknest:session-expired';

// Signed-out endpoints: an old token must not be sent, or it would block the login itself.
const PUBLIC_PATHS = [
  'token/', 'token/refresh/', 'cand_register/', 'candidatelogin/', 'auth/candidate/',
  'Emplogin/', 'employer/register/', 'auth/employer/', 'admin/login/',
  'forgot_pass/', 'verify-otp/', 'reset_password/', 'resend-otp/',
].map((path) => `/api/account/${path}`);

const apiClient = axios.create();

const needsToken = (config) => {
  const url = axios.getUri(config);
  if (!url.startsWith(`${API_URL}/`)) return false; // never send the token to other sites
  return !PUBLIC_PATHS.includes(url.slice(API_URL.length).split('?')[0]);
};

const requestNewToken = async (failedToken) => {
  // Another request or browser tab may already have renewed it.
  const current = localStorage.getItem('access');
  if (current && current !== failedToken) return current;

  const refresh = localStorage.getItem('refresh');
  if (!refresh) return null;
  try {
    const { data } = await axios.post(`${API_URL}/api/account/token/refresh/`, { refresh });
    localStorage.setItem('access', data.access);
    if (data.refresh) localStorage.setItem('refresh', data.refresh);
    return data.access;
  } catch (error) {
    // Only a rejected refresh token ends the session; a network failure does not.
    if (error.response?.status === 401) {
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return null;
  }
};

let pending = null;

// Refresh tokens work only once, so callers and browser tabs must take turns.
export const refreshAccessToken = (failedToken = localStorage.getItem('access')) => {
  if (!pending) {
    const run = () => requestNewToken(failedToken);
    pending = (navigator.locks ? navigator.locks.request('worknest-token-refresh', run) : run())
      .finally(() => { pending = null; });
  }
  return pending;
};

apiClient.interceptors.request.use((config) => {
  if (!needsToken(config)) return config;
  const token = localStorage.getItem('access');
  // Pages may pass a token they read before it was renewed; the stored one wins.
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  else config.headers.delete('Authorization');
  config.sentToken = token;
  return config;
});

apiClient.interceptors.response.use(announceLocalCode, async (error) => {
  const { config, response } = error;
  if (response?.status !== 401 || !config?.sentToken || config.isRetry) throw error;
  const token = await refreshAccessToken(config.sentToken);
  // With the session gone, public pages still load; private ones return 401 again.
  if (!token && localStorage.getItem('access')) throw error;
  return apiClient.request({ ...config, isRetry: true });
});

export default apiClient;
