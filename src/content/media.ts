import axios from 'axios';
import { config } from '../utils/config';

interface GiphyResponse {
  data: {
    images: {
      original: {
        url: string;
      };
    };
  };
}

interface UnsplashResponse {
  urls: {
    regular: string;
  };
  description: string | null;
  alt_description: string | null;
}

// Categorías cute para GIFs
const cuteGifSearchTerms = [
  'cute cat',
  'cute dog',
  'baby animals',
  'love',
  'heart',
  'hug',
  'kiss',
  'cute couple',
  'romantic',
  'adorable',
  'kawaii',
  'wholesome',
  'puppy',
  'kitten',
  'bunny',
];

// Fallback GIFs - Usando URLs directas de repositorios de GitHub
// Estos son archivos MP4 pequeños que WhatsApp acepta mejor
const fallbackGifs = [
  'https://github.com/Anmol-Baranwal/Cool-GIFs-For-GitHub/assets/74038190/2c0eef4b-7b75-42bd-9722-4bea97a2d532', // Heart
  'https://github.com/Anmol-Baranwal/Cool-GIFs-For-GitHub/assets/74038190/29fd6286-4e7b-4d6c-818f-c4765d5e39a9', // Cute
  'https://github.com/Anmol-Baranwal/Cool-GIFs-For-GitHub/assets/74038190/b3fef2db-e671-4610-bb84-1d65533dc5fb', // Love
  'https://user-images.githubusercontent.com/74038190/216122041-518ac897-8d92-4c6b-9b3f-ca01dcaf38ee.png', // Fire heart
  'https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif', // Hearts
  'https://user-images.githubusercontent.com/74038190/212284115-f47cd8ff-2ffb-4b04-b5bf-4d1c14c0247f.gif', // Love animation
  'https://user-images.githubusercontent.com/74038190/212748830-4c709398-a386-4761-84d7-9e10b98fbe6e.gif', // Romantic
  'https://user-images.githubusercontent.com/74038190/212750996-938b257b-266c-45a7-9af7-655341c0f58b.gif', // Cute hearts
];

export async function getRandomGif(): Promise<string> {
  // Si tenemos API key de Giphy
  if (config.giphyApiKey) {
    try {
      const randomTerm =
        cuteGifSearchTerms[
          Math.floor(Math.random() * cuteGifSearchTerms.length)
        ];

      const response = await axios.get<GiphyResponse>(
        'https://api.giphy.com/v1/gifs/random',
        {
          params: {
            api_key: config.giphyApiKey,
            tag: randomTerm,
            rating: 'g', // Solo contenido familiar
          },
          timeout: 5000,
        }
      );

      if (response.data?.data?.images?.original?.url) {
        return response.data.data.images.original.url;
      }
    } catch (error) {
      console.log('⚠️ Giphy API falló, usando fallback');
    }
  }

  // Fallback: GIF random de la lista
  return fallbackGifs[Math.floor(Math.random() * fallbackGifs.length)];
}

// Tenor API (alternativa gratuita a Giphy)
export async function getTenorGif(): Promise<string> {
  try {
    const randomTerm =
      cuteGifSearchTerms[
        Math.floor(Math.random() * cuteGifSearchTerms.length)
      ];

    // Tenor tiene una API key pública de demostración
    const response = await axios.get(
      'https://tenor.googleapis.com/v2/search',
      {
        params: {
          q: randomTerm,
          key: 'AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ', // Demo key
          limit: 10,
          contentfilter: 'high',
        },
        timeout: 5000,
      }
    );

    if (response.data?.results?.length > 0) {
      const randomIndex = Math.floor(
        Math.random() * response.data.results.length
      );
      // Usar MP4 en lugar de GIF - mejor compatibilidad con WhatsApp
      const result = response.data.results[randomIndex];
      return result.media_formats.mp4?.url || result.media_formats.gif.url;
    }
  } catch (error) {
    console.log('⚠️ Tenor API falló');
  }

  return getRandomGif();
}

// Categorías cute para imágenes
const cuteImageSearchTerms = [
  'cute animals',
  'nature',
  'flowers',
  'sunset',
  'hearts',
  'love',
  'sky',
  'stars',
  'puppies',
  'kittens',
];

// Fallback images (URLs de Unsplash públicas)
const fallbackImages = [
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800', // Cute puppy
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800', // Cat
  'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=800', // Cute cat
  'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=800', // Flower
  'https://images.unsplash.com/photo-1470813740244-df37b8c1edcb?w=800', // Nature
];

export async function getRandomImage(): Promise<string> {
  // Si tenemos API key de Unsplash
  if (config.unsplashAccessKey) {
    try {
      const randomTerm =
        cuteImageSearchTerms[
          Math.floor(Math.random() * cuteImageSearchTerms.length)
        ];

      const response = await axios.get<UnsplashResponse>(
        'https://api.unsplash.com/photos/random',
        {
          params: {
            query: randomTerm,
            orientation: 'landscape',
          },
          headers: {
            Authorization: `Client-ID ${config.unsplashAccessKey}`,
          },
          timeout: 5000,
        }
      );

      if (response.data?.urls?.regular) {
        return response.data.urls.regular;
      }
    } catch (error) {
      console.log('⚠️ Unsplash API falló, usando fallback');
    }
  }

  // Fallback: imagen random de la lista
  return fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
}
