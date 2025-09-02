import React, { useState } from 'react';
import { Download, Globe, Monitor, Shield, CheckCircle, AlertCircle, Copy } from 'lucide-react';

interface AgentInstallerProps {
  onClose: () => void;
}

export const AgentInstaller: React.FC<AgentInstallerProps> = ({ onClose }) => {
  const [selectedMethod, setSelectedMethod] = useState<'web' | 'desktop'>('web');
  const [copied, setCopied] = useState(false);
  
  const webAgentUrl = `${window.location.origin}/student-agent`;
  
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(webAgentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full animate-in fade-in duration-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Installation de l'Agent Étudiant
          </h2>
          <p className="text-gray-600">
            Choisissez la méthode d'installation pour les laptops étudiants
          </p>
        </div>

        <div className="p-6">
          {/* Method Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => setSelectedMethod('web')}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedMethod === 'web'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Globe className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">Agent Web</h3>
              <p className="text-sm text-gray-600">
                Lien à ouvrir dans le navigateur. Installation instantanée.
              </p>
              <div className="mt-3 flex items-center text-xs">
                <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-green-600">Recommandé</span>
              </div>
            </button>

            <button
              onClick={() => setSelectedMethod('desktop')}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedMethod === 'desktop'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Download className="w-8 h-8 text-purple-600 mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">App Desktop</h3>
              <p className="text-sm text-gray-600">
                Application à installer sur chaque ordinateur.
              </p>
              <div className="mt-3 flex items-center text-xs">
                <AlertCircle className="w-4 h-4 text-orange-500 mr-1" />
                <span className="text-orange-600">Droits admin requis</span>
              </div>
            </button>
          </div>

          {/* Web Agent Instructions */}
          {selectedMethod === 'web' && (
            <div className="bg-blue-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <Globe className="w-6 h-6 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Agent Web</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lien à partager aux étudiants :
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={webAgentUrl}
                      readOnly
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm"
                    />
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      {copied ? 'Copié!' : 'Copier'}
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <h4 className="font-medium text-gray-900 mb-2">Instructions pour les étudiants :</h4>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                    <li>Ouvrir le lien dans Chrome, Firefox ou Edge</li>
                    <li>Autoriser l'accès à l'écran quand demandé</li>
                    <li>Garder l'onglet ouvert pendant le cours</li>
                    <li>Ne pas fermer le navigateur</li>
                  </ol>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aucune installation
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Compatible tous OS
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mise à jour automatique
                  </div>
                  <div className="flex items-center text-orange-600">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Peut être fermé facilement
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Desktop Agent Instructions */}
          {selectedMethod === 'desktop' && (
            <div className="bg-purple-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <Download className="w-6 h-6 text-purple-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Application Desktop</h3>
              </div>
              
              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <h4 className="font-medium text-gray-900 mb-3">Téléchargements disponibles :</h4>
                  <div className="space-y-2">
                    <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                      <div className="flex items-center">
                        <Monitor className="w-5 h-5 text-gray-600 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">ClassControl-Agent-Windows.exe</div>
                          <div className="text-sm text-gray-500">Pour Windows 10/11</div>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-gray-400" />
                    </button>
                    
                    <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                      <div className="flex items-center">
                        <Monitor className="w-5 h-5 text-gray-600 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">ClassControl-Agent-Mac.dmg</div>
                          <div className="text-sm text-gray-500">Pour macOS 10.15+</div>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-gray-400" />
                    </button>
                    
                    <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                      <div className="flex items-center">
                        <Monitor className="w-5 h-5 text-gray-600 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">ClassControl-Agent-Linux.deb</div>
                          <div className="text-sm text-gray-500">Pour Ubuntu/Debian</div>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <h4 className="font-medium text-gray-900 mb-2">Instructions d'installation :</h4>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                    <li>Télécharger le fichier correspondant à l'OS</li>
                    <li>Exécuter en tant qu'administrateur</li>
                    <li>Suivre l'assistant d'installation</li>
                    <li>L'agent se lance automatiquement au démarrage</li>
                  </ol>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Contrôle complet
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Démarrage automatique
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Plus sécurisé
                  </div>
                  <div className="flex items-center text-orange-600">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Installation complexe
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Fermer
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Déployer les Agents
          </button>
        </div>
      </div>
    </div>
  );
};