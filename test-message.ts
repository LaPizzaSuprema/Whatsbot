import { WhatsAppBot } from './src/bot';
import { config } from './src/utils/config';
import { getRandomPhrase } from './src/content/phrases';

async function sendTestMessage() {
  console.log('\n🧪 Enviando mensaje de prueba...\n');

  const bot = new WhatsAppBot();
  await bot.connect();

  // Esperar a que conecte
  await new Promise(resolve => setTimeout(resolve, 5000));

  // Obtener una frase random
  const message = await getRandomPhrase();

  console.log(`📤 Enviando: "${message.substring(0, 50)}..."\n`);

  // Enviar mensaje en inglés
  const testMessage = `Hey! 💕\n\nThis is a test message from Steve's romantic WhatsApp bot!\n\nHe built this to send you sweet messages throughout the day 😊\n\n✨ Here's a sample message:\n\n"${message}"\n\n(This is just a test - the real bot will send messages at random times!)`;

  await bot.sendMessage(config.targetPhone, testMessage);

  console.log('✅ ¡Mensaje enviado! Check her WhatsApp 📱\n');

  await bot.disconnect();
  process.exit(0);
}

sendTestMessage().catch(console.error);
