import { readFileSync } from 'fs';
import { join } from 'path';

interface CulturalFact {
  id: number;
  text: string;
  category: string;
  type: string;
}

interface CulturalData {
  facts: CulturalFact[];
}

const dataPath = join(__dirname, '../../data/cultural_facts.json');
let usedFactIds: Set<number> = new Set();

function loadCulturalFacts(): CulturalFact[] {
  try {
    const data = readFileSync(dataPath, 'utf-8');
    const culturalData: CulturalData = JSON.parse(data);
    return culturalData.facts;
  } catch (error) {
    console.error('Error loading cultural facts:', error);
    return [];
  }
}

export function getRandomCulturalFact(): string | null {
  const facts = loadCulturalFacts();

  if (facts.length === 0) {
    return null;
  }

  // Reset if all facts have been used
  if (usedFactIds.size >= facts.length) {
    usedFactIds.clear();
  }

  // Filter available facts
  const availableFacts = facts.filter(fact => !usedFactIds.has(fact.id));

  if (availableFacts.length === 0) {
    usedFactIds.clear();
    return getRandomCulturalFact();
  }

  // Select random fact
  const randomIndex = Math.floor(Math.random() * availableFacts.length);
  const selectedFact = availableFacts[randomIndex];
  usedFactIds.add(selectedFact.id);

  return `📚 *Cultural Connection*\n\n${selectedFact.text}`;
}

export function getCulturalFactByCategory(category: string): string | null {
  const facts = loadCulturalFacts();
  const matchingFacts = facts.filter(fact =>
    fact.category.toLowerCase() === category.toLowerCase()
  );

  if (matchingFacts.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * matchingFacts.length);
  const selectedFact = matchingFacts[randomIndex];

  return `📚 *Cultural Connection*\n\n${selectedFact.text}`;
}

export function getCulturalFactByType(type: string): string | null {
  const facts = loadCulturalFacts();
  const matchingFacts = facts.filter(fact =>
    fact.type.toLowerCase() === type.toLowerCase()
  );

  if (matchingFacts.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * matchingFacts.length);
  const selectedFact = matchingFacts[randomIndex];

  return `📚 *Cultural Connection*\n\n${selectedFact.text}`;
}

export function resetCulturalTracking(): void {
  usedFactIds.clear();
}
