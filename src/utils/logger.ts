import fs from 'fs/promises';
import { paths } from './config';
import { SentMessage } from '../types';

interface SentLog {
  messages: SentMessage[];
  lastReset: string | null;
  usedPhraseIds: number[];
  usedStoryIds: number[];
}

/**
 * Registra un mensaje enviado en el log
 */
export async function logMessage(
  type: string,
  content: string,
  success: boolean,
  error?: any
): Promise<void> {
  try {
    // Leer log actual
    const logContent = await fs.readFile(paths.sentLog, 'utf-8');
    const sentLog: SentLog = JSON.parse(logContent);

    // Crear entrada de mensaje
    const message: SentMessage = {
      type: type as any,
      content: content.substring(0, 100), // Guardar solo primeros 100 chars
      timestamp: Date.now(),
      success,
      error: error ? String(error) : undefined,
    };

    // Agregar al log
    sentLog.messages.push(message);

    // Mantener solo últimos 100 mensajes
    if (sentLog.messages.length > 100) {
      sentLog.messages = sentLog.messages.slice(-100);
    }

    // Guardar
    await fs.writeFile(paths.sentLog, JSON.stringify(sentLog, null, 2));
  } catch (error) {
    console.error('Error guardando en log:', error);
  }
}

/**
 * Obtiene estadísticas del log
 */
export async function getStats(): Promise<{
  totalMessages: number;
  successRate: number;
  messagesByType: Record<string, number>;
}> {
  try {
    const logContent = await fs.readFile(paths.sentLog, 'utf-8');
    const sentLog: SentLog = JSON.parse(logContent);

    const totalMessages = sentLog.messages.length;
    const successfulMessages = sentLog.messages.filter((m) => m.success).length;
    const successRate =
      totalMessages > 0 ? (successfulMessages / totalMessages) * 100 : 0;

    const messagesByType: Record<string, number> = {};
    sentLog.messages.forEach((msg) => {
      messagesByType[msg.type] = (messagesByType[msg.type] || 0) + 1;
    });

    return {
      totalMessages,
      successRate,
      messagesByType,
    };
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    return {
      totalMessages: 0,
      successRate: 0,
      messagesByType: {},
    };
  }
}

/**
 * Resetea el log (útil para empezar de nuevo)
 */
export async function resetLog(): Promise<void> {
  const freshLog: SentLog = {
    messages: [],
    lastReset: new Date().toISOString(),
    usedPhraseIds: [],
    usedStoryIds: [],
  };

  await fs.writeFile(paths.sentLog, JSON.stringify(freshLog, null, 2));
  console.log('✅ Log reseteado exitosamente');
}
