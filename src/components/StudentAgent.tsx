import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { Monitor, Wifi, Shield, Eye, MessageSquare, Settings } from 'lucide-react';

export const StudentAgent: React.FC = () => {
  const { registerAsStudent, messages } = useWebSocket();
  const [isConnected, setIsConnected] = useState(false);
  const [isScreenShared, setIsScreenShared] = useState(false);
  const [teacherName, setTeacherName] = useState('Prof. Dubois');
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

  useEffect(() => {
    // Simulate connection process
    const timer = setTimeout(() => {
      setConnectionStatus('connected');
      setIsConnected(true);
      
      // S'enregistrer comme étudiant
      const userName = 'Étudiant ' + Math.floor(Math.random() * 100);
      const deviceName = 'Agent-' + Math.floor(Math.random() * 100);
      registerAsStudent(userName, deviceName);
    }, 2000);

    return () => clearTimeout(timer);
  }, [registerAsStudent]);

  const handleScreenShare = async () => {
    try {
      // In a real implementation, this would use Screen Capture API
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false
        });
        setIsScreenShared(true);
        
        // Stop sharing when stream ends
        stream.getVideoTracks()[0].onended = () => {
          setIsScreenShared(false);
        };
      } else {
        alert('Partage d\'écran non supporté par ce navigateur');
      }
    } catch (err) {
      console.error('Erreur lors du partage d\'écran:', err);
    }
  };

  if (connectionStatus === 'connecting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Connexion en cours...
          </h2>
          <p className="text-gray-600">
            Connexion au tableau de bord enseignant
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Status Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Shield className="w-6 h-6 text-green-600 mr-2" />
              <div>
                <span className="font-medium text-gray-900">Agent ClassControl</span>
                <p className="text-xs text-purple-600">🌐 Agent Web</p>
              </div>
              <div className="ml-4 flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                }`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? `Connecté à ${teacherName}` : 'Déconnecté'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center text-sm text-gray-600">
                <Wifi className="w-4 h-4 mr-1" />
                Surveillé
              </div>
              {isScreenShared && (
                <div className="flex items-center text-sm text-red-600">
                  <Eye className="w-4 h-4 mr-1" />
                  Écran partagé
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-200">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Monitor className="w-10 h-10 text-green-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Agent Étudiant Actif
            </h1>
            
            <p className="text-gray-600 mb-8">
              Votre ordinateur est connecté au système de gestion de classe.
            </p>
          </div>

          {/* Connection Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-green-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Wifi className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <h3 className="font-semibold text-gray-900">Connexion</h3>
                  <p className="text-sm text-green-600">Stable</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Connecté au tableau de bord enseignant depuis 5 minutes
              </p>
            </div>

            <div className={`rounded-lg p-6 ${
              isScreenShared ? 'bg-red-50' : 'bg-blue-50'
            }`}>
              <div className="flex items-center mb-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  isScreenShared ? 'bg-red-100' : 'bg-blue-100'
                }`}>
                  <Eye className={`w-6 h-6 ${
                    isScreenShared ? 'text-red-600' : 'text-blue-600'
                  }`} />
                </div>
                <div className="ml-4">
                  <h3 className="font-semibold text-gray-900">Partage d'écran</h3>
                  <p className={`text-sm ${
                    isScreenShared ? 'text-red-600' : 'text-blue-600'
                  }`}>
                    {isScreenShared ? 'Actif' : 'Inactif'}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                {isScreenShared 
                  ? 'Votre écran est visible par l\'enseignant'
                  : 'Votre écran n\'est pas partagé'
                }
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">Partage d'écran</h4>
                <p className="text-sm text-gray-600">
                  Permettre à l'enseignant de voir votre écran
                </p>
              </div>
              <button
                onClick={handleScreenShare}
                disabled={isScreenShared}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  isScreenShared
                    ? 'bg-red-600 text-white cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isScreenShared ? 'Partage actif' : 'Démarrer le partage'}
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">Messages</h4>
                <p className="text-sm text-gray-600">
                  Recevoir des messages de l'enseignant
                </p>
              </div>
              <button className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
                <MessageSquare className="w-4 h-4 mr-2" />
                Voir messages
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">Paramètres</h4>
                <p className="text-sm text-gray-600">
                  Configurer l'agent étudiant
                </p>
              </div>
              <button className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                <Settings className="w-4 h-4 mr-2" />
                Paramètres
              </button>
            </div>
          </div>

          {/* Info Box */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">Information</h4>
            <p className="text-sm text-blue-800">
              Cet agent permet à votre enseignant de surveiller et d'assister votre travail. 
              Toutes les actions sont enregistrées pour des raisons pédagogiques.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};