import express, { Express } from 'express';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import cors from 'cors';
import { BotController } from './controllers/bot-controller';
import { MessageController } from './controllers/message-controller';
import { StatsController } from './controllers/stats-controller';
import { ConfigController } from './controllers/config-controller';
import { LogService } from './services/log-service';

export class ApiServer {
  private app: Express;
  private server: any;
  private io: SocketIO;
  private port: number;

  // Controllers
  private botController: BotController;
  private messageController: MessageController;
  private statsController: StatsController;
  private configController: ConfigController;

  // Services
  private logService: LogService;

  constructor(port: number = 4000) {
    this.port = port;
    this.app = express();
    this.server = createServer(this.app);
    this.io = new SocketIO(this.server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
      },
    });

    // Inicializar servicios
    this.logService = new LogService(this.io);

    // Inicializar controllers
    this.botController = new BotController();
    this.messageController = new MessageController();
    this.statsController = new StatsController();
    this.configController = new ConfigController();

    this.setupMiddleware();
    this.setupRoutes();
    this.setupSocketIO();
  }

  private setupMiddleware(): void {
    // CORS para permitir requests desde dashboard
    this.app.use(cors());

    // JSON parsing
    this.app.use(express.json());

    // Request logging
    this.app.use((req, res, next) => {
      this.logService.log('info', `${req.method} ${req.path}`, {
        body: req.body,
        query: req.query,
      });
      next();
    });
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: Date.now() });
    });

    // Bot routes
    this.app.get('/api/bot/status', (req, res) => this.botController.getStatus(req, res));
    this.app.post('/api/bot/start', (req, res) => this.botController.start(req, res));
    this.app.post('/api/bot/stop', (req, res) => this.botController.stop(req, res));
    this.app.post('/api/bot/restart', (req, res) => this.botController.restart(req, res));
    this.app.post('/api/bot/reconnect', (req, res) => this.botController.reconnect(req, res));

    // Message routes
    this.app.get('/api/messages/schedule', (req, res) => this.messageController.getSchedule(req, res));
    this.app.get('/api/messages/history', (req, res) => this.messageController.getHistory(req, res));
    this.app.post('/api/messages/send', (req, res) => this.messageController.sendNow(req, res));

    // Stats routes
    this.app.get('/api/stats', (req, res) => this.statsController.getStats(req, res));
    this.app.get('/api/stats/by-type', (req, res) => this.statsController.getByType(req, res));
    this.app.get('/api/stats/activity', (req, res) => this.statsController.getActivity(req, res));

    // Config routes
    this.app.get('/api/config', (req, res) => this.configController.getConfig(req, res));
    this.app.put('/api/config', (req, res) => this.configController.updateConfig(req, res));
  }

  private setupSocketIO(): void {
    this.io.on('connection', (socket) => {
      console.log(`📡 Cliente conectado al WebSocket: ${socket.id}`);

      // Enviar log de bienvenida
      this.logService.log('info', 'Cliente conectado al dashboard');

      socket.on('disconnect', () => {
        console.log(`📡 Cliente desconectado: ${socket.id}`);
      });

      socket.on('ping', () => {
        socket.emit('pong', { timestamp: Date.now() });
      });
    });
  }

  public getLogService(): LogService {
    return this.logService;
  }

  public start(): void {
    this.server.listen(this.port, () => {
      console.log(`\n🌐 API Server corriendo en http://localhost:${this.port}`);
      console.log(`📡 WebSocket corriendo en ws://localhost:${this.port}`);
      this.logService.log('success', `API Server iniciado en puerto ${this.port}`);
    });
  }

  public stop(): void {
    this.server.close(() => {
      console.log('🛑 API Server detenido');
      this.logService.log('info', 'API Server detenido');
    });
  }
}
