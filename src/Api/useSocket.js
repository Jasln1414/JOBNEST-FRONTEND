import { useCallback, useEffect, useRef, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { refreshAccessToken } from './apiClient';
import { openSocket } from './openSocket';

const readToken = () => {
  try {
    return jwtDecode(localStorage.getItem('access'));
  } catch {
    return null;
  }
};

// The account id inside the login token, which is what the backend checks.
export const currentUserId = () => readToken()?.user_id ?? null;

// A live connection that signs in, renews an expired login and reconnects by itself.
// status: 'connecting' | 'open' | 'reconnecting'
export const useSocket = (path, onMessage) => {
  const [status, setStatus] = useState('connecting');
  const socketRef = useRef(null);
  const handlerRef = useRef(onMessage);
  handlerRef.current = onMessage;

  useEffect(() => {
    if (!path) return undefined;
    let stopped = false;
    let attempt = 0;
    let timer;

    const connect = async () => {
      const token = readToken();
      if (token && token.exp * 1000 < Date.now() + 5000) {
        await refreshAccessToken(localStorage.getItem('access'));
      }
      if (stopped || !localStorage.getItem('access')) return;

      const socket = openSocket(path);
      socketRef.current = socket;
      socket.onopen = () => {
        attempt = 0;
        setStatus('open');
      };
      socket.onmessage = (event) => handlerRef.current(JSON.parse(event.data));
      socket.onclose = () => {
        if (stopped) return;
        setStatus('reconnecting');
        timer = setTimeout(connect, Math.min(1000 * 2 ** attempt, 30000));
        attempt += 1;
      };
    };

    setStatus('connecting');
    connect();
    return () => {
      stopped = true;
      clearTimeout(timer);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [path]);

  const send = useCallback((data) => {
    if (socketRef.current?.readyState !== WebSocket.OPEN) return false;
    socketRef.current.send(JSON.stringify(data));
    return true;
  }, []);

  return { status, send };
};
