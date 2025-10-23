import axios, { AxiosInstance } from 'axios';
import type { ApiResponse, BotStatus, Stats, MessageSchedule, MessageHistory, BotConfig, QuickSendRequest } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Bot endpoints
  async getBotStatus(): Promise<BotStatus> {
    const response = await this.client.get<ApiResponse<BotStatus>>('/api/bot/status');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get bot status');
    }
    return response.data.data!;
  }

  async startBot(): Promise<void> {
    const response = await this.client.post<ApiResponse>('/api/bot/start');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to start bot');
    }
  }

  async stopBot(): Promise<void> {
    const response = await this.client.post<ApiResponse>('/api/bot/stop');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to stop bot');
    }
  }

  async restartBot(): Promise<void> {
    const response = await this.client.post<ApiResponse>('/api/bot/restart');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to restart bot');
    }
  }

  async reconnectWhatsApp(): Promise<void> {
    const response = await this.client.post<ApiResponse>('/api/bot/reconnect');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to reconnect WhatsApp');
    }
  }

  // Messages endpoints
  async getMessageSchedule(): Promise<MessageSchedule[]> {
    const response = await this.client.get<ApiResponse<MessageSchedule[]>>('/api/messages/schedule');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get message schedule');
    }
    return response.data.data!;
  }

  async getMessageHistory(limit: number = 50): Promise<MessageHistory[]> {
    const response = await this.client.get<ApiResponse<MessageHistory[]>>(`/api/messages/history?limit=${limit}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get message history');
    }
    return response.data.data!;
  }

  async sendMessage(request: QuickSendRequest): Promise<void> {
    const response = await this.client.post<ApiResponse>('/api/messages/send', request);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to send message');
    }
  }

  // Stats endpoints
  async getStats(): Promise<Stats> {
    const response = await this.client.get<ApiResponse<Stats>>('/api/stats');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get stats');
    }
    return response.data.data!;
  }

  async getStatsByType(): Promise<Record<string, number>> {
    const response = await this.client.get<ApiResponse<Record<string, number>>>('/api/stats/by-type');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get stats by type');
    }
    return response.data.data!;
  }

  async getActivity(days: number = 7): Promise<Record<string, number>> {
    const response = await this.client.get<ApiResponse<Record<string, number>>>(`/api/stats/activity?days=${days}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get activity');
    }
    return response.data.data!;
  }

  // Config endpoints
  async getConfig(): Promise<BotConfig> {
    const response = await this.client.get<ApiResponse<BotConfig>>('/api/config');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get config');
    }
    return response.data.data!;
  }

  async updateConfig(config: Partial<BotConfig>): Promise<void> {
    const response = await this.client.put<ApiResponse>('/api/config', config);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to update config');
    }
  }
}

export const api = new ApiClient();
