const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);

// Configuration CORS
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());

// WebSocket Server
const wss = new WebSocket.Server({ server });

// Stockage des connexions
const connections = new Map();
const devices = new Map();
const teachers = new Map();

// Types de messages
const MESSAGE_TYPES = {
  // Connexion
  REGISTER_TEACHER: 'register_teacher',
  REGISTER_STUDENT: 'register_student',
  
  // Contrôle des appareils
  LOCK_DEVICE: 'lock_device',
  UNLOCK_DEVICE: 'unlock_device',
  LOCK_ALL: 'lock_all',
  UNLOCK_ALL: 'unlock_all',
  
  // Messages
  SEND_MESSAGE: 'send_message',
  BROADCAST_MESSAGE: 'broadcast_message',
  
  // Écran
  SCREEN_SHARE_REQUEST: 'screen_share_request',
  SCREEN_SHARE_START: 'screen_share_start',
  SCREEN_SHARE_STOP: 'screen_share_stop',
  SCREEN_DATA: 'screen_data',
  
  // Contrôle à distance
  REMOTE_CONTROL_REQUEST: 'remote_control_request',
  REMOTE_CONTROL_START: 'remote_control_start',
  REMOTE_CONTROL_STOP: 'remote_control_stop',
  MOUSE_EVENT: 'mouse_event',
  KEYBOARD_EVENT: 'keyboard_event',
  
  // Statut
  DEVICE_STATUS_UPDATE: 'device_status_update',
  DEVICES_LIST: 'devices_list',
  CONNECTION_STATUS: 'connection_status'
};

// Fonction pour envoyer un message à une connexion spécifique
function sendToConnection(connectionId, message) {
  const connection = connections.get(connectionId);
  if (connection && connection.ws.readyState === WebSocket.OPEN) {
    connection.ws.send(JSON.stringify(message));
    return true;
  }
  return false;
}

// Fonction pour diffuser un message à tous les enseignants
function broadcastToTeachers(message) {
  teachers.forEach((teacher, teacherId) => {
    sendToConnection(teacherId, message);
  });
}

// Fonction pour diffuser un message à tous les étudiants
function broadcastToStudents(message) {
  devices.forEach((device, deviceId) => {
    sendToConnection(deviceId, message);
  });
}

// Fonction pour obtenir la liste des appareils
function getDevicesList() {
  const devicesList = Array.from(devices.values()).map(device => ({
    id: device.id,
    name: device.name,
    user: device.user,
    status: device.status,
    lastActivity: device.lastActivity,
    ipAddress: device.ipAddress
  }));
  return devicesList;
}

// Gestion des connexions WebSocket
wss.on('connection', (ws, req) => {
  const connectionId = uuidv4();
  const clientIP = req.socket.remoteAddress;
  
  console.log(`Nouvelle connexion: ${connectionId} depuis ${clientIP}`);
  
  connections.set(connectionId, {
    ws,
    id: connectionId,
    connectedAt: new Date(),
    ipAddress: clientIP
  });

  // Gestion des messages
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      console.log(`Message reçu de ${connectionId}:`, message.type);
      
      switch (message.type) {
        case MESSAGE_TYPES.REGISTER_TEACHER:
          handleTeacherRegistration(connectionId, message.data);
          break;
          
        case MESSAGE_TYPES.REGISTER_STUDENT:
          handleStudentRegistration(connectionId, message.data);
          break;
          
        case MESSAGE_TYPES.LOCK_DEVICE:
          handleLockDevice(message.data.deviceId);
          break;
          
        case MESSAGE_TYPES.UNLOCK_DEVICE:
          handleUnlockDevice(message.data.deviceId);
          break;
          
        case MESSAGE_TYPES.LOCK_ALL:
          handleLockAll();
          break;
          
        case MESSAGE_TYPES.UNLOCK_ALL:
          handleUnlockAll();
          break;
          
        case MESSAGE_TYPES.SEND_MESSAGE:
          handleSendMessage(message.data);
          break;
          
        case MESSAGE_TYPES.BROADCAST_MESSAGE:
          handleBroadcastMessage(message.data);
          break;
          
        case MESSAGE_TYPES.SCREEN_SHARE_REQUEST:
          handleScreenShareRequest(message.data);
          break;
          
        case MESSAGE_TYPES.SCREEN_SHARE_START:
          handleScreenShareStart(connectionId, message.data);
          break;
          
        case MESSAGE_TYPES.SCREEN_DATA:
          handleScreenData(connectionId, message.data);
          break;
          
        case MESSAGE_TYPES.REMOTE_CONTROL_REQUEST:
          handleRemoteControlRequest(message.data);
          break;
          
        case MESSAGE_TYPES.MOUSE_EVENT:
          handleMouseEvent(message.data);
          break;
          
        case MESSAGE_TYPES.KEYBOARD_EVENT:
          handleKeyboardEvent(message.data);
          break;
          
        case MESSAGE_TYPES.DEVICE_STATUS_UPDATE:
          handleDeviceStatusUpdate(connectionId, message.data);
          break;
          
        default:
          console.log(`Type de message non reconnu: ${message.type}`);
      }
    } catch (error) {
      console.error('Erreur lors du traitement du message:', error);
    }
  });

  // Gestion de la déconnexion
  ws.on('close', () => {
    console.log(`Connexion fermée: ${connectionId}`);
    handleDisconnection(connectionId);
  });

  // Gestion des erreurs
  ws.on('error', (error) => {
    console.error(`Erreur WebSocket pour ${connectionId}:`, error);
  });
});

// Handlers pour les différents types de messages

function handleTeacherRegistration(connectionId, data) {
  const teacher = {
    id: connectionId,
    name: data.name || 'Enseignant',
    classroom: data.classroom || 'Classe 1',
    connectedAt: new Date()
  };
  
  teachers.set(connectionId, teacher);
  
  // Envoyer la liste des appareils connectés
  sendToConnection(connectionId, {
    type: MESSAGE_TYPES.DEVICES_LIST,
    data: { devices: getDevicesList() }
  });
  
  console.log(`Enseignant enregistré: ${teacher.name}`);
}

function handleStudentRegistration(connectionId, data) {
  const device = {
    id: connectionId,
    name: data.deviceName || `Device-${connectionId.slice(0, 8)}`,
    user: data.userName || 'Étudiant',
    status: 'online',
    lastActivity: new Date().toISOString(),
    ipAddress: connections.get(connectionId)?.ipAddress,
    screenSharing: false,
    remoteControlled: false
  };
  
  devices.set(connectionId, device);
  
  // Notifier tous les enseignants
  broadcastToTeachers({
    type: MESSAGE_TYPES.DEVICES_LIST,
    data: { devices: getDevicesList() }
  });
  
  // Confirmer l'enregistrement à l'étudiant
  sendToConnection(connectionId, {
    type: MESSAGE_TYPES.CONNECTION_STATUS,
    data: { status: 'connected', deviceId: connectionId }
  });
  
  console.log(`Étudiant enregistré: ${device.user} (${device.name})`);
}

function handleLockDevice(deviceId) {
  const device = devices.get(deviceId);
  if (device) {
    device.status = 'locked';
    device.lastActivity = new Date().toISOString();
    
    // Notifier l'appareil
    sendToConnection(deviceId, {
      type: MESSAGE_TYPES.LOCK_DEVICE,
      data: { locked: true }
    });
    
    // Notifier les enseignants
    broadcastToTeachers({
      type: MESSAGE_TYPES.DEVICE_STATUS_UPDATE,
      data: { deviceId, status: 'locked' }
    });
  }
}

function handleUnlockDevice(deviceId) {
  const device = devices.get(deviceId);
  if (device) {
    device.status = 'online';
    device.lastActivity = new Date().toISOString();
    
    // Notifier l'appareil
    sendToConnection(deviceId, {
      type: MESSAGE_TYPES.UNLOCK_DEVICE,
      data: { locked: false }
    });
    
    // Notifier les enseignants
    broadcastToTeachers({
      type: MESSAGE_TYPES.DEVICE_STATUS_UPDATE,
      data: { deviceId, status: 'online' }
    });
  }
}

function handleLockAll() {
  devices.forEach((device, deviceId) => {
    if (device.status === 'online') {
      handleLockDevice(deviceId);
    }
  });
}

function handleUnlockAll() {
  devices.forEach((device, deviceId) => {
    if (device.status === 'locked') {
      handleUnlockDevice(deviceId);
    }
  });
}

function handleSendMessage(data) {
  const { deviceId, message, type, from } = data;
  
  // Envoyer le message à l'appareil spécifique
  sendToConnection(deviceId, {
    type: MESSAGE_TYPES.SEND_MESSAGE,
    data: {
      message,
      messageType: type || 'info',
      from: from || 'Enseignant',
      timestamp: new Date().toISOString()
    }
  });
}

function handleBroadcastMessage(data) {
  const { message, type, from } = data;
  
  // Diffuser le message à tous les appareils
  broadcastToStudents({
    type: MESSAGE_TYPES.SEND_MESSAGE,
    data: {
      message,
      messageType: type || 'info',
      from: from || 'Enseignant',
      timestamp: new Date().toISOString()
    }
  });
}

function handleScreenShareRequest(data) {
  const { deviceId } = data;
  
  // Demander à l'appareil de commencer le partage d'écran
  sendToConnection(deviceId, {
    type: MESSAGE_TYPES.SCREEN_SHARE_REQUEST,
    data: {}
  });
}

function handleScreenShareStart(connectionId, data) {
  const device = devices.get(connectionId);
  if (device) {
    device.screenSharing = true;
    
    // Notifier les enseignants
    broadcastToTeachers({
      type: MESSAGE_TYPES.SCREEN_SHARE_START,
      data: { deviceId: connectionId }
    });
  }
}

function handleScreenData(connectionId, data) {
  // Relayer les données d'écran aux enseignants
  broadcastToTeachers({
    type: MESSAGE_TYPES.SCREEN_DATA,
    data: {
      deviceId: connectionId,
      screenData: data.screenData,
      timestamp: new Date().toISOString()
    }
  });
}

function handleRemoteControlRequest(data) {
  const { deviceId } = data;
  
  // Demander à l'appareil d'accepter le contrôle à distance
  sendToConnection(deviceId, {
    type: MESSAGE_TYPES.REMOTE_CONTROL_REQUEST,
    data: {}
  });
}

function handleMouseEvent(data) {
  const { deviceId, event } = data;
  
  // Relayer l'événement souris à l'appareil
  sendToConnection(deviceId, {
    type: MESSAGE_TYPES.MOUSE_EVENT,
    data: event
  });
}

function handleKeyboardEvent(data) {
  const { deviceId, event } = data;
  
  // Relayer l'événement clavier à l'appareil
  sendToConnection(deviceId, {
    type: MESSAGE_TYPES.KEYBOARD_EVENT,
    data: event
  });
}

function handleDeviceStatusUpdate(connectionId, data) {
  const device = devices.get(connectionId);
  if (device) {
    device.lastActivity = new Date().toISOString();
    
    // Notifier les enseignants
    broadcastToTeachers({
      type: MESSAGE_TYPES.DEVICE_STATUS_UPDATE,
      data: { deviceId: connectionId, ...data }
    });
  }
}

function handleDisconnection(connectionId) {
  // Supprimer de la liste des connexions
  connections.delete(connectionId);
  
  // Si c'était un enseignant
  if (teachers.has(connectionId)) {
    teachers.delete(connectionId);
    console.log(`Enseignant déconnecté: ${connectionId}`);
  }
  
  // Si c'était un étudiant
  if (devices.has(connectionId)) {
    devices.delete(connectionId);
    
    // Notifier les enseignants
    broadcastToTeachers({
      type: MESSAGE_TYPES.DEVICES_LIST,
      data: { devices: getDevicesList() }
    });
    
    console.log(`Étudiant déconnecté: ${connectionId}`);
  }
}

// Routes API REST (optionnelles)
app.get('/api/devices', (req, res) => {
  res.json({ devices: getDevicesList() });
});

app.get('/api/stats', (req, res) => {
  res.json({
    totalDevices: devices.size,
    onlineDevices: Array.from(devices.values()).filter(d => d.status === 'online').length,
    lockedDevices: Array.from(devices.values()).filter(d => d.status === 'locked').length,
    teachers: teachers.size,
    connections: connections.size
  });
});

// Heartbeat pour maintenir les connexions
setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.ping();
    }
  });
}, 30000);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Serveur WebSocket démarré sur le port ${PORT}`);
  console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}`);
  console.log(`🌐 API REST: http://localhost:${PORT}/api`);
});