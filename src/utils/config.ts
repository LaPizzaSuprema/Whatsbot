import dotenv from 'dotenv';
import path from 'path';

// Cargar variables de entorno
dotenv.config();

export interface BotConfig {
  targetPhone: string;
  minMessagesPerDay: number;
  maxMessagesPerDay: number;
  startHour: number;
  endHour: number;
  factsApiKey?: string;
  giphyApiKey?: string;
  unsplashAccessKey?: string;
  girlfriendName: string;
  girlfriendNickname: string;
  girlfriendBirthday: string;
  yourBirthday: string;
  anniversaryDate: string;
  // Sleep detection config
  sleepStartHour: number;
  sleepEndHour: number;
  inactivityCheckHours: number;
  lastSeenThreshold: number;
}

export const config: BotConfig = {
  targetPhone: process.env.TARGET_PHONE || '',
  minMessagesPerDay: parseInt(process.env.MIN_MESSAGES_PER_DAY || '4'),
  maxMessagesPerDay: parseInt(process.env.MAX_MESSAGES_PER_DAY || '6'),
  startHour: parseInt(process.env.START_HOUR || '9'),
  endHour: parseInt(process.env.END_HOUR || '23'),
  factsApiKey: process.env.FACTS_API_KEY,
  giphyApiKey: process.env.GIPHY_API_KEY,
  unsplashAccessKey: process.env.UNSPLASH_ACCESS_KEY,
  girlfriendName: process.env.GIRLFRIEND_NAME || 'love',
  girlfriendNickname: process.env.GIRLFRIEND_NICKNAME || 'baby',
  girlfriendBirthday: process.env.GIRLFRIEND_BIRTHDAY || '',
  yourBirthday: process.env.YOUR_BIRTHDAY || '',
  anniversaryDate: process.env.ANNIVERSARY_DATE || '',
  sleepStartHour: parseInt(process.env.SLEEP_START_HOUR || '2'),
  sleepEndHour: parseInt(process.env.SLEEP_END_HOUR || '10'),
  inactivityCheckHours: parseInt(process.env.INACTIVITY_CHECK_HOURS || '3'),
  lastSeenThreshold: parseInt(process.env.LAST_SEEN_THRESHOLD || '30'),
};

// Paths
export const paths = {
  authInfo: path.join(__dirname, '../../auth_info'),
  data: path.join(__dirname, '../../data'),
  phrases: path.join(__dirname, '../../data/phrases.json'),
  stories: path.join(__dirname, '../../data/stories.json'),
  songs: path.join(__dirname, '../../data/songs.json'),
  russian: path.join(__dirname, '../../data/russian_phrases.json'),
  cultural: path.join(__dirname, '../../data/cultural_facts.json'),
  ascii: path.join(__dirname, '../../data/ascii_art.json'),
  sentLog: path.join(__dirname, '../../data/sent_log.json'),
};

// Validación básica
export function validateConfig(): void {
  if (!config.targetPhone) {
    throw new Error('TARGET_PHONE no está configurado en .env');
  }

  if (config.targetPhone.length < 10) {
    throw new Error('TARGET_PHONE debe tener al menos 10 dígitos');
  }

  console.log('✅ Configuración validada correctamente');
  console.log(`📱 Número objetivo: ${config.targetPhone}`);
  console.log(`📨 Mensajes por día: ${config.minMessagesPerDay}-${config.maxMessagesPerDay}`);
  console.log(`⏰ Horario: ${config.startHour}:00 - ${config.endHour}:00`);
}
