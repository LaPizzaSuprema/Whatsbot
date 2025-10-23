import { Request, Response } from 'express';
import { ApiResponse, Stats } from '../../shared/types';

/**
 * Controller para estadísticas del bot
 */
export class StatsController {
  async getStats(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Obtener stats reales del bot
      const mockStats: Stats = {
        totalMessages: 6,
        successRate: 100.0,
        messagesByType: {
          phrase: 1,
          russian: 2,
          story: 1,
          gif: 2,
        },
        uptime: 3600, // 1 hora en segundos
        likaStatus: 'AWAKE',
      };

      const response: ApiResponse<Stats> = {
        success: true,
        data: mockStats,
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        error: error.message,
      };
      res.status(500).json(response);
    }
  }

  async getByType(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Obtener stats por tipo desde database
      const mockData = {
        phrase: 1,
        russian: 2,
        story: 1,
        gif: 2,
        fact: 0,
        image: 0,
        song: 0,
        cultural: 0,
        ascii: 0,
      };

      const response: ApiResponse<Record<string, number>> = {
        success: true,
        data: mockData,
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        error: error.message,
      };
      res.status(500).json(response);
    }
  }

  async getActivity(req: Request, res: Response): Promise<void> {
    try {
      const days = parseInt(req.query.days as string) || 7;

      // TODO: Obtener actividad por día desde database
      const mockActivity = {
        '2025-10-22': 6,
        '2025-10-21': 18,
        '2025-10-20': 18,
        '2025-10-19': 15,
        '2025-10-18': 18,
        '2025-10-17': 12,
        '2025-10-16': 18,
      };

      const response: ApiResponse<Record<string, number>> = {
        success: true,
        data: mockActivity,
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        error: error.message,
      };
      res.status(500).json(response);
    }
  }
}
