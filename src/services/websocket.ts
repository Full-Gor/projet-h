export interface Device {
  id: string;
  name: string;
  user: string;
  status: 'online' | 'offline' | 'locked';
  lastActivity: string;
  screenPreview?: string;
  screenSharing?: boolean;
  remoteControlled?: boolean;
}

export interface Message {
  id: string;
  content: string;
  type: 'info' | 'warning' | 'urgent';
  timestamp: string;
  from: string;
}

export type MessageHandler = (message: any) => void;

export class WebSocketService {
  private ws: WebSocket | null = null;
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnected = false;

  constructor(private serverUrl: string = 'ws://localhost:3001') {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.serverUrl);

        this.ws.onopen = () => {
          console.log('✅ Connexion WebSocket établie');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Erreur lors du parsing du message:', error);
          }
        };

        this.ws.onclose = () => {
          console.log('❌ Connexion WebSocket fermée');
          this.isConnected = false;
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('Erreur WebSocket:', error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`🔄 Tentative de reconnexion ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
      
      setTimeout(() => {
        this.connect().catch(() => {
          // La reconnexion a échoué, on réessaiera au prochain cycle
        });
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('❌ Impossible de se reconnecter après plusieurs tentatives');
    }
  }

  private handleMessage(message: any) {
    const handlers = this.messageHandlers.get(message.type) || [];
    handlers.forEach(handler => {
      try {
        handler(message);
      } catch (error) {
        console.error('Erreur dans le handler de message:', error);
      }
    });
  }

  on(messageType: string, handler: MessageHandler) {
    if (!this.messageHandlers.has(messageType)) {
      this.messageHandlers.set(messageType, []);
    }
    this.messageHandlers.get(messageType)!.push(handler);
  }

  off(messageType: string, handler: MessageHandler) {
    const handlers = this.messageHandlers.get(messageType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  send(message: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket non connecté, impossible d\'envoyer le message');
    }
  }

  // Méthodes spécifiques pour l'enseignant
  registerAsTeacher(name: string, classroom: string) {
    this.send({
      type: 'register_teacher',
      data: { name, classroom }
    });
  }

  lockDevice(deviceId: string) {
    this.send({
      type: 'lock_device',
      data: { deviceId }
    });
  }

  unlockDevice(deviceId: string) {
    this.send({
      type: 'unlock_device',
      data: { deviceId }
    });
  }

  lockAllDevices() {
    this.send({
      type: 'lock_all',
      data: {}
    });
  }

  unlockAllDevices() {
    this.send({
      type: 'unlock_all',
      data: {}
    });
  }

  sendMessageToDevice(deviceId: string, message: string, type: 'info' | 'warning' | 'urgent' = 'info') {
    this.send({
      type: 'send_message',
      data: { deviceId, message, type, from: 'Enseignant' }
    });
  }

  broadcastMessage(message: string, type: 'info' | 'warning' | 'urgent' = 'info') {
    this.send({
      type: 'broadcast_message',
      data: { message, type, from: 'Enseignant' }
    });
  }

  requestScreenShare(deviceId: string) {
    this.send({
      type: 'screen_share_request',
      data: { deviceId }
    });
  }

  requestRemoteControl(deviceId: string) {
    this.send({
      type: 'remote_control_request',
      data: { deviceId }
    });
  }

  sendMouseEvent(deviceId: string, event: any) {
    this.send({
      type: 'mouse_event',
      data: { deviceId, event }
    });
  }

  sendKeyboardEvent(deviceId: string, event: any) {
    this.send({
      type: 'keyboard_event',
      data: { deviceId, event }
    });
  }

  // Méthodes spécifiques pour l'étudiant
  registerAsStudent(userName: string, deviceName: string) {
    this.send({
      type: 'register_student',
      data: { userName, deviceName }
    });
  }

  startScreenShare() {
    this.send({
      type: 'screen_share_start',
      data: {}
    });
  }

  sendScreenData(screenData: string) {
    this.send({
      type: 'screen_data',
      data: { screenData }
    });
  }

  updateStatus(status: any) {
    this.send({
      type: 'device_status_update',
      data: status
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

// Instance singleton
export const wsService = new WebSocketService();