import React, { useEffect, useRef } from 'react';
import { ChatMessage as ChatMessageType, PanelConfig, LearningMode, Persona, GeminiInput } from '../../types';
import ChatMessage from './ChatMessage';
import Spinner from '../common/Spinner';
import PersonaSelector from './PersonaSelector';
import { TrashIcon, ArrowLeftIcon } from '../common/Icon';

const personaEnabledModes = [
  LearningMode.QA,
  LearningMode.Summarize,
  LearningMode.KnowledgeBase,
];

interface ToolHeaderProps {
  config: PanelConfig | undefined;
  activePersona: Persona;
  onPersonaChange: (persona: Persona) => void;
  onClearChat: () => void;
  onBack: () => void;
  isLoading: boolean;
}

const ToolHeader: React.FC<ToolHeaderProps> = ({ config, activePersona, onPersonaChange, onClearChat, onBack, isLoading }) => {
  if (!config) return null;

  const showPersonaSelector = personaEnabledModes.includes(config.mode);

  return (
    <div className="sticky top-0 bg-transparent backdrop-blur-lg z-10 p-4 border-b border-white/10 animate-slide-in-down">
      <div className="flex items-center justify-between gap-3 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            disabled={isLoading}
            className="p-2 text-slate-400 hover:text-slate-200 bg-slate-700/60 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50 flex-shrink-0"
            aria-label="Back to Hub"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-slate-700/50 rounded-lg border border-white/10">
            <config.Icon className="w-6 h-6 text-sky-400" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-slate-100 truncate">{config.title}</h2>
            <p className="text-sm text-slate-400 truncate">{config.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {showPersonaSelector && (
            <PersonaSelector
              activePersona={activePersona}
              onPersonaChange={onPersonaChange}
              disabled={isLoading}
            />
          )}
          <button
            onClick={onClearChat}
            disabled={isLoading}
            className="p-2 text-slate-400 hover:text-red-400 bg-slate-700/60 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
            aria-label="Clear chat"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface ChatHistoryProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  activeConfig: PanelConfig | undefined;
  activePersona: Persona;
  onPersonaChange: (persona: Persona) => void;
  onClearChat: () => void;
  onBack: () => void;
  onSendMessage: (input: GeminiInput) => void;
  onGenerateQuiz: () => void;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({ messages, isLoading, activeConfig, activePersona, onPersonaChange, onClearChat, onBack, onSendMessage, onGenerateQuiz }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto relative">
      <ToolHeader 
        config={activeConfig} 
        activePersona={activePersona}
        onPersonaChange={onPersonaChange}
        onClearChat={onClearChat}
        onBack={onBack}
        isLoading={isLoading}
      />
      <div className="p-4 sm:p-6 space-y-6">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} onSendMessage={onSendMessage} onGenerateQuiz={onGenerateQuiz} />
        ))}
        {isLoading && (
          <div className="flex justify-start animate-slide-in-left">
              <div className="flex items-center space-x-3 bg-slate-700/50 rounded-2xl p-3 max-w-lg animate-subtle-pulse">
                  <Spinner />
              </div>
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>
    </div>
  );
};

export default ChatHistory;