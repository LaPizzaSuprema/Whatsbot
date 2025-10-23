import fs from 'fs/promises';
import { paths } from '../utils/config';
import { Story } from '../types';

interface StoriesData {
  stories: Story[];
}

interface SentLog {
  messages: any[];
  lastReset: string | null;
  usedPhraseIds: number[];
  usedStoryIds: number[];
}

export async function getRandomStory(): Promise<string> {
  try {
    // Leer archivo de historias
    const storiesContent = await fs.readFile(paths.stories, 'utf-8');
    const storiesData: StoriesData = JSON.parse(storiesContent);

    // Leer log de mensajes enviados
    const logContent = await fs.readFile(paths.sentLog, 'utf-8');
    const sentLog: SentLog = JSON.parse(logContent);

    // Filtrar historias que no se han usado
    const availableStories = storiesData.stories.filter(
      (s) => !sentLog.usedStoryIds.includes(s.id)
    );

    // Si ya se usaron todas, resetear
    if (availableStories.length === 0) {
      console.log('🔄 Todas las historias fueron usadas, reseteando...');
      sentLog.usedStoryIds = [];
      await fs.writeFile(paths.sentLog, JSON.stringify(sentLog, null, 2));
      return getRandomStory(); // Recursión
    }

    // Seleccionar una historia random
    const randomStory =
      availableStories[Math.floor(Math.random() * availableStories.length)];

    // Marcar como usada
    sentLog.usedStoryIds.push(randomStory.id);
    await fs.writeFile(paths.sentLog, JSON.stringify(sentLog, null, 2));

    // Formatear con título
    return `✨ *${randomStory.title}* ✨\n\n${randomStory.content}`;
  } catch (error) {
    console.error('Error obteniendo historia:', error);
    return '✨ En un universo de infinitas posibilidades, elegí amarte a ti ✨';
  }
}

export async function getStoriesByCategory(
  category: 'short' | 'anecdote' | 'tale'
): Promise<Story[]> {
  try {
    const content = await fs.readFile(paths.stories, 'utf-8');
    const data: StoriesData = JSON.parse(content);

    return data.stories.filter((s) => s.category === category);
  } catch (error) {
    console.error('Error obteniendo historias por categoría:', error);
    return [];
  }
}
