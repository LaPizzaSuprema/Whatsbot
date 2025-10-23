import { Server as SocketIO } from 'socket.io';
import { LogEntry } from '../../shared/types';

export class LogService {
  private io: SocketIO;
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Guardar últimos 1000 logs en memoria

  constructor(io: SocketIO) {
    this.io = io;
  }

  /**
   * Emite un log y lo guarda en memoria
   */
  public log(
    level: 'info' | 'error' | 'success' | 'warning',
    message: string,
    details?: any
  ): void {
    const logEntry: LogEntry = {
      timestamp: Date.now(),
      level,
      message,
      details,
    };

    // Guardar en memoria
    this.logs.push(logEntry);

    // Limitar tamaño del array
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Emitir por WebSocket
    this.io.emit('log', logEntry);

    // Console log con emoji
    const emoji = {
      info: 'ℹ️',
      error: '❌',
      success: '✅',
      warning: '⚠️',
    }[level];

    console.log(`${emoji} [API] ${message}`);
    if (details) {
      console.log('   Details:', details);
    }
  }

  /**
   * Obtiene los últimos N logs
   */
  public getRecent(count: number = 50): LogEntry[] {
    return this.logs.slice(-count);
  }

  /**
   * Limpia todos los logs
   */
  public clear(): void {
    this.logs = [];
    this.io.emit('logs-cleared');
  }
}
