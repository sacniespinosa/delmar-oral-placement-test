
import React from 'react';

interface WavePulseProps {
  isActive: boolean;
}

const WavePulse: React.FC<WavePulseProps> = ({ isActive }) => {
  return (
    <div className="flex items-center justify-center space-x-2 h-16">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`w-2 bg-sky-600 rounded-full transition-all duration-300 ${
            isActive ? 'animate-pulse' : 'h-2 opacity-30'
          }`}
          style={{
            height: isActive ? `${Math.random() * 40 + 20}px` : '8px',
            animationDelay: `${i * 0.1}s`,
          }}
        />
      ))}
    </div>
  );
};

export default WavePulse;
