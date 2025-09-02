import { useEffect, useState, useCallback } from 'react';
import { firebaseService, Device, Message } from '../services/firebaseService';

export function useFirebase() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);

  useEffect(() => {
    // Générer un ID unique pour cette session
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setCurrentDeviceId(sessionId);
    setIsConnected(true);
    setConnectionError(null);

    // Écouter les changements d'appareils
    const unsubscribeDevices = firebaseService.onDevicesChange((updatedDevices) => {
      setDevices(updatedDevices);
    });

    // Cleanup
    return () => {
      unsubscribeDevices();
      firebaseService.cleanup();
    };
  }, []);

  const registerAsTeacher = useCallback(async (name: string, classroom: string) => {
    if (!currentDeviceId) return;
    
    try {
      await firebaseService.registerTeacher(currentDeviceId, name, classroom);
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement enseignant:', error);
      setConnectionError('Erreur d\'enregistrement enseignant');
    }
  }, [currentDeviceId]);

  const registerAsStudent = useCallback(async (userName: string, deviceName: string) => {
    if (!currentDeviceId) return;
    
    try {
      await firebaseService.registerDevice(currentDeviceId, userName, deviceName);
      
      // Écouter les messages pour cet appareil
      const unsubscribeMessages = firebaseService.onMessagesChange(currentDeviceId, (updatedMessages) => {
        setMessages(updatedMessages);
      });

      // Écouter les commandes pour cet appareil
      const unsubscribeCommands = firebaseService.onCommandsChange(currentDeviceId, (command) => {
        handleCommand(command);
      });

      // Stocker les unsubscribe functions pour le cleanup
      return () => {
        unsubscribeMessages();
        unsubscribeCommands();
      };
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement étudiant:', error);
      setConnectionError('Erreur d\'enregistrement étudiant');
    }
  }, [currentDeviceId]);

  const handleCommand = (command: any) => {
    switch (command.command) {
      case 'lock':
        // Simuler le verrouillage de l'écran
        console.log('Appareil verrouillé par l\'enseignant');
        break;
      case 'unlock':
        // Simuler le déverrouillage
        console.log('Appareil déverrouillé par l\'enseignant');
        break;
      case 'screen_share_request':
        // Demander à l'utilisateur d'autoriser le partage d'écran
        console.log('Demande de partage d\'écran reçue');
        break;
      case 'remote_control_request':
        // Demander l'autorisation pour le contrôle à distance
        console.log('Demande de contrôle à distance reçue');
        break;
      default:
        console.log('Commande inconnue:', command);
    }
  };

  const lockDevice = useCallback(async (deviceId: string) => {
    try {
      await firebaseService.lockDevice(deviceId);
    } catch (error) {
      console.error('Erreur lors du verrouillage:', error);
    }
  }, []);

  const unlockDevice = useCallback(async (deviceId: string) => {
    try {
      await firebaseService.unlockDevice(deviceId);
    } catch (error) {
      console.error('Erreur lors du déverrouillage:', error);
    }
  }, []);

  const lockAllDevices = useCallback(async () => {
    try {
      await firebaseService.lockAllDevices();
    } catch (error) {
      console.error('Erreur lors du verrouillage global:', error);
    }
  }, []);

  const unlockAllDevices = useCallback(async () => {
    try {
      await firebaseService.unlockAllDevices();
    } catch (error) {
      console.error('Erreur lors du déverrouillage global:', error);
    }
  }, []);

  const sendMessage = useCallback(async (deviceId: string, message: string, type: 'info' | 'warning' | 'urgent' = 'info') => {
    try {
      await firebaseService.sendMessage(deviceId, message, type);
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
    }
  }, []);

  const broadcastMessage = useCallback(async (message: string, type: 'info' | 'warning' | 'urgent' = 'info') => {
    try {
      await firebaseService.broadcastMessage(message, type);
    } catch (error) {
      console.error('Erreur lors de la diffusion:', error);
    }
  }, []);

  const requestScreenShare = useCallback(async (deviceId: string) => {
    try {
      await firebaseService.requestScreenShare(deviceId);
    } catch (error) {
      console.error('Erreur lors de la demande de partage:', error);
    }
  }, []);

  const requestRemoteControl = useCallback(async (deviceId: string) => {
    try {
      await firebaseService.requestRemoteControl(deviceId);
    } catch (error) {
      console.error('Erreur lors de la demande de contrôle:', error);
    }
  }, []);

  return {
    isConnected,
    devices,
    messages,
    connectionError,
    currentDeviceId,
    registerAsTeacher,
    registerAsStudent,
    lockDevice,
    unlockDevice,
    lockAllDevices,
    unlockAllDevices,
    sendMessage,
    broadcastMessage,
    requestScreenShare,
    requestRemoteControl
  };
}