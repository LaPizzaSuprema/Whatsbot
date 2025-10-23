/**
 * Tipos compartidos entre bot, API y dashboard
 */

export interface BotStatus {
  isRunning: boolean;
  isConnected: boolean;
  uptime: number; // segundos
  startedAt: number; // timestamp
  lastError?: string;
}

export interface MessageSchedule {
  id: number;
  time: string; // HH:MM format
  type: string;
  timestamp: number;
}

export interface MessageHistory {
  id: number;
  type: string;
  content: string;
  success: boolean;
  timestamp: number;
  error?: string;
}

export interface Stats {
  totalMessages: number;
  successRate: number;
  messagesByType: Record<string, number>;
  uptime: number;
  likaStatus: 'AWAKE' | 'ASLEEP' | 'CHECKING' | 'UNKNOWN';
}

export interface BotConfig {
  targetPhone: string;
  minMessagesPerDay: number;
  maxMessagesPerDay: number;
  startHour: number;
  endHour: number;
  sleepStartHour: number;
  sleepEndHour: number;
  inactivityCheckHours: number;
  lastSeenThreshold: number;
}

export interface QuickSendRequest {
  type?: string;
  content?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface LogEntry {
  timestamp: number;
  level: 'info' | 'error' | 'success' | 'warning';
  message: string;
  details?: any;
}
