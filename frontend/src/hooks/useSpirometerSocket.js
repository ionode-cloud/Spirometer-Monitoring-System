import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || '';
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (API_URL ? API_URL.replace(/\/api\/?$/, '') : 'http://localhost:5000');

export function useSpirometerSocket(token, onNewReading, onStatusChange) {
  const [socketStatus, setSocketStatus] = useState('disconnected');
  const onNewReadingRef = useRef(onNewReading);
  const onStatusChangeRef = useRef(onStatusChange);

  useEffect(() => {
    onNewReadingRef.current = onNewReading;
  }, [onNewReading]);

  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);

  useEffect(() => {
    if (!token) {
      setSocketStatus('disconnected');
      return undefined;
    }

    let socket = null;
    // Defer connection by one tick so React StrictMode's dev unmount/remount
    // does not abort an in-flight WebSocket handshake.
    const connectTimer = setTimeout(() => {
      socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['polling', 'websocket'],
        rememberUpgrade: false,
        timeout: 20000,
        withCredentials: true,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });

      socket.on('connect', () => {
        setSocketStatus('connected');
      });

      socket.on('spirometer:connected', () => {
        setSocketStatus('connected');
      });

      socket.on('disconnect', () => {
        setSocketStatus('disconnected');
      });

      socket.on('connect_error', () => {
        if (!socket?.connected) {
          setSocketStatus('error');
        }
      });

      socket.on('spirometer:newReading', (payload) => {
        if (typeof onNewReadingRef.current === 'function') {
          onNewReadingRef.current(payload);
        }
      });

      socket.on('spirometer:monitoringStatus', (payload) => {
        if (typeof onStatusChangeRef.current === 'function') {
          onStatusChangeRef.current(payload);
        }
      });
    }, 0);

    return () => {
      clearTimeout(connectTimer);
      if (socket) {
        socket.disconnect();
      }
    };
  }, [token]);

  return { socketStatus };
}
