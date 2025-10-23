import { WhatsAppBot } from './bot';
import { MessageScheduler } from './scheduler';
import { SleepManager } from './sleep-manager';
import { validateConfig, config } from './utils/config';
import { getStats } from './utils/logger';

async function main() {
  console.clear();
  console.log('╔════════════════════════════════════════╗');
  console.log('║                                        ║');
  console.log('║        💕 WhatsBot Romántico 💕        ║');
  console.log('║                                        ║');
  console.log('║  Bot de WhatsApp para tu novia  ✨     ║');
  console.log('║                                        ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');

  try {
    // Validar configuración
    console.log('🔍 Validando configuración...\n');
    validateConfig();
    console.log('');

    // Crear instancia del bot
    console.log('🤖 Iniciando bot de WhatsApp...\n');
    const bot = new WhatsAppBot();

    // Conectar a WhatsApp
    await bot.connect();

    // Esperar a que el bot esté listo
    console.log('\n⏳ Esperando conexión...\n');

    // Polling para verificar conexión
    const waitForConnection = (): Promise<void> => {
      return new Promise((resolve) => {
        const interval = setInterval(() => {
          if (bot.isReady()) {
            clearInterval(interval);
            resolve();
          }
        }, 1000);
      });
    };

    await waitForConnection();

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Mostrar estadísticas
    const stats = await getStats();
    if (stats.totalMessages > 0) {
      console.log('📊 Estadísticas:\n');
      console.log(`   Total de mensajes: ${stats.totalMessages}`);
      console.log(`   Tasa de éxito: ${stats.successRate.toFixed(1)}%`);
      console.log('   Por tipo:');
      Object.entries(stats.messagesByType).forEach(([type, count]) => {
        console.log(`      - ${type}: ${count}`);
      });
      console.log('');
    }

    // Crear SleepManager
    const sleepManager = new SleepManager(bot);

    // Conectar callbacks del bot con el SleepManager
    bot.onMessageReceived((phone) => {
      // Solo reaccionar a mensajes de la novia
      if (phone === config.targetPhone) {
        sleepManager.onMessageReceived();
      }
    });

    bot.onPresenceUpdate(() => {
      sleepManager.onPresenceUpdate();
    });

    // Suscribirse a presencia de la novia
    await bot.subscribeToPresence(config.targetPhone);

    // Iniciar scheduler
    const scheduler = new MessageScheduler(bot);
    scheduler.setSleepManager(sleepManager);
    scheduler.start();

    // Iniciar Sleep Manager
    sleepManager.start();

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('💚 Bot funcionando correctamente!\n');
    console.log('🎯 Funcionalidades activas:\n');
    console.log('   ✅ Mensajes automáticos (18/día)');
    console.log('   ✅ Detección inteligente de sueño');
    console.log('   ✅ Mensajes interactivos (buenos días/noches)');
    console.log('   ✅ Verificación cada 3 horas si está dormida\n');
    console.log('📱 Ctrl+C para detener el bot\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Manejar cierre graceful
    process.on('SIGINT', async () => {
      console.log('\n\n👋 Deteniendo bot...\n');
      sleepManager.stop();
      await bot.disconnect();
      console.log('✅ Bot detenido exitosamente\n');
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.log('\n\n👋 Deteniendo bot...\n');
      sleepManager.stop();
      await bot.disconnect();
      console.log('✅ Bot detenido exitosamente\n');
      process.exit(0);
    });

    // Mantener el proceso vivo
    process.stdin.resume();
  } catch (error) {
    console.error('\n❌ Error fatal:', error);
    process.exit(1);
  }
}

// Ejecutar
main().catch((error) => {
  console.error('💥 Error no manejado:', error);
  process.exit(1);
});
