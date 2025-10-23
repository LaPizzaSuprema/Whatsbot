import cron from 'node-cron';
import { WhatsAppBot } from './bot';
import { config } from './utils/config';
import { getRandomPhrase } from './content/phrases';
import { getRandomStory } from './content/stories';
import { getRandomFact, getUselessFact } from './content/facts';
import { getRandomGif, getTenorGif, getRandomImage } from './content/media';
import { getRandomSong } from './content/songs';
import { getRandomRussianPhrase } from './content/russian';
import { getRandomCulturalFact } from './content/cultural';
import { getRandomAsciiArt } from './content/ascii';
import { logMessage } from './utils/logger';

export class MessageScheduler {
  private bot: WhatsAppBot;
  private scheduledTimes: Date[] = [];
  private messageTypes = [
    'phrase',
    'story',
    'fact',
    // 'gif', // TODO: GIFs deshabilitados temporalmente - WhatsApp detecta spam al enviar muchos
    'image',
    'song',
    'russian',
    'cultural',
    'ascii',
  ];
  private sleepManager: any = null; // Will be set by index.ts

  constructor(bot: WhatsAppBot) {
    this.bot = bot;
  }

  /**
   * Establece el SleepManager (llamado desde index.ts)
   */
  setSleepManager(sleepManager: any): void {
    this.sleepManager = sleepManager;
  }

  /**
   * Genera horarios aleatorios para enviar mensajes durante el día
   */
  private generateRandomTimes(): Date[] {
    const times: Date[] = [];
    const messagesCount =
      Math.floor(
        Math.random() *
          (config.maxMessagesPerDay - config.minMessagesPerDay + 1)
      ) + config.minMessagesPerDay;

    console.log(`📅 Programando ${messagesCount} mensajes para hoy`);

    const now = new Date();
    const startHour = config.startHour;
    const endHour = config.endHour;

    for (let i = 0; i < messagesCount; i++) {
      const randomHour =
        Math.floor(Math.random() * (endHour - startHour + 1)) + startHour;
      const randomMinute = Math.floor(Math.random() * 60);

      const scheduledTime = new Date(now);
      scheduledTime.setHours(randomHour, randomMinute, 0, 0);

      // Solo agregar si es tiempo futuro
      if (scheduledTime > now) {
        times.push(scheduledTime);
      }
    }

    // Ordenar por tiempo
    times.sort((a, b) => a.getTime() - b.getTime());

    return times;
  }

  /**
   * Selecciona un tipo de mensaje random (con pesos para variedad)
   */
  private getRandomMessageType(timeContext?: string): string {
    // Context-aware message types
    if (timeContext === 'morning') {
      const morningTypes = ['phrase', 'ascii', 'cultural', 'russian'];
      return morningTypes[Math.floor(Math.random() * morningTypes.length)];
    }

    if (timeContext === 'afternoon') {
      const afternoonTypes = ['fact', 'cultural', 'story', 'gif'];
      return afternoonTypes[Math.floor(Math.random() * afternoonTypes.length)];
    }

    if (timeContext === 'evening') {
      const eveningTypes = ['song', 'story', 'russian', 'phrase'];
      return eveningTypes[Math.floor(Math.random() * eveningTypes.length)];
    }

    if (timeContext === 'night') {
      const nightTypes = ['phrase', 'ascii', 'russian', 'song'];
      return nightTypes[Math.floor(Math.random() * nightTypes.length)];
    }

    // Pesos para variedad general
    const weightedTypes = [
      'phrase',
      'phrase',
      'phrase', // 21% frases
      'story', // 7% historias
      'fact',
      'fact', // 14% facts
      'gif',
      'gif', // 14% gifs
      'image', // 7% imágenes
      'song',
      'song', // 14% canciones
      'russian',
      'russian', // 14% ruso
      'cultural', // 7% cultural facts
      'ascii', // 7% ASCII art
    ];

    return weightedTypes[Math.floor(Math.random() * weightedTypes.length)];
  }

  /**
   * Envía un mensaje según el tipo
   */
  private async sendScheduledMessage(type: string): Promise<void> {
    // Verificar si los mensajes están pausados (Lika durmiendo)
    if (this.sleepManager && this.sleepManager.isMessagesPaused()) {
      console.log(`⏸️ Mensaje pausado (tipo: ${type}) - Lika está durmiendo`);
      return;
    }

    try {
      console.log(`\n📤 Enviando mensaje tipo: ${type}`);

      switch (type) {
        case 'phrase': {
          const phrase = await getRandomPhrase();
          await this.bot.sendMessage(config.targetPhone, phrase);
          await logMessage('phrase', phrase, true);
          break;
        }

        case 'story': {
          const story = await getRandomStory();
          await this.bot.sendMessage(config.targetPhone, story);
          await logMessage('story', story, true);
          break;
        }

        case 'fact': {
          // 50/50 entre API fact y useless fact
          const fact =
            Math.random() > 0.5
              ? await getRandomFact()
              : await getUselessFact();
          await this.bot.sendMessage(config.targetPhone, fact);
          await logMessage('fact', fact, true);
          break;
        }

        case 'gif': {
          // Intentar Tenor primero, fallback a Giphy
          const gifUrl =
            Math.random() > 0.5 ? await getTenorGif() : await getRandomGif();
          await this.bot.sendVideo(
            config.targetPhone,
            gifUrl,
            '💕 Esto me recordó a ti 💕'
          );
          await logMessage('gif', gifUrl, true);
          break;
        }

        case 'image': {
          const imageUrl = await getRandomImage();
          await this.bot.sendImage(
            config.targetPhone,
            imageUrl,
            '✨ Algo hermoso para ti ✨'
          );
          await logMessage('image', imageUrl, true);
          break;
        }

        case 'song': {
          const song = getRandomSong();
          if (song) {
            await this.bot.sendMessage(config.targetPhone, song);
            await logMessage('song', song, true);
          }
          break;
        }

        case 'russian': {
          const russian = getRandomRussianPhrase();
          if (russian) {
            await this.bot.sendMessage(config.targetPhone, russian);
            await logMessage('russian', russian, true);
          }
          break;
        }

        case 'cultural': {
          const cultural = getRandomCulturalFact();
          if (cultural) {
            await this.bot.sendMessage(config.targetPhone, cultural);
            await logMessage('cultural', cultural, true);
          }
          break;
        }

        case 'ascii': {
          const ascii = getRandomAsciiArt();
          if (ascii) {
            await this.bot.sendMessage(config.targetPhone, ascii);
            await logMessage('ascii', ascii, true);
          }
          break;
        }
      }

      console.log('✅ Mensaje enviado exitosamente');
    } catch (error) {
      console.error('❌ Error enviando mensaje programado:', error);
      await logMessage(type, '', false, error);
    }
  }

  /**
   * Obtiene el contexto de tiempo basado en la hora
   */
  private getTimeContext(hour: number): string {
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }

  /**
   * Programa un mensaje para una hora específica
   */
  private scheduleMessageAt(time: Date, type: string): void {
    const cronExpression = `${time.getMinutes()} ${time.getHours()} ${time.getDate()} ${
      time.getMonth() + 1
    } *`;

    const timeStr = time.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });

    console.log(`⏰ Mensaje tipo '${type}' programado para ${timeStr}`);

    cron.schedule(cronExpression, async () => {
      await this.sendScheduledMessage(type);
    });
  }

  /**
   * Inicia el scheduler
   */
  start(): void {
    console.log('\n🚀 Iniciando scheduler de mensajes...\n');

    // Generar horarios para hoy
    this.scheduledTimes = this.generateRandomTimes();

    if (this.scheduledTimes.length === 0) {
      console.log(
        '⚠️ No hay mensajes pendientes para hoy (ya pasó el horario de operación)'
      );
    }

    // Programar cada mensaje con contexto de tiempo
    this.scheduledTimes.forEach((time) => {
      const timeContext = this.getTimeContext(time.getHours());
      const messageType = this.getRandomMessageType(timeContext);
      this.scheduleMessageAt(time, messageType);
    });

    // Resetear y reprogramar a medianoche
    cron.schedule('0 0 * * *', () => {
      console.log('\n🌙 Medianoche - Reprogramando mensajes para nuevo día...');
      this.scheduledTimes = this.generateRandomTimes();

      this.scheduledTimes.forEach((time) => {
        const timeContext = this.getTimeContext(time.getHours());
        const messageType = this.getRandomMessageType(timeContext);
        this.scheduleMessageAt(time, messageType);
      });
    });

    console.log('\n✅ Scheduler iniciado exitosamente!\n');
    this.printSchedule();
  }

  /**
   * Muestra el schedule planeado
   */
  printSchedule(): void {
    if (this.scheduledTimes.length === 0) {
      console.log('📭 No hay mensajes programados para hoy\n');
      return;
    }

    console.log('📋 Mensajes programados para hoy:\n');
    this.scheduledTimes.forEach((time, index) => {
      const timeStr = time.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      });
      console.log(`   ${index + 1}. ${timeStr}`);
    });
    console.log('');
  }

  /**
   * Envía un mensaje de prueba inmediato
   */
  async sendTestMessage(): Promise<void> {
    console.log('\n🧪 Enviando mensaje de prueba...\n');
    await this.sendScheduledMessage(this.getRandomMessageType());
  }
}
