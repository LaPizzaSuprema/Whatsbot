import { readFileSync } from 'fs';
import { join } from 'path';

interface AsciiArt {
  id: number;
  art: string;
  description: string;
  category: string;
}

interface AsciiData {
  arts: AsciiArt[];
}

const dataPath = join(__dirname, '../../data/ascii_art.json');
let usedArtIds: Set<number> = new Set();

function loadAsciiArts(): AsciiArt[] {
  try {
    const data = readFileSync(dataPath, 'utf-8');
    const asciiData: AsciiData = JSON.parse(data);
    return asciiData.arts;
  } catch (error) {
    console.error('Error loading ASCII art:', error);
    return [];
  }
}

export function getRandomAsciiArt(): string | null {
  const arts = loadAsciiArts();

  if (arts.length === 0) {
    return null;
  }

  // Reset if all arts have been used
  if (usedArtIds.size >= arts.length) {
    usedArtIds.clear();
  }

  // Filter available arts
  const availableArts = arts.filter(art => !usedArtIds.has(art.id));

  if (availableArts.length === 0) {
    usedArtIds.clear();
    return getRandomAsciiArt();
  }

  // Select random art
  const randomIndex = Math.floor(Math.random() * availableArts.length);
  const selectedArt = availableArts[randomIndex];
  usedArtIds.add(selectedArt.id);

  // Return formatted ASCII art
  return `${selectedArt.art}`;
}

export function getAsciiArtByCategory(category: string): string | null {
  const arts = loadAsciiArts();
  const matchingArts = arts.filter(art =>
    art.category.toLowerCase() === category.toLowerCase()
  );

  if (matchingArts.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * matchingArts.length);
  const selectedArt = matchingArts[randomIndex];

  return `${selectedArt.art}`;
}

export function resetAsciiTracking(): void {
  usedArtIds.clear();
}
