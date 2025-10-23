# 💕 WhatsBot - Bot Romántico de WhatsApp

Bot de WhatsApp que envía mensajes automáticos dulces, curiosidades científicas, historias románticas, GIFs y fotos cute a tu persona especial en momentos aleatorios del día.

Creado con amor por Steve para su novia 💕

## ✨ Características

- 🎲 **Mensajes aleatorios:** Envía 4-6 mensajes al día en horarios random
- 💝 **Contenido variado:**
  - Frases románticas y tiernas (30 frases únicas)
  - Historias cortas científico-románticas (20 historias)
  - Random facts/curiosidades del mundo
  - GIFs cute y románticos
  - Imágenes hermosas de naturaleza y animales
- 🔄 **Sin repeticiones:** Sistema inteligente que evita enviar el mismo contenido dos veces
- 📊 **Tracking completo:** Log de todos los mensajes enviados con estadísticas
- ⚙️ **Configurable:** Horarios, frecuencia y contenido totalmente personalizables
- 🌐 **APIs opcionales:** Funciona con o sin API keys (tiene fallbacks)

## 🚀 Instalación Rápida

### Prerequisitos

- Node.js 16+ instalado
- Cuenta de WhatsApp
- Acceso a tu teléfono para escanear QR

### Paso 1: Clonar/Descargar

```bash
cd ~/Proyectos/Whatsbot
```

### Paso 2: Instalar Dependencias

```bash
npm install
```

### Paso 3: Configurar Variables de Entorno

```bash
cp .env.example .env
nano .env  # o tu editor favorito
```

**Configuración mínima requerida:**

```env
# Número de teléfono (formato internacional SIN +)
# México: 5215512345678
# España: 34612345678
TARGET_PHONE=5215512345678

# Cantidad de mensajes (default: 4-6)
MIN_MESSAGES_PER_DAY=4
MAX_MESSAGES_PER_DAY=6

# Horario de operación (24h format)
START_HOUR=9   # 9am
END_HOUR=23    # 11pm
```

**APIs opcionales (mejoran el contenido pero no son necesarias):**

```env
# Random facts: https://api-ninjas.com/api/facts
FACTS_API_KEY=

# GIFs: https://developers.giphy.com/
GIPHY_API_KEY=

# Imágenes: https://unsplash.com/developers
UNSPLASH_ACCESS_KEY=
```

### Paso 4: Ejecutar

**Modo desarrollo (con hot-reload):**
```bash
npm run dev
```

**Modo producción:**
```bash
npm run build
npm start
```

### Paso 5: Escanear QR

1. Abre WhatsApp en tu teléfono
2. Ve a **Configuración > Dispositivos vinculados**
3. Toca **Vincular un dispositivo**
4. Escanea el código QR que aparece en la terminal

¡Listo! 🎉 El bot comenzará a enviar mensajes automáticamente.

## 📁 Estructura del Proyecto

```
Whatsbot/
├── src/
│   ├── bot.ts              # Core del bot (Baileys)
│   ├── scheduler.ts        # Sistema de mensajes random
│   ├── index.ts           # Punto de entrada
│   ├── content/
│   │   ├── phrases.ts     # Frases románticas
│   │   ├── stories.ts     # Historias
│   │   ├── facts.ts       # Random facts
│   │   └── media.ts       # GIFs e imágenes
│   ├── utils/
│   │   ├── config.ts      # Configuración
│   │   └── logger.ts      # Sistema de logging
│   └── types/
│       └── index.ts       # TypeScript types
├── data/
│   ├── phrases.json       # 30 frases románticas
│   ├── stories.json       # 20 historias científico-románticas
│   └── sent_log.json      # Log de mensajes enviados
├── auth_info/             # Sesión de WhatsApp (auto-generado)
├── .env                   # Tu configuración
└── package.json
```

## 🎯 Uso

### Comandos Disponibles

```bash
npm run dev      # Ejecutar en modo desarrollo
npm run build    # Compilar TypeScript a JavaScript
npm start        # Ejecutar versión compilada
npm test         # Ejecutar directamente (sin compilar)
```

### Logs y Debugging

El bot muestra información en tiempo real:

```
✅ Conectado a WhatsApp exitosamente!
📅 Programando 5 mensajes para hoy

📋 Mensajes programados para hoy:
   1. 10:23
   2. 13:47
   3. 16:15
   4. 19:08
   5. 21:34

💚 Bot funcionando correctamente!
```

Cuando envía un mensaje:

```
📤 Enviando mensaje tipo: phrase
✅ Mensaje enviado a 5215512345678
✅ Mensaje enviado exitosamente
```

### Estadísticas

El bot trackea todo en `data/sent_log.json`:

```json
{
  "messages": [...],
  "usedPhraseIds": [1, 5, 12],
  "usedStoryIds": [3, 7]
}
```

## 🎨 Personalización

### Agregar Tus Propias Frases

Edita `data/phrases.json`:

```json
{
  "id": 31,
  "text": "Tu mensaje romántico aquí 💕",
  "category": "romantic"
}
```

Categorías: `romantic`, `cute`, `funny`, `sweet`

### Agregar Tus Propias Historias

Edita `data/stories.json`:

```json
{
  "id": 21,
  "title": "Título de la Historia",
  "content": "Contenido de la historia...",
  "category": "tale"
}
```

Categorías: `short`, `anecdote`, `tale`

### Cambiar Frecuencia de Mensajes

En `.env`:

```env
MIN_MESSAGES_PER_DAY=2  # Mínimo
MAX_MESSAGES_PER_DAY=8  # Máximo
```

El bot elegirá un número random entre estos valores cada día.

### Ajustar Horarios

```env
START_HOUR=8   # Comienza a las 8am
END_HOUR=22    # Termina a las 10pm
```

### Cambiar Pesos de Contenido

En `src/scheduler.ts`, función `getRandomMessageType()`:

```typescript
const weightedTypes = [
  'phrase', 'phrase', 'phrase',  // 30% frases
  'fact', 'fact',                // 20% facts
  'story',                       // 10% historias
  'gif', 'gif',                  // 20% gifs
  'image', 'image',              // 20% imágenes
];
```

Modifica para cambiar la frecuencia de cada tipo.

## 🔧 Troubleshooting

### El QR no aparece

- Asegúrate de tener conexión a internet
- Verifica que no haya otra sesión activa en `auth_info/`
- Borra la carpeta `auth_info/` y vuelve a ejecutar

### "TARGET_PHONE no está configurado"

- Revisa que `.env` exista (copia de `.env.example`)
- El número debe estar en formato internacional SIN el `+`
- Ejemplo México: `5215512345678` (no `+52 55 1234 5678`)

### Mensajes no se envían

- Verifica que el bot esté conectado (mensaje "✅ Conectado a WhatsApp")
- Revisa que el número en `.env` sea correcto
- Checa los logs para ver errores específicos

### "Error: Cannot find module"

```bash
npm install
npm run build
```

## 🌟 APIs Recomendadas (Opcionales)

### 1. Random Facts - API Ninjas

**Gratis:** 50,000 requests/mes

1. Regístrate en [https://api-ninjas.com](https://api-ninjas.com)
2. Obtén tu API key
3. Agrégala a `.env`: `FACTS_API_KEY=tu_key_aqui`

### 2. GIFs - Giphy

**Gratis:** Ilimitado para uso personal

1. Regístrate en [https://developers.giphy.com](https://developers.giphy.com)
2. Crea una app y obtén API key
3. Agrégala a `.env`: `GIPHY_API_KEY=tu_key_aqui`

### 3. Imágenes - Unsplash

**Gratis:** 50 requests/hora

1. Regístrate en [https://unsplash.com/developers](https://unsplash.com/developers)
2. Crea una app y obtén Access Key
3. Agrégala a `.env`: `UNSPLASH_ACCESS_KEY=tu_key_aqui`

**Nota:** El bot funciona SIN estas APIs usando contenido de fallback.

## 🛡️ Seguridad y Privacidad

- ✅ Todo el contenido se almacena localmente
- ✅ No se envía información a terceros (excepto APIs configuradas)
- ✅ Las credenciales de WhatsApp están en `auth_info/` (gitignored)
- ⚠️ **NUNCA** compartas tu carpeta `auth_info/` (contiene tu sesión)
- ⚠️ **NUNCA** subas `.env` a GitHub (tiene tu configuración privada)

## 📱 Ejecución en Servidor/Background

### Con tmux (recomendado)

```bash
tmux new -s whatsbot
npm run dev
# Presiona Ctrl+B, luego D para detach
```

Para volver:
```bash
tmux attach -t whatsbot
```

### Con PM2

```bash
npm install -g pm2
pm2 start npm --name "whatsbot" -- run dev
pm2 save
pm2 startup  # Para auto-inicio en boot
```

## 🎁 Contenido Incluido

### 30 Frases Románticas

- Románticas clásicas
- Cute y divertidas
- Dulces y tiernas
- Con metáforas tech/modernas

### 20 Historias Científico-Románticas

- Pingüinos que proponen con piedras
- Átomos de estrellas que se encuentran
- Física cuántica del amor
- Ballenas que cambian su canción
- Y muchas más... ✨

### Random Facts

- Curiosidades de ciencia
- Datos de naturaleza
- Información del espacio
- Hechos sorprendentes

## 💡 Tips

1. **Prueba primero:** Usa tu propio número en `TARGET_PHONE` para testear
2. **Ajusta gradualmente:** Empieza con 2-3 mensajes/día y aumenta si quieres
3. **Personaliza contenido:** Agrega frases/historias que sean específicas para ustedes
4. **Revisa logs:** Checa `data/sent_log.json` para ver qué se ha enviado
5. **Mantén actualizado:** El bot resetea contenido usado automáticamente

## 🤝 Contribuir

Este es un proyecto personal, pero si tienes ideas:

1. Agrega más frases a `data/phrases.json`
2. Crea historias en `data/stories.json`
3. Mejora el código en `src/`
4. Comparte tu experiencia

## 📄 Licencia

MIT License - Usa este código como quieras 💕

---

**Hecho con amor 💕 por Steve para su novia**

*"Si el amor fuera wifi, tú serías conexión de fibra óptica"* 📡✨
