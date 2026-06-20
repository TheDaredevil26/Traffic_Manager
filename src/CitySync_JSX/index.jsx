import React, { useState } from 'react';
import CitySyncLanding from './CitySyncLanding';
import CitySyncSimulation from './CitySyncSimulation';
import './index.css';

export default function CitySyncWeb() {
  const [currentView, setCurrentView] = useState('landing'); // 'landing' or 'simulation'

  if (currentView === 'landing') {
    return (
      <CitySyncLanding 
        onLaunchSimulation={() => setCurrentView('simulation')} 
      />
    );
  }

  return (
    <CitySyncSimulation 
      onExitConsole={() => setCurrentView('landing')} 
    />
  );
}
