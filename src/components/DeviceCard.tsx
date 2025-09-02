import React from 'react';
import { Monitor, User, Wifi, WifiOff, Lock, Unlock, MessageSquare, Eye } from 'lucide-react';

interface Device {
  id: string;
  name: string;
  user: string;
  status: 'online' | 'offline' | 'locked';
  lastActivity: string;
  screenPreview: string;
}

interface DeviceCardProps {
  device: Device;
  onControl: (deviceId: string) => void;
  onLock: (deviceId: string) => void;
  onMessage: (deviceId: string) => void;
  onViewScreen: (deviceId: string) => void;
}

export const DeviceCard: React.FC<DeviceCardProps> = ({ 
  device, 
  onControl, 
  onLock, 
  onMessage, 
  onViewScreen 
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-gray-400';
      case 'locked': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <Wifi className="w-4 h-4 text-green-600" />;
      case 'offline': return <WifiOff className="w-4 h-4 text-gray-500" />;
      case 'locked': return <Lock className="w-4 h-4 text-red-600" />;
      default: return <WifiOff className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-200">
      {/* Screen Preview */}
      <div className="relative h-32 bg-gradient-to-br from-blue-100 to-indigo-200 p-4">
        <div className="absolute top-2 right-2">
          <div className={`w-3 h-3 rounded-full ${getStatusColor(device.status)} animate-pulse`}></div>
        </div>
        <div className="w-full h-full bg-white rounded-md shadow-sm flex items-center justify-center">
          <Monitor className="w-8 h-8 text-gray-400" />
          <span className="ml-2 text-xs text-gray-500">Écran {device.name}</span>
        </div>
      </div>

      {/* Device Info */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 flex items-center">
            <User className="w-4 h-4 mr-2 text-blue-600" />
            {device.user}
          </h3>
          {getStatusIcon(device.status)}
        </div>
        
        <p className="text-sm text-gray-600 mb-2">{device.name}</p>
        <p className="text-xs text-gray-500 mb-4">Dernière activité: {device.lastActivity}</p>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onViewScreen(device.id)}
            disabled={device.status === 'offline'}
            className="flex items-center justify-center px-3 py-2 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Eye className="w-3 h-3 mr-1" />
            Voir
          </button>
          
          <button
            onClick={() => onLock(device.id)}
            disabled={device.status === 'offline'}
            className={`flex items-center justify-center px-3 py-2 text-xs rounded-lg transition-colors ${
              device.status === 'locked' 
                ? 'bg-green-600 text-white hover:bg-green-700' 
                : 'bg-red-600 text-white hover:bg-red-700'
            } disabled:bg-gray-300 disabled:cursor-not-allowed`}
          >
            {device.status === 'locked' ? <Unlock className="w-3 h-3 mr-1" /> : <Lock className="w-3 h-3 mr-1" />}
            {device.status === 'locked' ? 'Débloquer' : 'Bloquer'}
          </button>
          
          <button
            onClick={() => onMessage(device.id)}
            disabled={device.status === 'offline'}
            className="flex items-center justify-center px-3 py-2 bg-orange-600 text-white text-xs rounded-lg hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <MessageSquare className="w-3 h-3 mr-1" />
            Message
          </button>
          
          <button
            onClick={() => onControl(device.id)}
            disabled={device.status === 'offline' || device.status === 'locked'}
            className="flex items-center justify-center px-3 py-2 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Monitor className="w-3 h-3 mr-1" />
            Contrôler
          </button>
        </div>
      </div>
    </div>
  );
};