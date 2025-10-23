import { io, Socket } from 'socket.io-client';
import type { LogEntry } from '../types';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';

class SocketClient {
  private socket: Socket | null = null;
  private logCallbacks: ((log: LogEntry) => void)[] = [];

  connect(): void {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ WebSocket disconnected');
    });

    this.socket.on('log', (logEntry: LogEntry) => {
      this.logCallbacks.forEach((callback) => callback(logEntry));
    });

    this.socket.on('logs-cleared', () => {
      console.log('🧹 Logs cleared');
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  onLog(callback: (log: LogEntry) => void): () => void {
    this.logCallbacks.push(callback);

    // Return unsubscribe function
    return () => {
      this.logCallbacks = this.logCallbacks.filter((cb) => cb !== callback);
    };
  }

  ping(): void {
    if (this.socket) {
      this.socket.emit('ping');
      this.socket.once('pong', (data: { timestamp: number }) => {
        const latency = Date.now() - data.timestamp;
        console.log(`🏓 Pong! Latency: ${latency}ms`);
      });
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketClient = new SocketClient();
