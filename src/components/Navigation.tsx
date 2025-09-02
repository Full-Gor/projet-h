import React from 'react';
import { Monitor, Users, BarChart3, GraduationCap } from 'lucide-react';

interface NavigationProps {
  currentView: 'teacher' | 'student';
  onViewChange: (view: 'teacher' | 'student') => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    {
      id: 'teacher',
      label: 'Mode Enseignant',
      icon: GraduationCap,
      description: 'Contrôlez et surveillez les appareils'
    },
    {
      id: 'student',
      label: 'Mode Étudiant',
      icon: Users,
      description: 'Vue depuis un laptop étudiant'
    }
  ];

  return (
    <div className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center py-4">
          <div className="mb-4 text-center">
            <p className="text-sm text-gray-600 mb-2">🧪 <strong>Mode Test :</strong> Ouvrez ces URLs dans différents onglets :</p>
            <div className="flex flex-wrap justify-center gap-2 text-xs">
              <a 
                href={`${window.location.origin}${window.location.pathname}?mode=teacher`}
                className="bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded transition-colors cursor-pointer"
                target="_blank"
                rel="noopener noreferrer"
              >
                Mode Enseignant
              </a>
              <a 
                href={`${window.location.origin}${window.location.pathname}?mode=student`}
                className="bg-green-100 hover:bg-green-200 px-2 py-1 rounded transition-colors cursor-pointer"
                target="_blank"
                rel="noopener noreferrer"
              >
                Mode Étudiant
              </a>
              <a 
                href={`${window.location.origin}${window.location.pathname}?mode=agent`}
                className="bg-purple-100 hover:bg-purple-200 px-2 py-1 rounded transition-colors cursor-pointer"
                target="_blank"
                rel="noopener noreferrer"
              >
                Agent Web
              </a>
            </div>
          </div>
        </div>
        <div className="flex justify-center">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id as 'teacher' | 'student')}
                  className={`flex items-center px-6 py-3 rounded-lg transition-all duration-200 ${
                    currentView === item.id
                      ? 'bg-white shadow-md text-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-2" />
                  <div className="text-left">
                    <div className="font-medium text-sm">{item.label}</div>
                    <div className="text-xs opacity-75">{item.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};