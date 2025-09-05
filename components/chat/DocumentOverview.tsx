import React from 'react';
import { DocumentOverviewData, GeminiInput } from '../../types';
import { BookOpenIcon, SparklesIcon, QuizIcon } from '../common/Icon';

interface DocumentOverviewProps {
  data: DocumentOverviewData;
  onQuestionClick: (input: GeminiInput) => void;
  onGenerateQuiz: () => void;
  showQuizButton: boolean;
}

const DocumentOverview: React.FC<DocumentOverviewProps> = ({ data, onQuestionClick, onGenerateQuiz, showQuizButton }) => {
  return (
    <div className="flex justify-start animate-slide-in-left">
      <div className="bg-slate-700/50 rounded-2xl rounded-bl-lg p-4 max-w-lg lg:max-w-xl xl:max-w-2xl border border-slate-600/50">
        <div className="flex items-center mb-3">
          <BookOpenIcon className="w-6 h-6 mr-3 text-sky-400 flex-shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-slate-200">Document Ready: {data.fileName}</h3>
            <p className="text-sm text-slate-400 italic">"{data.title}"</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <div>
            <h4 className="font-semibold text-sm text-slate-300 mb-1">Summary</h4>
            <p className="text-sm text-slate-300/90">{data.summary}</p>
          </div>

          <div>
            <h4 className="font-semibold text-sm text-slate-300 mb-2">Key Topics</h4>
            <div className="flex flex-wrap gap-2">
              {data.keyTopics.map((topic, index) => (
                <span key={index} className="px-2.5 py-1 text-xs font-medium text-sky-300 bg-sky-500/10 rounded-full border border-sky-500/20">
                  {topic}
                </span>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-sm text-slate-300 mb-2 flex items-center">
              <SparklesIcon className="w-4 h-4 mr-1.5 text-sky-400" />
              Suggested Questions
            </h4>
            <div className="space-y-2">
              {data.suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => onQuestionClick({ text: question })}
                  className="w-full text-left px-3 py-2 text-sm text-slate-300 bg-slate-800/50 rounded-lg border border-slate-700 hover:bg-slate-800 hover:border-sky-500/50 transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
           {showQuizButton && (
             <div className="pt-3 border-t border-slate-600/50">
                <button
                    onClick={onGenerateQuiz}
                    className="w-full flex items-center justify-center px-3 py-2 text-sm font-semibold text-slate-200 bg-sky-600/50 rounded-lg border border-sky-500/50 hover:bg-sky-600/80 transition-colors"
                >
                    <QuizIcon className="w-5 h-5 mr-2" />
                    Quiz me on this document
                </button>
            </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default DocumentOverview;