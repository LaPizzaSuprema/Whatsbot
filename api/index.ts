#!/usr/bin/env ts-node

/**
 * Punto de entrada de la API
 *
 * Puede ejecutarse de forma independiente o junto con el bot
 */

import { ApiServer } from './server';

// Obtener puerto desde args o usar default
const port = parseInt(process.argv[2]) || 4000;

console.log(`
╔════════════════════════════════════════╗
║                                        ║
║     🌐 WhatsBot API Server 🌐          ║
║                                        ║
║  REST API + WebSocket para Dashboard   ║
║                                        ║
╚════════════════════════════════════════╝
`);

// Iniciar servidor
const server = new ApiServer(port);
server.start();

// Manejar cierre graceful
process.on('SIGINT', () => {
  console.log('\n\n⏹️ Deteniendo API Server...');
  server.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n⏹️ Deteniendo API Server...');
  server.stop();
  process.exit(0);
});

export { ApiServer };
