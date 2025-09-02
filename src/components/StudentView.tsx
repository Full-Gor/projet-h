import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { Monitor, MessageSquare, Lock, Wifi, Bell } from 'lucide-react';

export const StudentView: React.FC = () => {
  const { isConnected, messages, registerAsStudent } = useWebSocket();
  const [isLocked, setIsLocked] = useState(false);
  const [showMessages, setShowMessages] = useState(false);

  // S'enregistrer comme étudiant au chargement
  useEffect(() => {
    if (isConnected) {
      const userName = 'Étudiant ' + Math.floor(Math.random() * 100);
      const deviceName = 'Laptop-' + Math.floor(Math.random() * 100);
      registerAsStudent(userName, deviceName);
    }
  }, [isConnected, registerAsStudent]);

  // Affichage de l'écran verrouillé
  if (isLocked) {
    return (
      <div className="min-h-screen bg-red-600 flex items-center justify-center">
        <div className="text-center text-white">
          <Lock className="w-24 h-24 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4">Appareil Verrouillé</h1>
          <p className="text-red-200">Votre appareil a été verrouillé par l'enseignant</p>
          <p className="text-red-200 text-sm mt-2">Contactez votre professeur pour débloquer</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Student Status Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Monitor className="w-6 h-6 text-green-600 mr-2" />
              <div>
                <span className="font-medium text-gray-900">Mode Étudiant</span>
                <p className="text-xs text-green-600">👨‍🎓 Laptop Étudiant</p>
              </div>
              <div className="ml-4 flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                }`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connecté au tableau de bord' : 'Déconnecté'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowMessages(!showMessages)}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MessageSquare className="w-5 h-5" />
                {messages.length > 1 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {messages.length}
                  </span>
                )}
              </button>
              
              <div className="flex items-center text-sm text-gray-600">
                <Wifi className="w-4 h-4 mr-1" />
                Surveillé
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-200">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Monitor className="w-10 h-10 text-green-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Session de Cours Active
            </h1>
            
            <p className="text-gray-600 mb-8">
              Votre écran est partagé avec l'enseignant. Continuez votre travail normalement.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 rounded-lg p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Monitor className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Écran Partagé</h3>
                <p className="text-sm text-gray-600">
                  Votre écran est visible par l'enseignant
                </p>
              </div>
              
              <div className="bg-green-50 rounded-lg p-6">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <MessageSquare className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Messages</h3>
                <p className="text-sm text-gray-600">
                  Recevez des instructions en temps réel
                </p>
              </div>
              
              <div className="bg-orange-50 rounded-lg p-6">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Bell className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Notifications</h3>
                <p className="text-sm text-gray-600">
                  Alertes et rappels importants
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Panel */}
        {showMessages && (
          <div className="mt-6 bg-white rounded-xl shadow-md border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Messages de l'enseignant</h3>
            </div>
            <div className="p-4 max-h-64 overflow-y-auto">
              <div className="space-y-3">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-3 rounded-lg ${
                      message.type === 'info' ? 'bg-blue-50 border-l-4 border-blue-500' :
                      message.type === 'warning' ? 'bg-orange-50 border-l-4 border-orange-500' :
                      'bg-red-50 border-l-4 border-red-500'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <p className="text-sm text-gray-900">{message.content}</p>
                      <span className="text-xs text-gray-500 ml-2">{message.timestamp}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">De: {message.from}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};