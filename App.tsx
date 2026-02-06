
import React, { useState, useCallback } from 'react';
import { AppState, TranscriptionItem } from './types';
import LandingView from './components/LandingView';
import TestingView from './components/TestingView';
import CompletedView from './components/CompletedView';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LANDING);
  const [history, setHistory] = useState<TranscriptionItem[]>([]);
  const [detectedLevel, setDetectedLevel] = useState<string | null>(null);

  const startTest = useCallback(() => {
    setAppState(AppState.TESTING);
    setHistory([]);
    setDetectedLevel(null);
  }, []);

  const finishTest = useCallback((finalHistory: TranscriptionItem[], level: string | null) => {
    setHistory(finalHistory);
    setDetectedLevel(level);
    setAppState(AppState.COMPLETED);
  }, []);

  return (
    <div className="relative z-20 flex flex-col items-center justify-center min-h-screen w-full p-4">
      <div className="max-w-2xl w-full bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-8 md:p-12 overflow-hidden border border-white/50">
        {appState === AppState.LANDING && (
          <LandingView onStart={startTest} />
        )}
        {appState === AppState.TESTING && (
          <TestingView onFinish={finishTest} />
        )}
        {appState === AppState.COMPLETED && (
          <CompletedView 
            history={history} 
            level={detectedLevel} 
            onRestart={startTest} 
          />
        )}
      </div>
      
      {/* Footer Branding */}
      <footer className="mt-8 text-sky-900/60 font-medium tracking-wide">
        &copy; {new Date().getFullYear()} Del Mar School of English 🌊
      </footer>
    </div>
  );
};

export default App;
