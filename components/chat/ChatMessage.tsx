import React from 'react';
import { ChatMessage as ChatMessageType, SourcedContent, GeminiInput, DocumentOverviewData, LearningMode } from '../../types';
import { SparklesIcon, UploadIcon } from '../common/Icon';
import ResponseDisplay from '../common/ResponseDisplay';
import SourceDisplay from '../common/SourceDisplay';
import DocumentOverview from './DocumentOverview';

interface ChatMessageProps {
  message: ChatMessageType;
  onSendMessage: (input: GeminiInput) => void;
  onGenerateQuiz: () => void;
}

const isKnowledgeUploadMessage = (content: any): content is { type: 'knowledge_upload' } => {
    return typeof content === 'object' && content !== null && content.type === 'knowledge_upload';
}

const isSourcedContent = (content: any): content is SourcedContent => {
  return typeof content === 'object' && content !== null && 'answer' in content && 'sources' in content;
};

const isDocumentOverview = (content: any): content is { type: 'document_overview', data: DocumentOverviewData } => {
    return typeof content === 'object' && content !== null && content.type === 'document_overview' && content.data;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onSendMessage, onGenerateQuiz }) => {
  const { sender, content, mode } = message;

  const isUser = sender === 'user';
  const isSystem = sender === 'system';
  const isAi = sender === 'ai';

  if (isSystem) {
    if (isKnowledgeUploadMessage(content)) {
        return (
            <div className="my-4 animate-fade-in px-4">
                <div className="w-full max-w-2xl mx-auto bg-slate-800/60 p-6 rounded-lg border-2 border-dashed border-slate-700 text-center">
                    <div className="flex justify-center items-center mb-3">
                        <UploadIcon className="w-10 h-10 text-slate-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-200">Create Your Knowledge Base</h3>
                    <p className="text-slate-400 mt-1">Upload a PDF or image file to get started. The AI will learn its content, allowing you to ask questions directly about it.</p>
                </div>
            </div>
        )
    }

    // Fallback for simple string system messages
    return (
      <div className="text-center text-sm text-slate-400 py-4 animate-fade-in">
        {content}
      </div>
    );
  }

  // Handle AI Document Overview separately because it's a unique full-width component
  if (isAi && isDocumentOverview(content)) {
    const showQuizButton = mode === LearningMode.QA;
    return <DocumentOverview data={content.data} onQuestionClick={onSendMessage} onGenerateQuiz={onGenerateQuiz} showQuizButton={showQuizButton} />;
  }

  const wrapperClass = isUser ? 'flex justify-end' : 'flex justify-start';
  const bubbleClass = isUser
    ? 'bg-gradient-to-br from-sky-600 to-sky-700 text-white rounded-2xl rounded-br-lg shadow-lg'
    : 'bg-gradient-to-br from-slate-700 to-slate-800 text-slate-300 rounded-2xl rounded-bl-lg shadow-lg border border-white/5';
  const animationClass = isUser ? 'animate-slide-in-right' : 'animate-slide-in-left';

  return (
    <div className={`${wrapperClass} ${animationClass}`}>
      <div className={`p-4 max-w-lg lg:max-w-xl xl:max-w-2xl ${bubbleClass}`}>
        {isUser ? (
          <div className="whitespace-pre-wrap font-sans">{content}</div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center mb-2">
              <SparklesIcon className="w-5 h-5 mr-2 text-sky-400 flex-shrink-0" />
              <h3 className="text-sm font-semibold text-slate-300">AI Response</h3>
            </div>
            {typeof content === 'string' && content.startsWith('Error:') ? (
                <div className="bg-red-500/10 border-l-4 border-red-500/30 text-red-400 p-3 rounded-r-lg">
                    {content}
                </div>
            ) : isSourcedContent(content) ? (
                <>
                  <ResponseDisplay data={content.answer} />
                  <SourceDisplay sources={content.sources} />
                </>
            ) : (
                <ResponseDisplay data={content} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;