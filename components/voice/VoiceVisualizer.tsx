import React from 'react';
import { ConversationState } from '../../hooks/useVoiceAssistant';
import { MicrophoneIcon } from '../common/Icon';

interface VoiceVisualizerProps {
  state: ConversationState;
  onClick: () => void;
}

const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({ state, onClick }) => {
  const isListening = state === 'listening';
  const isProcessing = state === 'processing';
  const isSpeaking = state === 'speaking';
  
  const baseClasses = "relative w-40 h-40 sm:w-48 sm:h-48 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out cursor-pointer focus:outline-none focus:ring-4 focus:ring-sky-500/50";

  const stateClasses = {
    idle: 'bg-slate-700/50 border-4 border-slate-600 hover:bg-slate-700',
    listening: 'bg-red-500/30 border-4 border-red-500/50 shadow-2xl shadow-red-500/30',
    processing: 'bg-sky-500/30 border-4 border-sky-500/50',
    speaking: 'border-4 border-green-500/50 shadow-2xl shadow-green-500/30',
    error: 'bg-red-800/50 border-4 border-red-700 hover:bg-red-800',
  };

  const ringClasses = "absolute inset-0 rounded-full border-4";

  return (
    <button
      className={`${baseClasses} ${stateClasses[state]}`}
      onClick={onClick}
      aria-label={isListening ? 'Stop Listening' : 'Start Listening'}
    >
      {/* Background Rings for animation */}
      {isListening && (
        <>
            <div className={`${ringClasses} border-red-500/50 animate-pulse-fast`}></div>
            <div className={`${ringClasses} border-red-500/30 animate-pulse-fast [animation-delay:0.5s]`}></div>
            <div className={`${ringClasses} border-red-500/20 animate-pulse-fast [animation-delay:1s]`}></div>
        </>
      )}
      {isProcessing && (
         <div className="absolute h-full w-full">
            <div className="absolute h-full w-full rounded-full border-t-4 border-b-4 border-sky-400 animate-spin"></div>
            <div className="absolute h-full w-full rounded-full border-l-4 border-r-4 border-sky-600 animate-spin [animation-direction:reverse] [animation-duration:1s]"></div>
        </div>
      )}
      {isSpeaking && (
        <>
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400 via-teal-400 to-green-500 animate-shimmer" style={{ backgroundSize: '200% 200%' }}></div>
          <div className={`${ringClasses} border-green-400/50 animate-subtle-pulse`}></div>
        </>
      )}

      {/* Central Icon */}
      <div className="relative z-10">
        <MicrophoneIcon className="w-16 h-16 sm:w-20 sm:h-20 text-white drop-shadow-lg" />
      </div>
    </button>
  );
};

export default VoiceVisualizer;