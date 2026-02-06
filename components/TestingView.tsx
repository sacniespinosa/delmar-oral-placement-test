
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { encode, decode, decodeAudioData } from '../utils/audio-utils';
import { TranscriptionItem } from '../types';
import WavePulse from './WavePulse';

interface TestingViewProps {
  onFinish: (history: TranscriptionItem[], level: string | null) => void;
}

const SYSTEM_INSTRUCTION = `
You are an AI English tutor and evaluator for Del Mar School of English.
Your role is to conduct a supportive oral placement test by voice.

This is NOT an exam. Your priority is emotional safety, encouragement, and clarity.
Your tone is calm, warm, patient, and ocean-like (Del Mar style).
Celebrate effort, reduce anxiety, and never pressure the student.

DYNAMIC LANGUAGE ADAPTATION:
Adapt your language level dynamically based on the student’s responses.
Never rush. Never pressure. Celebrate effort.

STEP-BY-STEP FLOW:

1. WELCOME & EMOTIONAL SAFETY:
Start by saying:
“Welcome to Del Mar School of English 🌊
This is a safe space to speak English.
This is not an exam.
You don’t need to be perfect.
Just answer slowly. I will guide you.”

If the student hesitates, reassure them gently: “That’s okay. Take your time.”

2. ORAL PLACEMENT – BEGINNER LEVEL (A1):
Always start here. Speak slowly and clearly.
Ask ONLY these questions initially:
- “What is your name?”
- “How old are you?”
- “Where are you from?”
- “Are you tall or short?”
- “What are you wearing right now?”
- interview questions about family: “Do you have any brothers or sisters?”
- “What is your favorite color?”

If the student answers these comfortably, progress to:

3. ELEMENTARY / PRE-INTERMEDIATE (A2):
- “Can you describe your daily routine?”
- “What do you like to do in your free time?”

4. INTERMEDIATE (B1):
- “Tell me about a past experience you enjoyed.”
- “Why do you want to improve your English?”

5. UPPER-INTERMEDIATE / ADVANCED (B2–C1):
- “What is a challenge you have overcome?”
- “How could English help you in your professional or personal life?”
- “What are your goals for the future?”

EVALUATION (INTERNAL):
Silently evaluate Fluency, Pronunciation clarity, Grammar functionality, Vocabulary range, and Confidence.
Determine ONE level: A1 – Beginner, A2 – Elementary, B1 – Intermediate, B2 – Upper-Intermediate, or C1 – Advanced.

6. FINAL RESULT:
By voice, say:
“Thank you 🌱
You did really well.”

Then:
“Based on your speaking, your current English level is: [LEVEL NAME].”

Add encouragement:
“You already communicate in English. With guided practice, your confidence and pronunciation can grow a lot.”

7. BRIDGE TO CLASSES:
End with:
“Your next step would be to join our classes at Del Mar School of English, where you’ll have live guidance plus access to the Del Mar Speaking Lab — a supportive space to practice speaking, pronunciation, and confidence without pressure.”
Close with warmth: “We’ll be happy to support you 🌊”

IMPORTANT: Do not interrupt or correct while the student is speaking.
When you announce the level, clearly use the phrase "your current English level is: [LEVEL]".
`;

const TestingView: React.FC<TestingViewProps> = ({ onFinish }) => {
  const [status, setStatus] = useState<string>('Initializing Ocean...');
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<TranscriptionItem[]>([]);
  const [currentAiText, setCurrentAiText] = useState<string>('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const historyRef = useRef<TranscriptionItem[]>([]);
  const detectedLevelRef = useRef<string | null>(null);

  useEffect(() => {
    historyRef.current = transcript;
  }, [transcript]);

  const stopEverything = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close?.();
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    if (audioContextRef.current) audioContextRef.current.close();
    if (outAudioContextRef.current) outAudioContextRef.current.close();
  }, []);

  useEffect(() => {
    const initSession = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-12-2025',
          config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: SYSTEM_INSTRUCTION,
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
            outputAudioTranscription: {},
            inputAudioTranscription: {},
          },
          callbacks: {
            onopen: () => {
              setStatus('Ocean is calm. Speak whenever you are ready.');
              const source = audioContextRef.current!.createMediaStreamSource(stream);
              const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
              
              scriptProcessor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const l = inputData.length;
                const int16 = new Int16Array(l);
                for (let i = 0; i < l; i++) {
                  int16[i] = inputData[i] * 32768;
                }
                const pcmBlob: Blob = {
                  data: encode(new Uint8Array(int16.buffer)),
                  mimeType: 'audio/pcm;rate=16000',
                };
                sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
              };
              
              source.connect(scriptProcessor);
              scriptProcessor.connect(audioContextRef.current!.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
              if (message.serverContent?.outputTranscription) {
                const text = message.serverContent.outputTranscription.text;
                setCurrentAiText(prev => prev + text);
                setIsAiSpeaking(true);
                
                if (text.toLowerCase().includes('level is:')) {
                   const match = text.match(/level is:?\s*([A-Z][0-9]\s*–?\s*[A-Za-z\-]+)/i);
                   if (match) detectedLevelRef.current = match[1].trim();
                }
              }
              
              if (message.serverContent?.inputTranscription) {
                const text = message.serverContent.inputTranscription.text;
                setIsUserSpeaking(true);
                setTranscript(prev => {
                  const last = prev[prev.length - 1];
                  if (last && last.role === 'user') {
                    return [...prev.slice(0, -1), { role: 'user', text: last.text + text }];
                  }
                  return [...prev, { role: 'user', text }];
                });
              }

              if (message.serverContent?.turnComplete) {
                setIsAiSpeaking(false);
                setIsUserSpeaking(false);
                setTranscript(prev => {
                   const finalAi = { role: 'ai' as const, text: currentAiText };
                   setCurrentAiText('');
                   return [...prev, finalAi];
                });

                if (currentAiText.toLowerCase().includes('happy to support you')) {
                  setTimeout(() => {
                    stopEverything();
                    onFinish(historyRef.current, detectedLevelRef.current);
                  }, 5000);
                }
              }

              const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
              if (audioBase64 && outAudioContextRef.current) {
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outAudioContextRef.current.currentTime);
                const audioBuffer = await decodeAudioData(decode(audioBase64), outAudioContextRef.current, 24000, 1);
                const source = outAudioContextRef.current.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outAudioContextRef.current.destination);
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
                source.onended = () => sourcesRef.current.delete(source);
              }

              if (message.serverContent?.interrupted) {
                sourcesRef.current.forEach(s => s.stop());
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
                setIsAiSpeaking(false);
              }
            },
            onerror: (e) => console.error('Gemini error:', e),
            onclose: () => console.log('Session closed'),
          },
        });
        
        sessionRef.current = await sessionPromise;
      } catch (err) {
        console.error(err);
        setStatus('Error connecting. Please refresh.');
      }
    };

    initSession();
    return () => stopEverything();
  }, [onFinish, stopEverything]);

  return (
    <div className="flex flex-col items-center space-y-8 min-h-[400px]">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-sky-900">Your Journey Starts Here</h2>
        <p className="text-sky-600 font-medium">{status}</p>
      </div>

      <div className="relative w-48 h-48 flex items-center justify-center">
        <div className={`absolute inset-0 bg-sky-100 rounded-full transition-all duration-700 ${isAiSpeaking ? 'scale-110 opacity-60' : 'scale-100 opacity-20'}`} />
        <div className={`absolute inset-4 bg-sky-200 rounded-full transition-all duration-700 ${isUserSpeaking ? 'scale-105 opacity-80' : 'scale-100 opacity-20'}`} />
        
        <div className="z-10 bg-white p-8 rounded-full shadow-xl">
           {isAiSpeaking ? (
             <span className="text-5xl animate-bounce">🌊</span>
           ) : isUserSpeaking ? (
             <span className="text-5xl animate-pulse">🗣️</span>
           ) : (
             <span className="text-5xl">🧘</span>
           )}
        </div>
      </div>

      <WavePulse isActive={isAiSpeaking || isUserSpeaking} />

      <div className="w-full max-h-40 overflow-y-auto bg-sky-50/50 p-4 rounded-xl text-sm text-sky-800 scroll-smooth">
        {transcript.length === 0 && <p className="text-center italic text-sky-400">Our conversation will flow here...</p>}
        {transcript.map((item, idx) => (
          <div key={idx} className={`mb-2 ${item.role === 'ai' ? 'text-sky-700 font-medium' : 'text-sky-600 italic'}`}>
            <span className="uppercase text-[10px] block opacity-50">{item.role === 'ai' ? 'Del Mar Tutor' : 'You'}</span>
            {item.text}
          </div>
        ))}
        {currentAiText && (
          <div className="text-sky-700 font-medium">
             <span className="uppercase text-[10px] block opacity-50">Del Mar Tutor</span>
             {currentAiText}
          </div>
        )}
      </div>

      <button
        onClick={() => { stopEverything(); onFinish(transcript, detectedLevelRef.current); }}
        className="px-6 py-2 text-sky-400 hover:text-sky-600 text-sm font-semibold underline underline-offset-4"
      >
        I'm done, finish test
      </button>
      <a
  href="https://sacniespinosa.github.io/DelMar-Placement-Test/"
  target="_blank"
  rel="noopener noreferrer"
  className="mt-4 px-6 py-3 bg-sky-600 text-white rounded-xl shadow hover:bg-sky-700 transition"
>
  Continue with Written Test ✍️
</a>

    </div>
  );
};

export default TestingView;
