import { WhatsAppBot } from './bot';
import { config } from './utils/config';
import { ActivityTracker, ActivityStatus } from './utils/activity-tracker';
import {
  getGoodNightMessage,
  getSleepCheckMessage,
  getGoodMorningMessage,
} from './content/sleep';
import { logMessage } from './utils/logger';
import cron from 'node-cron';

export class SleepManager {
  private bot: WhatsAppBot;
  private activityTracker: ActivityTracker;
  private checkInterval: NodeJS.Timeout | null = null;
  private isPaused: boolean = false;

  constructor(bot: WhatsAppBot) {
    this.bot = bot;
    this.activityTracker = new ActivityTracker();
  }

  /**
   * Inicia el sistema de monitoreo de sueño
   */
  start(): void {
    console.log('\n🌙 Iniciando Sleep Manager...');

    // Verificar estado cada 5 minutos
    this.checkInterval = setInterval(() => {
      this.monitorSleepStatus();
    }, 5 * 60 * 1000); // 5 minutos

    // Primera verificación inmediata
    this.monitorSleepStatus();

    console.log('✅ Sleep Manager activo\n');
  }

  /**
   * Detiene el sistema de monitoreo
   */
  stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    console.log('🛑 Sleep Manager detenido');
  }

  /**
   * Monitorea el estado de sueño y toma acciones
   */
  private async monitorSleepStatus(): Promise<void> {
    const currentStatus = this.activityTracker.checkCurrentStatus();
    const previousStatus = this.activityTracker.getStatus();

    // Transición de DESPIERTA → DORMIDA
    if (
      previousStatus === ActivityStatus.AWAKE &&
      currentStatus === ActivityStatus.ASLEEP
    ) {
      console.log('\n😴 Lika se fue a dormir - Enviando mensaje de buenas noches');
      await this.sendGoodNightMessage();
      this.pauseMessages();
    }

    // Transición de DORMIDA/CHECKING → DESPIERTA
    if (
      (previousStatus === ActivityStatus.ASLEEP ||
        previousStatus === ActivityStatus.CHECKING) &&
      currentStatus === ActivityStatus.AWAKE
    ) {
      console.log('\n😊 Lika despertó - Enviando mensaje de buenos días');
      await this.sendGoodMorningMessage();
      this.resumeMessages();
    }

    // Si está dormida, verificar si hay que hacer check
    if (currentStatus === ActivityStatus.ASLEEP) {
      if (this.activityTracker.shouldDoSleepCheck()) {
        console.log('\n⏰ Haciendo check de sueño...');
        await this.sendSleepCheckMessage();
      }
    }
  }

  /**
   * Envía mensaje de buenas noches
   */
  private async sendGoodNightMessage(): Promise<void> {
    try {
      const message = getGoodNightMessage();
      if (message) {
        await this.bot.sendMessage(config.targetPhone, message);
        await logMessage('goodnight', message, true);
        console.log('✅ Mensaje de buenas noches enviado');
      }
    } catch (error) {
      console.error('❌ Error enviando mensaje de buenas noches:', error);
      await logMessage('goodnight', '', false, error);
    }
  }

  /**
   * Envía mensaje de verificación de sueño
   */
  private async sendSleepCheckMessage(): Promise<void> {
    try {
      const message = getSleepCheckMessage();
      if (message) {
        await this.bot.sendMessage(config.targetPhone, message);
        await logMessage('sleep_check', message, true);
        this.activityTracker.recordSleepCheck();
        console.log('✅ Mensaje de verificación enviado');
      }
    } catch (error) {
      console.error('❌ Error enviando mensaje de verificación:', error);
      await logMessage('sleep_check', '', false, error);
    }
  }

  /**
   * Envía mensaje de buenos días
   */
  private async sendGoodMorningMessage(): Promise<void> {
    try {
      const message = getGoodMorningMessage();
      if (message) {
        await this.bot.sendMessage(config.targetPhone, message);
        await logMessage('goodmorning', message, true);
        console.log('✅ Mensaje de buenos días enviado');
      }
    } catch (error) {
      console.error('❌ Error enviando mensaje de buenos días:', error);
      await logMessage('goodmorning', '', false, error);
    }
  }

  /**
   * Pausa los mensajes normales del scheduler
   */
  private pauseMessages(): void {
    this.isPaused = true;
    console.log('⏸️ Mensajes normales PAUSADOS (Lika está durmiendo)');
  }

  /**
   * Reanuda los mensajes normales del scheduler
   */
  private resumeMessages(): void {
    this.isPaused = false;
    console.log('▶️ Mensajes normales REANUDADOS (Lika despertó)');
  }

  /**
   * Verifica si los mensajes están pausados
   */
  isMessagesPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Obtiene el Activity Tracker
   */
  getActivityTracker(): ActivityTracker {
    return this.activityTracker;
  }

  /**
   * Verifica el estado actual
   */
  getCurrentStatus(): ActivityStatus {
    return this.activityTracker.checkCurrentStatus();
  }

  /**
   * Fuerza actualización cuando se recibe mensaje
   */
  onMessageReceived(): void {
    this.activityTracker.updateMessageReceived();

    // Si estaba en pausa, reanudar
    if (this.isPaused) {
      this.resumeMessages();
    }
  }

  /**
   * Actualiza cuando detecta presencia online
   */
  onPresenceUpdate(): void {
    this.activityTracker.updateOnlineStatus();
  }
}
