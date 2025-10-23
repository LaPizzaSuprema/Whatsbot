import fs from 'fs/promises';
import { paths } from '../utils/config';
import { Phrase } from '../types';

interface PhrasesData {
  phrases: Phrase[];
}

interface SentLog {
  messages: any[];
  lastReset: string | null;
  usedPhraseIds: number[];
  usedStoryIds: number[];
}

export async function getRandomPhrase(): Promise<string> {
  try {
    // Leer archivo de frases
    const phrasesContent = await fs.readFile(paths.phrases, 'utf-8');
    const phrasesData: PhrasesData = JSON.parse(phrasesContent);

    // Leer log de mensajes enviados
    const logContent = await fs.readFile(paths.sentLog, 'utf-8');
    const sentLog: SentLog = JSON.parse(logContent);

    // Filtrar frases que no se han usado
    const availablePhrases = phrasesData.phrases.filter(
      (p) => !sentLog.usedPhraseIds.includes(p.id)
    );

    // Si ya se usaron todas, resetear
    if (availablePhrases.length === 0) {
      console.log('🔄 Todas las frases fueron usadas, reseteando...');
      sentLog.usedPhraseIds = [];
      await fs.writeFile(paths.sentLog, JSON.stringify(sentLog, null, 2));
      return getRandomPhrase(); // Recursión para obtener una frase fresca
    }

    // Seleccionar una frase random
    const randomPhrase =
      availablePhrases[Math.floor(Math.random() * availablePhrases.length)];

    // Marcar como usada
    sentLog.usedPhraseIds.push(randomPhrase.id);
    await fs.writeFile(paths.sentLog, JSON.stringify(sentLog, null, 2));

    return randomPhrase.text;
  } catch (error) {
    console.error('Error obteniendo frase:', error);
    return '💕 Eres increíble y quiero que lo sepas 💕';
  }
}

export async function getPhrasesByCategory(
  category: 'romantic' | 'cute' | 'funny' | 'sweet'
): Promise<string[]> {
  try {
    const content = await fs.readFile(paths.phrases, 'utf-8');
    const data: PhrasesData = JSON.parse(content);

    return data.phrases
      .filter((p) => p.category === category)
      .map((p) => p.text);
  } catch (error) {
    console.error('Error obteniendo frases por categoría:', error);
    return [];
  }
}
