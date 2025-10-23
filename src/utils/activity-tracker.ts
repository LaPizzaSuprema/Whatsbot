import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { config } from './config';

export enum ActivityStatus {
  AWAKE = 'AWAKE',
  ASLEEP = 'ASLEEP',
  CHECKING = 'CHECKING', // Verificando si sigue dormida
  UNKNOWN = 'UNKNOWN',
}

export interface ActivityData {
  lastMessageReceived: number; // timestamp
  lastSeenOnline: number; // timestamp
  currentStatus: ActivityStatus;
  sleepStartTime?: number; // timestamp cuando empezó a dormir
  lastCheckTime?: number; // timestamp del último check
  checksCount: number; // cantidad de checks realizados
}

const activityLogPath = join(__dirname, '../../data/activity_log.json');

export class ActivityTracker {
  private activityData: ActivityData;

  constructor() {
    this.activityData = this.loadActivityData();
  }

  /**
   * Carga el log de actividad desde el archivo
   */
  private loadActivityData(): ActivityData {
    if (!existsSync(activityLogPath)) {
      const defaultData: ActivityData = {
        lastMessageReceived: Date.now(),
        lastSeenOnline: Date.now(),
        currentStatus: ActivityStatus.UNKNOWN,
        checksCount: 0,
      };
      this.saveActivityData(defaultData);
      return defaultData;
    }

    try {
      const data = readFileSync(activityLogPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error loading activity data:', error);
      return {
        lastMessageReceived: Date.now(),
        lastSeenOnline: Date.now(),
        currentStatus: ActivityStatus.UNKNOWN,
        checksCount: 0,
      };
    }
  }

  /**
   * Guarda el log de actividad en el archivo
   */
  private saveActivityData(data?: ActivityData): void {
    try {
      writeFileSync(
        activityLogPath,
        JSON.stringify(data || this.activityData, null, 2),
        'utf-8'
      );
    } catch (error) {
      console.error('Error saving activity data:', error);
    }
  }

  /**
   * Actualiza cuando se recibe un mensaje de ella
   */
  updateMessageReceived(): void {
    const now = Date.now();
    this.activityData.lastMessageReceived = now;
    this.activityData.lastSeenOnline = now;
    this.activityData.currentStatus = ActivityStatus.AWAKE;
    this.activityData.sleepStartTime = undefined;
    this.activityData.checksCount = 0;
    this.saveActivityData();
    console.log('📱 Mensaje recibido - Estado: DESPIERTA');
  }

  /**
   * Actualiza cuando se detecta presencia online
   */
  updateOnlineStatus(): void {
    const now = Date.now();
    this.activityData.lastSeenOnline = now;

    // Si estaba dormida y ahora está online, despertó
    if (this.activityData.currentStatus === ActivityStatus.ASLEEP ||
        this.activityData.currentStatus === ActivityStatus.CHECKING) {
      this.activityData.currentStatus = ActivityStatus.AWAKE;
      this.activityData.sleepStartTime = undefined;
      this.activityData.checksCount = 0;
      console.log('👀 Online detectado - Estado: DESPIERTA');
    }

    this.saveActivityData();
  }

  /**
   * Verifica el estado actual basado en horario + last seen
   */
  checkCurrentStatus(): ActivityStatus {
    const now = new Date();
    const currentHour = now.getHours();
    const minutesSinceLastSeen = (Date.now() - this.activityData.lastSeenOnline) / 1000 / 60;

    // Verificar si está en horario de sueño
    const isInSleepHours =
      (currentHour >= config.sleepStartHour) ||
      (currentHour < config.sleepEndHour);

    // Modo híbrido: Horario + Inactividad
    if (isInSleepHours && minutesSinceLastSeen > config.lastSeenThreshold) {
      // Está en horario de sueño Y no ha estado online recientemente
      if (this.activityData.currentStatus !== ActivityStatus.ASLEEP) {
        // Transición a dormida
        this.activityData.currentStatus = ActivityStatus.ASLEEP;
        this.activityData.sleepStartTime = Date.now();
        this.activityData.checksCount = 0;
        console.log(`😴 Estado cambiado a DORMIDA (horario: ${currentHour}h, last seen: ${minutesSinceLastSeen.toFixed(0)} min atrás)`);
        this.saveActivityData();
      }
      return ActivityStatus.ASLEEP;
    }

    // Si no está en horario de sueño O estuvo online recientemente
    if (this.activityData.currentStatus === ActivityStatus.ASLEEP ||
        this.activityData.currentStatus === ActivityStatus.CHECKING) {
      // Transición a despierta
      this.activityData.currentStatus = ActivityStatus.AWAKE;
      this.activityData.sleepStartTime = undefined;
      this.activityData.checksCount = 0;
      console.log('😊 Estado cambiado a DESPIERTA');
      this.saveActivityData();
    }

    return ActivityStatus.AWAKE;
  }

  /**
   * Verifica si debe hacer un check de sueño (después de 3-4 horas)
   */
  shouldDoSleepCheck(): boolean {
    if (this.activityData.currentStatus !== ActivityStatus.ASLEEP) {
      return false;
    }

    if (!this.activityData.sleepStartTime) {
      return false;
    }

    const hoursSleeping =
      (Date.now() - this.activityData.sleepStartTime) / 1000 / 60 / 60;

    // Si ha pasado el intervalo de check (3-4 horas)
    const hoursInterval = config.inactivityCheckHours;

    // Calcular cuándo debería ser el próximo check
    const nextCheckDue = hoursSleeping >= (this.activityData.checksCount + 1) * hoursInterval;

    if (nextCheckDue) {
      console.log(`⏰ Han pasado ${hoursSleeping.toFixed(1)} horas durmiendo - Enviando check`);
      return true;
    }

    return false;
  }

  /**
   * Registra que se hizo un check
   */
  recordSleepCheck(): void {
    this.activityData.checksCount++;
    this.activityData.lastCheckTime = Date.now();
    this.activityData.currentStatus = ActivityStatus.CHECKING;
    this.saveActivityData();
    console.log(`✅ Check de sueño #${this.activityData.checksCount} registrado`);
  }

  /**
   * Marca inicio de sueño manualmente
   */
  markAsAsleep(): void {
    this.activityData.currentStatus = ActivityStatus.ASLEEP;
    this.activityData.sleepStartTime = Date.now();
    this.activityData.checksCount = 0;
    this.saveActivityData();
    console.log('🌙 Marcada como DORMIDA manualmente');
  }

  /**
   * Obtiene el estado actual
   */
  getStatus(): ActivityStatus {
    return this.activityData.currentStatus;
  }

  /**
   * Obtiene datos de actividad
   */
  getActivityData(): ActivityData {
    return { ...this.activityData };
  }

  /**
   * Obtiene minutos desde último mensaje
   */
  getMinutesSinceLastMessage(): number {
    return (Date.now() - this.activityData.lastMessageReceived) / 1000 / 60;
  }

  /**
   * Obtiene minutos desde último online
   */
  getMinutesSinceLastSeen(): number {
    return (Date.now() - this.activityData.lastSeenOnline) / 1000 / 60;
  }
}
