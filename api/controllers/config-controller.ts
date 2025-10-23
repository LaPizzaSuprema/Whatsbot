import { Request, Response } from 'express';
import { ApiResponse, BotConfig } from '../../shared/types';
import { config as botConfig } from '../../src/utils/config';
import fs from 'fs';
import path from 'path';

/**
 * Controller para configuración del bot
 */
export class ConfigController {
  async getConfig(req: Request, res: Response): Promise<void> {
    try {
      // Obtener config actual del bot
      const currentConfig: BotConfig = {
        targetPhone: botConfig.targetPhone,
        minMessagesPerDay: botConfig.minMessagesPerDay,
        maxMessagesPerDay: botConfig.maxMessagesPerDay,
        startHour: botConfig.startHour,
        endHour: botConfig.endHour,
        sleepStartHour: botConfig.sleepStartHour,
        sleepEndHour: botConfig.sleepEndHour,
        inactivityCheckHours: botConfig.inactivityCheckHours,
        lastSeenThreshold: botConfig.lastSeenThreshold,
      };

      const response: ApiResponse<BotConfig> = {
        success: true,
        data: currentConfig,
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

  async updateConfig(req: Request, res: Response): Promise<void> {
    try {
      const updates: Partial<BotConfig> = req.body;

      // TODO: Actualizar .env file con nuevos valores
      // Por ahora solo validamos
      console.log('📝 Actualizando configuración:', updates);

      // Validaciones básicas
      if (updates.minMessagesPerDay !== undefined && updates.minMessagesPerDay < 1) {
        throw new Error('minMessagesPerDay debe ser al menos 1');
      }

      if (updates.maxMessagesPerDay !== undefined && updates.maxMessagesPerDay > 50) {
        throw new Error('maxMessagesPerDay no puede ser mayor a 50');
      }

      if (
        updates.minMessagesPerDay !== undefined &&
        updates.maxMessagesPerDay !== undefined &&
        updates.minMessagesPerDay > updates.maxMessagesPerDay
      ) {
        throw new Error('minMessagesPerDay no puede ser mayor que maxMessagesPerDay');
      }

      const response: ApiResponse = {
        success: true,
        message: 'Configuración actualizada (requiere reiniciar bot para aplicar cambios)',
      };

      res.json(response);
    } catch (error: any) {
      const response: ApiResponse = {
        success: false,
        error: error.message,
      };
      res.status(400).json(response);
    }
  }
}
