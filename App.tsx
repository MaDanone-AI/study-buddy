import React, { useMemo, useState } from 'react';
import Dashboard from './components/dashboard/Dashboard';
import ChatHistory from './components/chat/ChatHistory';
import ChatInput from './components/chat/ChatInput';
import { useChat } from './hooks/useChat';
import { LearningMode, PanelConfig } from './types';
import { QuestionIcon, SummarizeIcon, ExplainIcon, CameraIcon, QuizIcon, BookOpenIcon, WaveformIcon } from './components/common/Icon';
import ConfirmationModal from './components/common/ConfirmationModal';
import VoiceView from './components/voice/VoiceView';

const App: React.FC = () => {
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'chat' | 'voice'>('dashboard');

  const panelConfigs: PanelConfig[] = useMemo(() => [
    {
      mode: LearningMode.KnowledgeBase,
      title: 'Knowledge Base',
      description: 'Upload a document (PDF or image) and ask questions about its content.',
      inputLabel: 'Your Question',
      buttonText: 'Ask',
      placeholder: 'Ask a question about the document...',
      Icon: BookOpenIcon,
    },
    {
      mode: LearningMode.QA,
      title: 'Q&A',
      description: 'Ask any question for a detailed answer, or upload a PDF to ask questions about its content.',
      inputLabel: 'Your Question',
      buttonText: 'Get Answer',
      placeholder: 'e.g., "Explain photosynthesis" or upload a PDF...',
      Icon: QuestionIcon,
    },
    {
        mode: LearningMode.VoiceConversation,
        title: 'Voice Conversation',
        description: 'Talk to the AI in a continuous, hands-free conversation.',
        inputLabel: '', // Not used in this mode
        buttonText: '', // Not used
        placeholder: '', // Not used
        Icon: WaveformIcon,
    },
    {
      mode: LearningMode.Summarize,
      title: 'Summarize',
      description: 'Paste in any text to get a concise and clear summary.',
      inputLabel: 'Text to Summarize',
      buttonText: 'Generate Summary',
      placeholder: 'Paste text here to summarize...',
      Icon: SummarizeIcon,
    },
    {
      mode: LearningMode.AnalyzeImage,
      title: 'Analyze Image',
      description: 'Upload an image of notes, slides, or book pages to get insights.',
      inputLabel: 'Your Question or Instruction (Optional)',
      buttonText: 'Analyze Image',
      placeholder: 'Ask a question about the image...',
      Icon: CameraIcon,
    },
    {
        mode: LearningMode.Quiz,
        title: 'Quiz Me',
        description: 'Paste in text or upload a PDF to generate a quiz and test your knowledge.',
        inputLabel: 'Text to Generate Quiz From',
        buttonText: 'Generate Quiz',
        placeholder: 'Paste study material, or upload a PDF to create a quiz...',
        Icon: QuizIcon,
    },
  ], []);

  const { 
    messages, 
    sendMessage, 
    isLoading, 
    activeMode, 
    selectMode, 
    activePersona,
    selectPersona,
    handleFileUpload,
    isProcessingFile,
    knowledgeBaseReady,
    isQADocumentLoaded,
    fileProcessingProgress,
    clearChat,
    generateQuizFromQADocument,
  } = useChat();

  const handleModeSelect = (mode: LearningMode) => {
    selectMode(mode);
    if (mode === LearningMode.VoiceConversation) {
        setCurrentView('voice');
    } else {
        setCurrentView('chat');
    }
  };
  
  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
  };

  const activeConfig = panelConfigs.find(c => c.mode === activeMode);
  
  const handleConfirmClear = () => {
    clearChat();
    setIsClearModalOpen(false);
  };

  if (currentView === 'dashboard') {
    return <Dashboard configs={panelConfigs} onModeSelect={handleModeSelect} />;
  }

  if (currentView === 'voice') {
      return <VoiceView onBack={handleBackToDashboard} />;
  }

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center p-2 sm:p-4 antialiased font-sans">
        <div className="h-full w-full max-w-7xl flex flex-col bg-slate-900/50 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-page-slide-in-right">
            <ChatHistory 
              messages={messages} 
              isLoading={isLoading} 
              activeConfig={activeConfig}
              activePersona={activePersona}
              onPersonaChange={selectPersona}
              onClearChat={() => setIsClearModalOpen(true)}
              onBack={handleBackToDashboard}
              onSendMessage={sendMessage}
              onGenerateQuiz={generateQuizFromQADocument}
            />
            <ChatInput 
              onSendMessage={sendMessage} 
              onFileUpload={handleFileUpload}
              isLoading={isLoading || isProcessingFile} 
              config={activeConfig!}
              knowledgeBaseReady={knowledgeBaseReady}
              isQADocumentLoaded={isQADocumentLoaded}
              fileProcessingProgress={fileProcessingProgress}
            />
        </div>
       <ConfirmationModal 
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={handleConfirmClear}
        title="Clear Chat History"
        message="Are you sure you want to clear the entire chat? This action cannot be undone."
      />
    </div>
  );
};

export default App;