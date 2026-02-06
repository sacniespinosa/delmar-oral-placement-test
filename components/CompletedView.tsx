import React from 'react';
import { TranscriptionItem } from '../types';

interface CompletedViewProps {
  history: TranscriptionItem[];
  level: string | null;
  onRestart: () => void;
}

const CompletedView: React.FC<CompletedViewProps> = ({ history, level, onRestart }) => {
  return (
    <div className="flex flex-col items-center text-center space-y-6">
      
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl shadow-inner">
        🌱
      </div>

      <h2 className="text-3xl font-bold text-sky-900">Assessment Complete</h2>

      <div className="p-8 bg-sky-50 rounded-3xl border-2 border-sky-100 w-full shadow-inner">
        <p className="text-sky-700 font-bold mb-4 flex items-center justify-center gap-2">
          ✅ Your English Level:
        </p>
        <div className="text-4xl font-extrabold text-sky-600 drop-shadow-sm">
          {level || "Evaluation Pending"}
        </div>
        <p className="mt-4 text-sky-900 font-medium text-sm">
          🌊 Del Mar School of English
        </p>
      </div>

      <div className="space-y-4 text-sky-800 leading-relaxed max-w-md">
        <p className="text-lg">Thank you for sharing! You did really well.</p>
        <p>
          You already communicate in English. With guided practice, your confidence and pronunciation can grow a lot.
        </p>
        <p className="font-semibold text-sky-700">
          Your next step is to join our live classes at Del Mar School of English.
        </p>
      </div>

      {/* BUTTONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-4">

        {/* WRITTEN TEST */}
        <a
          href="https://sacniespinosa.github.io/DelMar-Placement-Test/"
          target="_blank"
          rel="noopener noreferrer"
          className="p-4 bg-white border border-sky-200 rounded-2xl hover:bg-sky-50 transition-all flex flex-col items-center group"
        >
          <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">📝</span>
          <span className="text-sm font-bold text-sky-900">Written Test</span>
          <span className="text-[10px] text-sky-500 uppercase mt-1">
            Complete evaluation
          </span>
        </a>

        {/* JOIN CLASSES – WHATSAPP */}
        <button
          onClick={() => {
            const message = encodeURIComponent(
              `Hola 😊\n\nAcabo de completar mi examen de colocación.\nMi resultado es: ${level}\n\nMe gustaría información sobre las clases disponibles.`
            );

            window.open(
              `https://wa.me/529841882357?text=${message}`,
              "_blank"
            );
          }}
          className="p-4 bg-sky-600 text-white rounded-2xl hover:bg-sky-700 transition-all flex flex-col items-center shadow-lg group"
        >
          <span className="text-3xl mb-2">🎓</span>
          <span className="text-sm font-bold">Join Classes</span>
          <span className="text-[10px] uppercase opacity-80 mt-1">
            Live Guidance
          </span>
        </button>

      </div>

      <button
        onClick={onRestart}
        className="text-sky-400 hover:text-sky-600 text-sm font-semibold underline underline-offset-4 mt-4"
      >
        Take the test again
      </button>

      <div className="w-full mt-8 p-6 bg-white/40 rounded-2xl text-left border border-white/40">
        <h3 className="text-xs font-bold text-sky-900 uppercase mb-3 tracking-widest">
          Conversation Recap
        </h3>
        <div className="max-h-32 overflow-y-auto text-xs text-sky-700 space-y-3 pr-2 custom-scrollbar">
          {history.length > 0 ? (
            history.map((h, i) => (
              <div key={i} className="pb-2 border-b border-sky-100/50 last:border-0">
                <span className="font-bold opacity-60 mr-1">
                  {h.role === 'ai' ? 'Tutor' : 'Student'}:
                </span>
                {h.text}
              </div>
            ))
          ) : (
            <p className="italic opacity-50">No conversation recorded.</p>
          )}
        </div>
      </div>

    </div>
  );
};

export default CompletedView;
