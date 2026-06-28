import { io } from 'socket.io-client';
import { SOCKET_URL } from './api/config';

export function createSocketConnection() {
  return io(SOCKET_URL, {
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
}
