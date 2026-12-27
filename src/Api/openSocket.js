import { WS_URL } from './config';

// The backend reads the login token from the WebSocket subprotocol list.
// Example: openSocket(`/ws/notification/${userId}/`)
export const openSocket = (path) =>
  new WebSocket(`${WS_URL}${path}`, ['access_token', localStorage.getItem('access') || '']);
