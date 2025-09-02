import React, { useState } from 'react';
import { X, Send, MessageSquare } from 'lucide-react';

interface MessageModalProps {
  deviceName: string;
  onClose: () => void;
  onSend: (message: string) => void;
}

export const MessageModal: React.FC<MessageModalProps> = ({ deviceName, onClose, onSend }) => {
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'info' | 'warning' | 'urgent'>('info');

  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
      setMessage('');
    }
  };

  const quickMessages = [
    'Veuillez vous concentrer sur le cours',
    'Fermez les applications non autorisées',
    'Pause de 5 minutes',
    'Rejoignez la session de partage d\'écran'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <MessageSquare className="w-5 h-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">
              Message à {deviceName}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Message Type */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de message
            </label>
            <div className="flex space-x-2">
              {(['info', 'warning', 'urgent'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setMessageType(type)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    messageType === type
                      ? type === 'info' ? 'bg-blue-100 text-blue-800' :
                        type === 'warning' ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {type === 'info' ? 'Information' : 
                   type === 'warning' ? 'Avertissement' : 'Urgent'}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Messages */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Messages rapides
            </label>
            <div className="space-y-2">
              {quickMessages.map((quickMsg, index) => (
                <button
                  key={index}
                  onClick={() => setMessage(quickMsg)}
                  className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {quickMsg}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Message */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message personnalisé
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tapez votre message ici..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSend}
              disabled={!message.trim()}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4 mr-2" />
              Envoyer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};