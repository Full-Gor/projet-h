import { 
  ref, 
  push, 
  set, 
  onValue, 
  off, 
  remove,
  serverTimestamp,
  onDisconnect
} from 'firebase/database';
import { realtimeDb } from '../config/firebase';

export interface Device {
  id: string;
  name: string;
  user: string;
  status: 'online' | 'offline' | 'locked';
  lastActivity: string;
  screenPreview?: string;
  screenSharing?: boolean;
  remoteControlled?: boolean;
  ipAddress?: string;
}

export interface Message {
  id: string;
  content: string;
  type: 'info' | 'warning' | 'urgent';
  timestamp: string;
  from: string;
  to?: string; // Si undefined, message global
}

export interface Teacher {
  id: string;
  name: string;
  classroom: string;
  connectedAt: string;
}

export class FirebaseService {
  private deviceListeners: Map<string, () => void> = new Map();
  private messageListeners: Map<string, () => void> = new Map();

  // Enregistrer un enseignant
  async registerTeacher(teacherId: string, name: string, classroom: string): Promise<void> {
    const teacherRef = ref(realtimeDb, `teachers/${teacherId}`);
    const teacher: Teacher = {
      id: teacherId,
      name,
      classroom,
      connectedAt: new Date().toISOString()
    };
    
    await set(teacherRef, teacher);
    
    // Configurer la déconnexion automatique
    onDisconnect(teacherRef).remove();
  }

  // Enregistrer un étudiant/appareil
  async registerDevice(deviceId: string, userName: string, deviceName: string): Promise<void> {
    const deviceRef = ref(realtimeDb, `devices/${deviceId}`);
    const device: Device = {
      id: deviceId,
      name: deviceName,
      user: userName,
      status: 'online',
      lastActivity: new Date().toISOString(),
      screenSharing: false,
      remoteControlled: false
    };
    
    await set(deviceRef, device);
    
    // Configurer la déconnexion automatique
    onDisconnect(deviceRef).update({ status: 'offline' });
  }

  // Écouter les changements d'appareils
  onDevicesChange(callback: (devices: Device[]) => void): () => void {
    const devicesRef = ref(realtimeDb, 'devices');
    
    const unsubscribe = onValue(devicesRef, (snapshot) => {
      const data = snapshot.val();
      const devices: Device[] = data ? Object.values(data) : [];
      callback(devices);
    });

    return () => off(devicesRef, 'value', unsubscribe);
  }

  // Verrouiller un appareil
  async lockDevice(deviceId: string): Promise<void> {
    const deviceRef = ref(realtimeDb, `devices/${deviceId}`);
    await set(deviceRef, {
      status: 'locked',
      lastActivity: new Date().toISOString()
    });

    // Envoyer une commande de verrouillage
    await this.sendCommand(deviceId, 'lock', {});
  }

  // Déverrouiller un appareil
  async unlockDevice(deviceId: string): Promise<void> {
    const deviceRef = ref(realtimeDb, `devices/${deviceId}/status`);
    await set(deviceRef, 'online');

    // Envoyer une commande de déverrouillage
    await this.sendCommand(deviceId, 'unlock', {});
  }

  // Verrouiller tous les appareils
  async lockAllDevices(): Promise<void> {
    const devicesRef = ref(realtimeDb, 'devices');
    
    onValue(devicesRef, async (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const updates: { [key: string]: any } = {};
        Object.keys(data).forEach(deviceId => {
          if (data[deviceId].status === 'online') {
            updates[`${deviceId}/status`] = 'locked';
            updates[`${deviceId}/lastActivity`] = new Date().toISOString();
          }
        });
        
        if (Object.keys(updates).length > 0) {
          await set(ref(realtimeDb, 'devices'), updates);
        }
      }
    }, { onlyOnce: true });

    // Envoyer commande globale
    await this.sendGlobalCommand('lock_all', {});
  }

  // Déverrouiller tous les appareils
  async unlockAllDevices(): Promise<void> {
    const devicesRef = ref(realtimeDb, 'devices');
    
    onValue(devicesRef, async (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const updates: { [key: string]: any } = {};
        Object.keys(data).forEach(deviceId => {
          if (data[deviceId].status === 'locked') {
            updates[`${deviceId}/status`] = 'online';
            updates[`${deviceId}/lastActivity`] = new Date().toISOString();
          }
        });
        
        if (Object.keys(updates).length > 0) {
          await set(ref(realtimeDb, 'devices'), updates);
        }
      }
    }, { onlyOnce: true });

    // Envoyer commande globale
    await this.sendGlobalCommand('unlock_all', {});
  }

  // Envoyer un message à un appareil spécifique
  async sendMessage(deviceId: string, content: string, type: 'info' | 'warning' | 'urgent' = 'info', from: string = 'Enseignant'): Promise<void> {
    const messagesRef = ref(realtimeDb, `messages/${deviceId}`);
    const message: Omit<Message, 'id'> = {
      content,
      type,
      timestamp: new Date().toISOString(),
      from,
      to: deviceId
    };
    
    await push(messagesRef, message);
  }

  // Envoyer un message global
  async broadcastMessage(content: string, type: 'info' | 'warning' | 'urgent' = 'info', from: string = 'Enseignant'): Promise<void> {
    const messagesRef = ref(realtimeDb, 'messages/global');
    const message: Omit<Message, 'id'> = {
      content,
      type,
      timestamp: new Date().toISOString(),
      from
    };
    
    await push(messagesRef, message);
  }

  // Écouter les messages pour un appareil
  onMessagesChange(deviceId: string, callback: (messages: Message[]) => void): () => void {
    const deviceMessagesRef = ref(realtimeDb, `messages/${deviceId}`);
    const globalMessagesRef = ref(realtimeDb, 'messages/global');
    
    let deviceMessages: Message[] = [];
    let globalMessages: Message[] = [];

    const updateMessages = () => {
      const allMessages = [...deviceMessages, ...globalMessages]
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      callback(allMessages);
    };

    const deviceUnsubscribe = onValue(deviceMessagesRef, (snapshot) => {
      const data = snapshot.val();
      deviceMessages = data ? Object.entries(data).map(([id, msg]: [string, any]) => ({
        id,
        ...msg
      })) : [];
      updateMessages();
    });

    const globalUnsubscribe = onValue(globalMessagesRef, (snapshot) => {
      const data = snapshot.val();
      globalMessages = data ? Object.entries(data).map(([id, msg]: [string, any]) => ({
        id,
        ...msg
      })) : [];
      updateMessages();
    });

    return () => {
      off(deviceMessagesRef, 'value', deviceUnsubscribe);
      off(globalMessagesRef, 'value', globalUnsubscribe);
    };
  }

  // Envoyer une commande à un appareil
  private async sendCommand(deviceId: string, command: string, data: any): Promise<void> {
    const commandRef = ref(realtimeDb, `commands/${deviceId}`);
    await push(commandRef, {
      command,
      data,
      timestamp: new Date().toISOString()
    });
  }

  // Envoyer une commande globale
  private async sendGlobalCommand(command: string, data: any): Promise<void> {
    const commandRef = ref(realtimeDb, 'commands/global');
    await push(commandRef, {
      command,
      data,
      timestamp: new Date().toISOString()
    });
  }

  // Écouter les commandes pour un appareil
  onCommandsChange(deviceId: string, callback: (command: any) => void): () => void {
    const deviceCommandsRef = ref(realtimeDb, `commands/${deviceId}`);
    const globalCommandsRef = ref(realtimeDb, 'commands/global');

    const deviceUnsubscribe = onValue(deviceCommandsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        Object.values(data).forEach((command: any) => {
          callback(command);
        });
        // Nettoyer les commandes après traitement
        remove(deviceCommandsRef);
      }
    });

    const globalUnsubscribe = onValue(globalCommandsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        Object.values(data).forEach((command: any) => {
          callback(command);
        });
      }
    });

    return () => {
      off(deviceCommandsRef, 'value', deviceUnsubscribe);
      off(globalCommandsRef, 'value', globalUnsubscribe);
    };
  }

  // Mettre à jour le statut d'un appareil
  async updateDeviceStatus(deviceId: string, updates: Partial<Device>): Promise<void> {
    const deviceRef = ref(realtimeDb, `devices/${deviceId}`);
    await set(deviceRef, {
      ...updates,
      lastActivity: new Date().toISOString()
    });
  }

  // Demander le partage d'écran
  async requestScreenShare(deviceId: string): Promise<void> {
    await this.sendCommand(deviceId, 'screen_share_request', {});
  }

  // Demander le contrôle à distance
  async requestRemoteControl(deviceId: string): Promise<void> {
    await this.sendCommand(deviceId, 'remote_control_request', {});
  }

  // Nettoyer les ressources
  cleanup(): void {
    this.deviceListeners.forEach(unsubscribe => unsubscribe());
    this.messageListeners.forEach(unsubscribe => unsubscribe());
    this.deviceListeners.clear();
    this.messageListeners.clear();
  }
}

// Instance singleton
export const firebaseService = new FirebaseService();