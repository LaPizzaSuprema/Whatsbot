import axios from 'axios';
import { config } from '../utils/config';

interface FactResponse {
  fact: string;
}

// Fallback facts si la API no funciona
const fallbackFacts = [
  '🌍 El punto más profundo del océano es la Fosa de las Marianas: 11,034 metros. Más profundo que el Everest es alto.',
  '🐝 Las abejas pueden reconocer rostros humanos usando el mismo proceso que nosotros.',
  '🌙 La Luna se aleja de la Tierra aproximadamente 3.8 cm cada año.',
  '🦑 Los pulpos tienen tres corazones y sangre azul.',
  '🌟 Hay más estrellas en el universo que granos de arena en todas las playas de la Tierra.',
  '🐧 Los pingüinos pueden saltar hasta 2 metros de altura fuera del agua.',
  '🧠 El cerebro humano genera aproximadamente 50,000 pensamientos al día.',
  '🦋 Las mariposas pueden saborear con sus patas.',
  '🌈 Un arcoíris es en realidad un círculo completo, pero solo vemos la mitad desde el suelo.',
  '🐘 Los elefantes son los únicos mamíferos que no pueden saltar.',
  '⚡ Un rayo es 5 veces más caliente que la superficie del Sol.',
  '🌊 El océano produce más del 50% del oxígeno del planeta.',
  '🦒 Las jirafas tienen la misma cantidad de vértebras en el cuello que los humanos: 7.',
  '🌸 La miel nunca se echa a perder. Se ha encontrado miel de 3000 años en tumbas egipcias y aún era comestible.',
  '🐱 Los gatos tienen 32 músculos en cada oreja.',
  '🌋 Hay más volcanes en Venus que en cualquier otro planeta del sistema solar.',
  '🦈 Los tiburones han existido más tiempo que los árboles (450 millones vs 350 millones de años).',
  '🎵 La canción "Happy Birthday" genera más de $2 millones en regalías cada año.',
  '🐌 Un caracol puede dormir hasta 3 años seguidos.',
  '☀️ La luz del Sol tarda 8 minutos y 20 segundos en llegar a la Tierra.',
];

export async function getRandomFact(): Promise<string> {
  // Si tenemos API key, intentar usar la API
  if (config.factsApiKey) {
    try {
      const response = await axios.get<FactResponse[]>(
        'https://api.api-ninjas.com/v1/facts?limit=1',
        {
          headers: { 'X-Api-Key': config.factsApiKey },
          timeout: 5000,
        }
      );

      if (response.data && response.data[0]?.fact) {
        return `🤓 *Dato curioso del día:*\n\n${response.data[0].fact}`;
      }
    } catch (error) {
      console.log('⚠️ API de facts falló, usando fallback');
    }
  }

  // Fallback: usar facts locales
  const randomFact =
    fallbackFacts[Math.floor(Math.random() * fallbackFacts.length)];

  return `🤓 *Dato curioso del día:*\n\n${randomFact}`;
}

// API alternativa: uselessfacts.jsph.pl (gratis, sin API key)
export async function getUselessFact(): Promise<string> {
  try {
    const response = await axios.get(
      'https://uselessfacts.jsph.pl/random.json?language=en',
      { timeout: 5000 }
    );

    if (response.data?.text) {
      return `🤓 *Dato random:*\n\n${response.data.text}`;
    }
  } catch (error) {
    console.log('⚠️ UselessFacts API falló');
  }

  // Si falla, usar fallback
  return getRandomFact();
}
