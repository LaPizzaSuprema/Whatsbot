import { readFileSync } from 'fs';
import { join } from 'path';

interface SleepMessage {
  id: number;
  text: string;
  category: string;
}

interface SleepData {
  goodnight: SleepMessage[];
  checkup: SleepMessage[];
  goodmorning: SleepMessage[];
}

const dataPath = join(__dirname, '../../data/sleep_messages.json');
let usedGoodNightIds: Set<number> = new Set();
let usedCheckupIds: Set<number> = new Set();
let usedGoodMorningIds: Set<number> = new Set();

function loadSleepMessages(): SleepData {
  try {
    const data = readFileSync(dataPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading sleep messages:', error);
    return {
      goodnight: [],
      checkup: [],
      goodmorning: [],
    };
  }
}

/**
 * Obtiene un mensaje de buenas noches aleatorio
 */
export function getGoodNightMessage(): string | null {
  const sleepData = loadSleepMessages();
  const messages = sleepData.goodnight;

  if (messages.length === 0) {
    return null;
  }

  // Reset if all messages have been used
  if (usedGoodNightIds.size >= messages.length) {
    usedGoodNightIds.clear();
  }

  // Filter available messages
  const availableMessages = messages.filter(msg => !usedGoodNightIds.has(msg.id));

  if (availableMessages.length === 0) {
    usedGoodNightIds.clear();
    return getGoodNightMessage();
  }

  // Select random message
  const randomIndex = Math.floor(Math.random() * availableMessages.length);
  const selectedMessage = availableMessages[randomIndex];
  usedGoodNightIds.add(selectedMessage.id);

  return selectedMessage.text;
}

/**
 * Obtiene un mensaje de verificación de sueño aleatorio
 */
export function getSleepCheckMessage(): string | null {
  const sleepData = loadSleepMessages();
  const messages = sleepData.checkup;

  if (messages.length === 0) {
    return null;
  }

  // Reset if all messages have been used
  if (usedCheckupIds.size >= messages.length) {
    usedCheckupIds.clear();
  }

  // Filter available messages
  const availableMessages = messages.filter(msg => !usedCheckupIds.has(msg.id));

  if (availableMessages.length === 0) {
    usedCheckupIds.clear();
    return getSleepCheckMessage();
  }

  // Select random message
  const randomIndex = Math.floor(Math.random() * availableMessages.length);
  const selectedMessage = availableMessages[randomIndex];
  usedCheckupIds.add(selectedMessage.id);

  return selectedMessage.text;
}

/**
 * Obtiene un mensaje de buenos días aleatorio
 */
export function getGoodMorningMessage(): string | null {
  const sleepData = loadSleepMessages();
  const messages = sleepData.goodmorning;

  if (messages.length === 0) {
    return null;
  }

  // Reset if all messages have been used
  if (usedGoodMorningIds.size >= messages.length) {
    usedGoodMorningIds.clear();
  }

  // Filter available messages
  const availableMessages = messages.filter(msg => !usedGoodMorningIds.has(msg.id));

  if (availableMessages.length === 0) {
    usedGoodMorningIds.clear();
    return getGoodMorningMessage();
  }

  // Select random message
  const randomIndex = Math.floor(Math.random() * availableMessages.length);
  const selectedMessage = availableMessages[randomIndex];
  usedGoodMorningIds.add(selectedMessage.id);

  return selectedMessage.text;
}

/**
 * Resetea el tracking de todos los mensajes de sueño
 */
export function resetSleepTracking(): void {
  usedGoodNightIds.clear();
  usedCheckupIds.clear();
  usedGoodMorningIds.clear();
}
