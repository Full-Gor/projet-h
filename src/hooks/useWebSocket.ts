import { useEffect, useState, useCallback } from 'react';
import { wsService, Device, Message } from '../services/websocket';

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [devices, setDevices] = useState<Device[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    const connectWebSocket = async () => {
      try {
        await wsService.connect();
        setIsConnected(true);
        setConnectionError(null);
      } catch (error) {
        console.error('Erreur de connexion WebSocket:', error);
        setConnectionError('Impossible de se connecter au serveur');
        setIsConnected(false);
      }
    };

    connectWebSocket();

    // Handlers pour les messages
    const handleDevicesList = (message: any) => {
      setDevices(message.data.devices);
    };

    const handleDeviceStatusUpdate = (message: any) => {
      setDevices(prev => prev.map(device => 
        device.id === message.data.deviceId 
          ? { ...device, ...message.data }
          : device
      ));
    };

    const handleMessage = (message: any) => {
      const newMessage: Message = {
        id: Date.now().toString(),
        content: message.data.message,
        type: message.data.messageType,
        timestamp: message.data.timestamp,
        from: message.data.from
      };
      setMessages(prev => [...prev, newMessage]);
    };

    const handleConnectionStatus = (message: any) => {
      setIsConnected(message.data.status === 'connected');
    };

    // Enregistrer les handlers
    wsService.on('devices_list', handleDevicesList);
    wsService.on('device_status_update', handleDeviceStatusUpdate);
    wsService.on('send_message', handleMessage);
    wsService.on('connection_status', handleConnectionStatus);

    // Cleanup
    return () => {
      wsService.off('devices_list', handleDevicesList);
      wsService.off('device_status_update', handleDeviceStatusUpdate);
      wsService.off('send_message', handleMessage);
      wsService.off('connection_status', handleConnectionStatus);
      wsService.disconnect();
    };
  }, []);

  const registerAsTeacher = useCallback((name: string, classroom: string) => {
    wsService.registerAsTeacher(name, classroom);
  }, []);

  const registerAsStudent = useCallback((userName: string, deviceName: string) => {
    wsService.registerAsStudent(userName, deviceName);
  }, []);

  const lockDevice = useCallback((deviceId: string) => {
    wsService.lockDevice(deviceId);
  }, []);

  const unlockDevice = useCallback((deviceId: string) => {
    wsService.unlockDevice(deviceId);
  }, []);

  const lockAllDevices = useCallback(() => {
    wsService.lockAllDevices();
  }, []);

  const unlockAllDevices = useCallback(() => {
    wsService.unlockAllDevices();
  }, []);

  const sendMessage = useCallback((deviceId: string, message: string, type: 'info' | 'warning' | 'urgent' = 'info') => {
    wsService.sendMessageToDevice(deviceId, message, type);
  }, []);

  const broadcastMessage = useCallback((message: string, type: 'info' | 'warning' | 'urgent' = 'info') => {
    wsService.broadcastMessage(message, type);
  }, []);

  const requestScreenShare = useCallback((deviceId: string) => {
    wsService.requestScreenShare(deviceId);
  }, []);

  const requestRemoteControl = useCallback((deviceId: string) => {
    wsService.requestRemoteControl(deviceId);
  }, []);

  return {
    isConnected,
    devices,
    messages,
    connectionError,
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