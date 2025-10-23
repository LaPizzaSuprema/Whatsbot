export interface Message {
  type: 'phrase' | 'fact' | 'story' | 'gif' | 'image';
  content: string;
  metadata?: {
    source?: string;
    category?: string;
    url?: string;
  };
}

export interface SentMessage extends Message {
  timestamp: number;
  success: boolean;
  error?: string;
}

export interface Phrase {
  id: number;
  text: string;
  category: 'romantic' | 'cute' | 'funny' | 'sweet';
}

export interface Story {
  id: number;
  title: string;
  content: string;
  category: 'short' | 'anecdote' | 'tale';
}

export interface ContentProvider {
  getRandomPhrase(): Promise<string>;
  getRandomFact(): Promise<string>;
  getRandomStory(): Promise<string>;
  getRandomGif(): Promise<string>;
  getRandomImage(): Promise<string>;
}
