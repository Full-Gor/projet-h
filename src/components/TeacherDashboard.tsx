import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { DeviceCard } from './DeviceCard';
import { MessageModal } from './MessageModal';
import { ScreenViewer } from './ScreenViewer';
import { AgentInstaller } from './AgentInstaller';
import { 
  Users, 
  Monitor, 
  Lock, 
  Unlock, 
  RefreshCw, 
  Settings, 
  Bell,
  Activity,
  Download
} from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const {
    isConnected,
    devices,
    connectionError,
    registerAsTeacher,
    lockDevice,
    unlockDevice,
    lockAllDevices,
    unlockAllDevices,
    sendMessage,
    requestScreenShare,
    requestRemoteControl
  } = useWebSocket();

  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showScreenViewer, setShowScreenViewer] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showAgentInstaller, setShowAgentInstaller] = useState(false);

  // S'enregistrer comme enseignant au chargement
  useEffect(() => {
    if (isConnected) {
      registerAsTeacher('Prof. Dubois', 'Salle 101');
    }
  }, [isConnected, registerAsTeacher]);

  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const lockedDevices = devices.filter(d => d.status === 'locked').length;
  const offlineDevices = devices.filter(d => d.status === 'offline').length;

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleLockAll = () => {
    lockAllDevices();
  };

  const handleUnlockAll = () => {
    unlockAllDevices();
  };

  const handleDeviceLock = (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    if (device) {
      if (device.status === 'locked') {
        unlockDevice(deviceId);
      } else {
        lockDevice(deviceId);
      }
    }
  };

  const handleDeviceMessage = (deviceId: string) => {
    setSelectedDevice(deviceId);
    setShowMessageModal(true);
  };

  const handleViewScreen = (deviceId: string) => {
    setSelectedDevice(deviceId);
    setShowScreenViewer(true);
  };

  const handleControl = (deviceId: string) => {
    requestRemoteControl(deviceId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Monitor className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ClassControl Pro</h1>
                <p className="text-sm text-blue-600">👨‍🏫 Mode Enseignant</p>
              </div>
              {!isConnected && (
                <span className="ml-4 px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full">
                  Déconnecté
                </span>
              )}
              {connectionError && (
                <span className="ml-4 px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full">
                  {connectionError}
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Actualiser
              </button>
              
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En ligne</p>
                <p className="text-2xl font-bold text-gray-900">{onlineDevices}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <Lock className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Verrouillés</p>
                <p className="text-2xl font-bold text-gray-900">{lockedDevices}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-lg">
                <Monitor className="w-6 h-6 text-gray-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Hors ligne</p>
                <p className="text-2xl font-bold text-gray-900">{offlineDevices}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{devices.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Control Actions */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions globales</h2>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleLockAll}
              className="flex items-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Lock className="w-4 h-4 mr-2" />
              Verrouiller tout
            </button>
            
            <button
              onClick={handleUnlockAll}
              className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Unlock className="w-4 h-4 mr-2" />
              Déverrouiller tout
            </button>
            
            <button className="flex items-center px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
              <Bell className="w-4 h-4 mr-2" />
              Message global
            </button>
            
            <button
              onClick={() => setShowAgentInstaller(true)}
              className="flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Installer Agents
            </button>
          </div>
        </div>

        {/* Devices Grid */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Appareils connectés</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {devices.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
                onControl={handleControl}
                onLock={handleDeviceLock}
                onMessage={handleDeviceMessage}
                onViewScreen={handleViewScreen}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showMessageModal && selectedDevice && (
        <MessageModal
          deviceName={devices.find(d => d.id === selectedDevice)?.name || ''}
          onClose={() => setShowMessageModal(false)}
          onSend={(message) => {
            if (selectedDevice) {
              sendMessage(selectedDevice, message);
            }
            setShowMessageModal(false);
          }}
        />
      )}

      {showScreenViewer && selectedDevice && (
        <ScreenViewer
          device={devices.find(d => d.id === selectedDevice)!}
          onClose={() => setShowScreenViewer(false)}
        />
      )}

      {showAgentInstaller && (
        <AgentInstaller onClose={() => setShowAgentInstaller(false)} />
      )}
    </div>
  );
};