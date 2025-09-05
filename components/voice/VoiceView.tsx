import React from 'react';
import { useVoiceAssistant, TranscriptEntry } from '../../hooks/useVoiceAssistant';
import VoiceVisualizer from './VoiceVisualizer';
import { ArrowLeftIcon } from '../common/Icon';
import SourceDisplay from '../common/SourceDisplay';

interface VoiceViewProps {
  onBack: () => void;
}

const Transcript: React.FC<{ transcript: TranscriptEntry[] }> = ({ transcript }) => {
    return (
        <div className="absolute inset-x-0 bottom-0 top-1/2 p-4 sm:p-8 overflow-y-auto">
            <div className="max-w-3xl mx-auto space-y-4">
            {transcript.map((entry, index) => (
                <div key={index} className={`flex items-start gap-3 animate-fade-in ${entry.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                   {entry.speaker === 'ai' && <div className="w-8 h-8 rounded-full bg-sky-500/20 flex-shrink-0 mt-1 border border-white/10"></div>}
                    <div className={`p-3 rounded-2xl max-w-lg shadow-lg ${entry.speaker === 'user' ? 'bg-slate-700/80 text-slate-200' : 'bg-slate-800/80 text-slate-300 border border-white/10'}`}>
                        <p className="whitespace-pre-wrap">{entry.text}</p>
                        {entry.sources && entry.sources.length > 0 && (
                          <SourceDisplay sources={entry.sources} />
                        )}
                    </div>
                </div>
            ))}
            </div>
        </div>
    );
};


const VoiceView: React.FC<VoiceViewProps> = ({ onBack }) => {
  const { conversationState, transcript, error, toggleConversation } = useVoiceAssistant();

  const getStatusText = () => {
    switch (conversationState) {
      case 'listening': return 'Listening...';
      case 'processing': return 'Thinking...';
      case 'speaking': return 'Speaking...';
      case 'error': return 'An error occurred. Tap to try again.';
      case 'idle': return 'Tap the orb to speak';
      default: return '';
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-transparent relative animate-fade-in overflow-hidden">
        <button
            onClick={onBack}
            className="absolute top-4 left-4 sm:top-6 sm:left-6 p-2 text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-700 rounded-lg transition-colors z-20"
            aria-label="Back to Hub"
        >
            <ArrowLeftIcon className="w-6 h-6" />
        </button>

        <div className="absolute top-0 inset-x-0 h-1/2 flex flex-col items-center justify-center z-10 p-4">
             <VoiceVisualizer state={conversationState} onClick={toggleConversation} />
             <p className={`mt-6 text-lg transition-opacity duration-300 text-center ${conversationState === 'idle' ? 'text-slate-400' : 'text-slate-200'}`}>
                {error || getStatusText()}
             </p>
        </div>
        
        <Transcript transcript={transcript} />
    </div>
  );
};

export default VoiceView;