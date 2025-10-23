import { readFileSync } from 'fs';
import { join } from 'path';

interface Song {
  id: number;
  title: string;
  lyrics: string;
  artist: string;
  youtube: string;
}

interface SongsData {
  songs: Song[];
}

const dataPath = join(__dirname, '../../data/songs.json');
let usedSongIds: Set<number> = new Set();

function loadSongs(): Song[] {
  try {
    const data = readFileSync(dataPath, 'utf-8');
    const songsData: SongsData = JSON.parse(data);
    return songsData.songs;
  } catch (error) {
    console.error('Error loading songs:', error);
    return [];
  }
}

export function getRandomSong(): string | null {
  const songs = loadSongs();

  if (songs.length === 0) {
    return null;
  }

  // Reset if all songs have been used
  if (usedSongIds.size >= songs.length) {
    usedSongIds.clear();
  }

  // Filter available songs
  const availableSongs = songs.filter(song => !usedSongIds.has(song.id));

  if (availableSongs.length === 0) {
    usedSongIds.clear();
    return getRandomSong();
  }

  // Select random song
  const randomIndex = Math.floor(Math.random() * availableSongs.length);
  const selectedSong = availableSongs[randomIndex];
  usedSongIds.add(selectedSong.id);

  // Format message with song lyrics and link
  return `🎵 *${selectedSong.title}*\n\n${selectedSong.lyrics}\n\n🔗 Listen: ${selectedSong.youtube}`;
}

export function getSongByArtist(artist: string): string | null {
  const songs = loadSongs();
  const matchingSongs = songs.filter(song =>
    song.artist.toLowerCase().includes(artist.toLowerCase())
  );

  if (matchingSongs.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * matchingSongs.length);
  const selectedSong = matchingSongs[randomIndex];

  return `🎵 *${selectedSong.title}*\n\n${selectedSong.lyrics}\n\n🔗 Listen: ${selectedSong.youtube}`;
}

export function resetSongTracking(): void {
  usedSongIds.clear();
}
