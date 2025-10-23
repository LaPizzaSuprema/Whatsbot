import { readFileSync } from 'fs';
import { join } from 'path';

interface RussianPhrase {
  id: number;
  russian: string;
  transliteration: string;
  english: string;
  category: string;
}

interface RussianData {
  phrases: RussianPhrase[];
}

const dataPath = join(__dirname, '../../data/russian_phrases.json');
let usedPhraseIds: Set<number> = new Set();

function loadRussianPhrases(): RussianPhrase[] {
  try {
    const data = readFileSync(dataPath, 'utf-8');
    const russianData: RussianData = JSON.parse(data);
    return russianData.phrases;
  } catch (error) {
    console.error('Error loading Russian phrases:', error);
    return [];
  }
}

export function getRandomRussianPhrase(): string | null {
  const phrases = loadRussianPhrases();

  if (phrases.length === 0) {
    return null;
  }

  // Reset if all phrases have been used
  if (usedPhraseIds.size >= phrases.length) {
    usedPhraseIds.clear();
  }

  // Filter available phrases
  const availablePhrases = phrases.filter(phrase => !usedPhraseIds.has(phrase.id));

  if (availablePhrases.length === 0) {
    usedPhraseIds.clear();
    return getRandomRussianPhrase();
  }

  // Select random phrase
  const randomIndex = Math.floor(Math.random() * availablePhrases.length);
  const selectedPhrase = availablePhrases[randomIndex];
  usedPhraseIds.add(selectedPhrase.id);

  // Format message with Russian, transliteration, and English
  return `🇷🇺 *Russian Love Note*\n\n${selectedPhrase.russian}\n\n📝 _(${selectedPhrase.transliteration})_\n\n💕 ${selectedPhrase.english}`;
}

export function getRussianPhraseByCategory(category: string): string | null {
  const phrases = loadRussianPhrases();
  const matchingPhrases = phrases.filter(phrase =>
    phrase.category.toLowerCase() === category.toLowerCase()
  );

  if (matchingPhrases.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * matchingPhrases.length);
  const selectedPhrase = matchingPhrases[randomIndex];

  return `🇷🇺 *Russian Love Note*\n\n${selectedPhrase.russian}\n\n📝 _(${selectedPhrase.transliteration})_\n\n💕 ${selectedPhrase.english}`;
}

export function resetRussianTracking(): void {
  usedPhraseIds.clear();
}
