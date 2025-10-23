# 🌐 WhatsBot API Server

API REST + WebSocket para controlar el WhatsBot desde el Dashboard web y Desktop Launcher.

## 🚀 Inicio Rápido

```bash
# Iniciar API en desarrollo (con auto-reload)
npm run dev:api

# Iniciar API en producción
npm run start:api

# Iniciar en puerto personalizado
npm run start:api 5000
```

La API correrá en `http://localhost:4000` por defecto.

## 📡 Endpoints Disponibles

### Health Check

```bash
GET /health
```

Verifica que el servidor esté corriendo.

**Response:**
```json
{
  "status": "ok",
  "timestamp": 1761231940729
}
```

---

### 🤖 Bot Control

#### Get Status
```bash
GET /api/bot/status
```

Obtiene el estado actual del bot.

**Response:**
```json
{
  "success": true,
  "data": {
    "isRunning": false,
    "isConnected": false,
    "uptime": 0,
    "startedAt": 0,
    "lastError": "optional error message"
  }
}
```

#### Start Bot
```bash
POST /api/bot/start
```

Inicia el bot.

#### Stop Bot
```bash
POST /api/bot/stop
```

Detiene el bot.

#### Restart Bot
```bash
POST /api/bot/restart
```

Reinicia el bot (stop + start).

#### Reconnect WhatsApp
```bash
POST /api/bot/reconnect
```

Fuerza reconexión de WhatsApp.

---

### 📨 Messages

#### Get Schedule
```bash
GET /api/messages/schedule
```

Obtiene los mensajes programados para hoy.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "time": "18:07",
      "type": "story",
      "timestamp": 1761235547450
    }
  ]
}
```

#### Get History
```bash
GET /api/messages/history?limit=50
```

Obtiene el historial de mensajes enviados.

**Query params:**
- `limit` (opcional): Número máximo de mensajes (default: 50)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "phrase",
      "content": "Te amo mi cielo ❤️",
      "success": true,
      "timestamp": 1761224747450,
      "error": "optional error message"
    }
  ]
}
```

#### Send Message Now
```bash
POST /api/messages/send
Content-Type: application/json

{
  "type": "phrase",
  "content": "optional custom content"
}
```

Envía un mensaje inmediato (fuera del schedule).

**Body:**
- `type` (opcional): Tipo de mensaje (phrase, story, fact, etc). Si no se especifica, envía tipo random.
- `content` (opcional): Contenido personalizado del mensaje.

---

### 📊 Statistics

#### Get General Stats
```bash
GET /api/stats
```

Obtiene estadísticas generales del bot.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalMessages": 6,
    "successRate": 100.0,
    "messagesByType": {
      "phrase": 1,
      "russian": 2,
      "story": 1,
      "gif": 2
    },
    "uptime": 3600,
    "likaStatus": "AWAKE"
  }
}
```

#### Get Stats By Type
```bash
GET /api/stats/by-type
```

Obtiene estadísticas desglosadas por tipo de mensaje.

#### Get Activity
```bash
GET /api/stats/activity?days=7
```

Obtiene actividad por día.

**Query params:**
- `days` (opcional): Número de días hacia atrás (default: 7)

---

### ⚙️ Configuration

#### Get Config
```bash
GET /api/config
```

Obtiene la configuración actual del bot.

**Response:**
```json
{
  "success": true,
  "data": {
    "targetPhone": "4917631731324",
    "minMessagesPerDay": 18,
    "maxMessagesPerDay": 18,
    "startHour": 6,
    "endHour": 23,
    "sleepStartHour": 2,
    "sleepEndHour": 10,
    "inactivityCheckHours": 3,
    "lastSeenThreshold": 30
  }
}
```

#### Update Config
```bash
PUT /api/config
Content-Type: application/json

{
  "minMessagesPerDay": 15,
  "maxMessagesPerDay": 20,
  "startHour": 7,
  "endHour": 22
}
```

Actualiza la configuración del bot (requiere reiniciar bot para aplicar cambios).

**Validaciones:**
- `minMessagesPerDay`: Mínimo 1
- `maxMessagesPerDay`: Máximo 50
- `minMessagesPerDay` <= `maxMessagesPerDay`

---

## 📡 WebSocket (Socket.io)

El servidor expone un WebSocket en el mismo puerto para logs en tiempo real.

### Conexión

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:4000');
```

### Eventos

#### `connection`
Cuando un cliente se conecta al WebSocket.

#### `log`
Recibe logs en tiempo real del bot y la API.

```javascript
socket.on('log', (logEntry) => {
  console.log(logEntry);
  // {
  //   timestamp: 1761231940729,
  //   level: 'info' | 'error' | 'success' | 'warning',
  //   message: 'Log message',
  //   details: { ... }
  // }
});
```

#### `logs-cleared`
Notificación cuando los logs son limpiados.

#### `ping` / `pong`
Para verificar conexión activa.

```javascript
socket.emit('ping');
socket.on('pong', (data) => {
  console.log('Latency:', Date.now() - data.timestamp);
});
```

---

## 🏗️ Arquitectura

```
api/
├── index.ts              # Punto de entrada
├── server.ts             # Express + Socket.io server
├── controllers/          # Lógica de endpoints
│   ├── bot-controller.ts
│   ├── message-controller.ts
│   ├── stats-controller.ts
│   └── config-controller.ts
└── services/
    └── log-service.ts    # Gestión de logs + WebSocket
```

---

## 🔄 Integración con el Bot

**Estado actual:** Los endpoints retornan **mock data** por ahora.

**Próximo paso:** Integrar la API con el bot real en `src/index.ts` para:
- Controlar inicio/detención del bot
- Obtener status real
- Enviar mensajes inmediatos
- Obtener schedule y stats reales

---

## 📝 Tipos Compartidos

Los tipos TypeScript están en `shared/types.ts` y son compartidos entre:
- Bot backend (`src/`)
- API REST (`api/`)
- Dashboard web (futuro)
- Desktop launcher (futuro)

---

## ✅ Testing

```bash
# Health check
curl http://localhost:4000/health

# Get bot status
curl http://localhost:4000/api/bot/status

# Get stats
curl http://localhost:4000/api/stats

# Send message now
curl -X POST -H "Content-Type: application/json" \
  -d '{"type":"phrase"}' \
  http://localhost:4000/api/messages/send

# Get config
curl http://localhost:4000/api/config
```

---

## 🎯 Estado del Proyecto

### ✅ Completado (Fase 1 - API REST)
- [x] Estructura de carpetas
- [x] Express server con TypeScript
- [x] Endpoints de control del bot (/api/bot/*)
- [x] Endpoints de mensajes (/api/messages/*)
- [x] Endpoints de estadísticas (/api/stats/*)
- [x] Endpoints de configuración (/api/config/*)
- [x] WebSocket con Socket.io para logs
- [x] Tipos compartidos (shared/types.ts)
- [x] Scripts npm (dev:api, start:api)
- [x] Testing de endpoints con curl

### 🔜 Siguiente Paso
- **Dashboard Web** (Next.js 14 + TailwindCSS)
- **Desktop Launcher** (Electron)
- **Integración API ↔ Bot** (conectar mock data con bot real)

---

## 🤝 Contribución

Desarrollado por Steve con ayuda de Claude Code.

**Proyecto:** WhatsBot - Bot romántico para Angelique (Lika) ❤️

**Stack:** Node.js + TypeScript + Express + Socket.io + Baileys
