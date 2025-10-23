import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  WASocket,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import axios from 'axios';
import { paths } from './utils/config';

export class WhatsAppBot {
  private sock: WASocket | null = null;
  private isConnected: boolean = false;
  private messageCallback: ((phone: string) => void) | null = null;
  private presenceCallback: (() => void) | null = null;

  constructor() {}

  async connect(): Promise<void> {
    const { state, saveCreds } = await useMultiFileAuthState(paths.authInfo);

    const { version } = await fetchLatestBaileysVersion();

    const logger = pino({ level: 'silent' }); // Silenciar logs de Baileys (muy verbose)

    this.sock = makeWASocket({
      version,
      logger,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      browser: ['WhatsBot', 'Chrome', '120.0.0'],
      markOnlineOnConnect: false,
    });

    // Guardar credenciales cuando se actualicen
    this.sock.ev.on('creds.update', saveCreds);

    // Escuchar mensajes entrantes
    this.sock.ev.on('messages.upsert', async (m) => {
      const messages = m.messages;
      for (const message of messages) {
        // Solo procesar mensajes del chat objetivo
        if (message.key.remoteJid && message.key.fromMe === false) {
          const senderPhone = message.key.remoteJid.replace('@s.whatsapp.net', '');
          console.log(`📨 Mensaje recibido de: ${senderPhone}`);

          // Notificar al callback (SleepManager)
          if (this.messageCallback) {
            this.messageCallback(senderPhone);
          }
        }
      }
    });

    // Escuchar actualizaciones de presencia (online/offline)
    this.sock.ev.on('presence.update', async (presence) => {
      console.log(`👁️ Presencia actualizada:`, presence);

      // Notificar al callback (SleepManager)
      if (this.presenceCallback) {
        this.presenceCallback();
      }
    });

    // Manejar actualizaciones de conexión
    this.sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        console.log('\n📱 Escanea este código QR con WhatsApp:\n');
        qrcode.generate(qr, { small: true });
        console.log('\n');
      }

      if (connection === 'close') {
        const shouldReconnect =
          (lastDisconnect?.error as Boom)?.output?.statusCode !==
          DisconnectReason.loggedOut;

        console.log(
          '🔌 Conexión cerrada debido a',
          lastDisconnect?.error,
          ', reconectando:',
          shouldReconnect
        );

        if (shouldReconnect) {
          await this.connect();
        }
      } else if (connection === 'open') {
        console.log('✅ Conectado a WhatsApp exitosamente!');
        this.isConnected = true;
      }
    });
  }

  async sendMessage(phone: string, message: string): Promise<void> {
    if (!this.sock) {
      throw new Error('Bot no está conectado');
    }

    // Formatear número: agregar @s.whatsapp.net si no lo tiene
    const formattedPhone = phone.includes('@')
      ? phone
      : `${phone}@s.whatsapp.net`;

    try {
      await this.sock.sendMessage(formattedPhone, { text: message });
      console.log(`✅ Mensaje enviado a ${phone}`);
    } catch (error) {
      console.error(`❌ Error enviando mensaje a ${phone}:`, error);
      throw error;
    }
  }

  async sendImage(phone: string, imageUrl: string, caption?: string): Promise<void> {
    if (!this.sock) {
      throw new Error('Bot no está conectado');
    }

    const formattedPhone = phone.includes('@')
      ? phone
      : `${phone}@s.whatsapp.net`;

    try {
      await this.sock.sendMessage(formattedPhone, {
        image: { url: imageUrl },
        caption: caption || '',
      });
      console.log(`✅ Imagen enviada a ${phone}`);
    } catch (error) {
      console.error(`❌ Error enviando imagen a ${phone}:`, error);
      throw error;
    }
  }

  async sendVideo(phone: string, videoUrl: string, caption?: string): Promise<void> {
    if (!this.sock) {
      throw new Error('Bot no está conectado');
    }

    const formattedPhone = phone.includes('@')
      ? phone
      : `${phone}@s.whatsapp.net`;

    try {
      // Descargar el video/GIF como buffer para mejor compatibilidad
      console.log(`📥 Descargando GIF desde: ${videoUrl}`);
      const response = await axios.get(videoUrl, {
        responseType: 'arraybuffer',
        timeout: 15000,
      });

      const buffer = Buffer.from(response.data);
      console.log(`✅ GIF descargado (${(buffer.length / 1024).toFixed(2)} KB)`);

      // Determinar mimetype basado en la URL
      const isGif = videoUrl.toLowerCase().endsWith('.gif');
      const mimetype = isGif ? 'image/gif' : 'video/mp4';

      // Enviar como video con gifPlayback
      await this.sock.sendMessage(formattedPhone, {
        video: buffer,
        caption: caption || '',
        gifPlayback: true,
        ptv: false,
        mimetype: mimetype,
      });
      console.log(`✅ Video/GIF enviado a ${phone}`);
    } catch (error) {
      console.error(`❌ Error enviando video/GIF a ${phone}:`, error);
      throw error;
    }
  }

  isReady(): boolean {
    return this.isConnected && this.sock !== null;
  }

  async disconnect(): Promise<void> {
    if (this.sock) {
      await this.sock.logout();
      this.sock = null;
      this.isConnected = false;
      console.log('👋 Desconectado de WhatsApp');
    }
  }

  /**
   * Registra callback para mensajes recibidos
   */
  onMessageReceived(callback: (phone: string) => void): void {
    this.messageCallback = callback;
  }

  /**
   * Registra callback para actualizaciones de presencia
   */
  onPresenceUpdate(callback: () => void): void {
    this.presenceCallback = callback;
  }

  /**
   * Suscribe a actualizaciones de presencia de un número
   */
  async subscribeToPresence(phone: string): Promise<void> {
    if (!this.sock) {
      throw new Error('Bot no está conectado');
    }

    const formattedPhone = phone.includes('@')
      ? phone
      : `${phone}@s.whatsapp.net`;

    try {
      await this.sock.presenceSubscribe(formattedPhone);
      console.log(`👁️ Suscrito a presencia de ${phone}`);
    } catch (error) {
      console.error(`❌ Error suscribiendo a presencia:`, error);
    }
  }
}
