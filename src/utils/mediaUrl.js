import { API_URL } from '../Api/config';

// Full address of an uploaded file; the backend sends paths such as /media/x.png.
const mediaUrl = (path, fallback = '') => {
  if (!path) return fallback;
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};

export default mediaUrl;
