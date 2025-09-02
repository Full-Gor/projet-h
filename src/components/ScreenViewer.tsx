import React, { useState } from 'react';
import { X, Maximize, Minimize, Monitor, MousePointer, Hand } from 'lucide-react';

interface Device {
  id: string;
  name: string;
  user: string;
  status: 'online' | 'offline' | 'locked';
  lastActivity: string;
  screenPreview: string;
}

interface ScreenViewerProps {
  device: Device;
  onClose: () => void;
}

export const ScreenViewer: React.FC<ScreenViewerProps> = ({ device, onClose }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlMode, setControlMode] = useState<'view' | 'control'>('view');

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleControl = () => {
    setControlMode(prev => prev === 'view' ? 'control' : 'view');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-xl shadow-2xl animate-in fade-in duration-200 ${
        isFullscreen ? 'w-full h-full' : 'max-w-4xl w-full max-h-[90vh]'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center">
            <Monitor className="w-5 h-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">
              Écran de {device.user} - {device.name}
            </h3>
            <span className={`ml-3 px-2 py-1 text-xs rounded-full ${
              device.status === 'online' ? 'bg-green-100 text-green-800' :
              device.status === 'locked' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {device.status === 'online' ? 'En ligne' :
               device.status === 'locked' ? 'Verrouillé' : 'Hors ligne'}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleControl}
              className={`flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                controlMode === 'control' 
                  ? 'bg-orange-600 text-white hover:bg-orange-700' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {controlMode === 'control' ? <MousePointer className="w-4 h-4 mr-1" /> : <Hand className="w-4 h-4 mr-1" />}
              {controlMode === 'control' ? 'Contrôle actif' : 'Mode lecture'}
            </button>
            
            <button
              onClick={toggleFullscreen}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
            
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Screen Content */}
        <div className="p-4">
          <div className={`bg-gray-900 rounded-lg overflow-hidden ${
            isFullscreen ? 'h-[calc(100vh-120px)]' : 'h-96'
          }`}>
            {/* Simulated Desktop */}
            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-600 relative">
              {/* Taskbar */}
              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gray-800 bg-opacity-90 flex items-center px-4">
                <div className="w-8 h-8 bg-blue-600 rounded-sm flex items-center justify-center mr-4">
                  <div className="w-4 h-4 bg-white rounded-sm"></div>
                </div>
                <div className="flex space-x-2">
                  <div className="w-10 h-8 bg-gray-700 rounded-sm"></div>
                  <div className="w-10 h-8 bg-gray-600 rounded-sm"></div>
                  <div className="w-10 h-8 bg-gray-700 rounded-sm"></div>
                </div>
                <div className="ml-auto text-white text-sm">14:32</div>
              </div>

              {/* Desktop Icons */}
              <div className="absolute top-4 left-4 space-y-4">
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <div className="w-6 h-6 bg-white rounded-sm"></div>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <div className="w-6 h-6 bg-white rounded-sm"></div>
                </div>
              </div>

              {/* Active Window */}
              <div className="absolute top-16 left-16 right-16 bottom-16 bg-white rounded-lg shadow-xl">
                <div className="h-8 bg-gray-200 rounded-t-lg flex items-center px-4">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <div className="ml-4 text-sm text-gray-700">Navigateur Web</div>
                </div>
                <div className="p-4 h-full">
                  <div className="w-full h-8 bg-gray-100 rounded mb-4"></div>
                  <div className="space-y-2">
                    <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
                    <div className="w-1/2 h-4 bg-gray-200 rounded"></div>
                    <div className="w-5/6 h-4 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>

              {/* Control Overlay */}
              {controlMode === 'control' && (
                <div className="absolute inset-0 bg-blue-500 bg-opacity-10 flex items-center justify-center">
                  <div className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium">
                    Mode contrôle actif
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};