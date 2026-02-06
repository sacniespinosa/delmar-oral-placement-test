
import React from 'react';

interface LandingViewProps {
  onStart: () => void;
}

const LandingView: React.FC<LandingViewProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center text-center space-y-6">
      <div className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center text-4xl shadow-inner">
        🌊
      </div>
      <h1 className="text-4xl font-bold text-sky-900">
        Del Mar School of English
      </h1>
      <p className="text-xl text-sky-700 italic font-medium">
        Oral Placement Test
      </p>
      <div className="space-y-4 text-sky-800 leading-relaxed max-w-md">
        <p>
          Welcome to a safe space to practice and evaluate your English skills. 
          This is a conversation, not an exam.
        </p>
        <p className="text-sm font-semibold text-sky-600">
          Ocean-like, supportive, and stress-free.
        </p>
      </div>
      <button
        onClick={onStart}
        className="mt-8 px-10 py-4 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-full transition-all transform hover:scale-105 shadow-lg shadow-sky-200 active:scale-95"
      >
        Start My Journey 🚢
      </button>
      <p className="text-xs text-sky-400 mt-4">
        You'll need to allow microphone access for the oral test.
      </p>
    </div>
  );
};

export default LandingView;
