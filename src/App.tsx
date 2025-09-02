import React, { useState } from 'react';
import { Navigation } from './components/Navigation';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentView } from './components/StudentView';
import { StudentAgent } from './components/StudentAgent';

function App() {
  const [currentView, setCurrentView] = useState<'teacher' | 'student' | 'agent'>('teacher');

  // Fonction pour détecter le mode depuis l'URL
  const detectModeFromURL = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    
    if (mode === 'student') return 'student';
    if (mode === 'agent') return 'agent';
    if (mode === 'teacher') return 'teacher';
    
    // Vérifier le chemin pour l'agent
    if (window.location.pathname === '/student-agent') return 'agent';
    
    return 'teacher'; // Par défaut
  };

  // Initialiser le mode au chargement et écouter les changements
  React.useEffect(() => {
    // Définir le mode initial
    const initialMode = detectModeFromURL();
    setCurrentView(initialMode);

    const handlePopState = () => {
      const newMode = detectModeFromURL();
      setCurrentView(newMode);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fonction pour changer de vue et mettre à jour l'URL
  const handleViewChange = (view: 'teacher' | 'student') => {
    setCurrentView(view);
    const newUrl = `${window.location.origin}${window.location.pathname}?mode=${view}`;
    window.history.pushState({}, '', newUrl);
  };

  if (currentView === 'agent') {
    return <StudentAgent />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        currentView={currentView} 
        onViewChange={handleViewChange}
      />
      
      {currentView === 'teacher' ? <TeacherDashboard /> : <StudentView />}
    </div>
  );
}

export default App;