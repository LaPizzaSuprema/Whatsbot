import { Request, Response } from 'express';
import { ApiResponse, MessageSchedule, MessageHistory, QuickSendRequest } from '../../shared/types';

/**
 * Controller para operaciones de mensajes
 */
export class MessageController {
  async getSchedule(req: Request, res: Response): Promise<void> {
    try {
      // TODO: Obtener schedule real del bot
      const mockSchedule: MessageSchedule[] = [
        { id: 1, time: '18:07', type: 'story', timestamp: Date.now() + 3600000 },
        { id: 2, time: '18:38', type: 'phrase', timestamp: Date.now() + 5400000 },
        { id: 3, time: '20:46', type: 'fact', timestamp: Date.now() + 9000000 },
      ];

      const response: ApiResponse<MessageSchedule[]> = {
        success: true,
        data: mockSchedule,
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

  async getHistory(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 50;

      // TODO: Obtener historial real desde logs/database
      const mockHistory: MessageHistory[] = [
        {
          id: 1,
          type: 'phrase',
          content: 'Te amo mi cielo ❤️',
          success: true,
          timestamp: Date.now() - 7200000,
        },
        {
          id: 2,
          type: 'russian',
          content: 'Я люблю тебя 💕',
          success: true,
          timestamp: Date.now() - 3600000,
        },
      ];

      const response: ApiResponse<MessageHistory[]> = {
        success: true,
        data: mockHistory.slice(0, limit),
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

  async sendNow(req: Request, res: Response): Promise<void> {
    try {
      const request: QuickSendRequest = req.body;

      // TODO: Enviar mensaje real a través del bot
      console.log('📤 Enviando mensaje inmediato:', request);

      const response: ApiResponse = {
        success: true,
        message: `Mensaje tipo '${request.type || 'random'}' enviado exitosamente`,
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
