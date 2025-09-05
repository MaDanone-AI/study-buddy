import React, { useState } from 'react';
import { Source } from '../../types';
import { DocumentTextIcon, ChevronDownIcon, LinkIcon } from './Icon';

const SourceItem: React.FC<{ source: Source; index: number }> = ({ source, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (source.type === 'web_link') {
    return (
      <div className="bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-sky-500/50 transition-colors">
        <a
          href={source.content}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center p-3 text-left"
          aria-label={`Source: ${source.title}`}
        >
          <LinkIcon className="w-5 h-5 mr-3 text-slate-400 flex-shrink-0" />
          <span className="font-medium text-sm text-sky-400 hover:underline truncate" title={source.title}>
            {source.title || source.content}
          </span>
        </a>
      </div>
    );
  }
  
  return (
    <div className="bg-slate-800/50 rounded-lg border border-slate-700/50 overflow-hidden transition-all duration-300">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex justify-between items-center p-3 text-left hover:bg-slate-800/70 focus:outline-none focus:bg-slate-800"
        aria-expanded={isExpanded}
        aria-controls={`source-content-${index}`}
      >
        <div className="flex items-center min-w-0">
          <DocumentTextIcon className="w-5 h-5 mr-3 text-slate-400 flex-shrink-0" />
          <span className="font-medium text-sm text-slate-300 truncate">
            {source.title || `Source ${index + 1}: Document Snippet`}
          </span>
        </div>
        <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
      {isExpanded && (
        <div 
          id={`source-content-${index}`} 
          className="px-4 pb-4 animate-fade-in"
        >
            <div className="border-t border-slate-700/50 pt-3">
                <blockquote className="text-sm text-slate-400 whitespace-pre-wrap font-mono relative pl-4 border-l-4 border-slate-600">
                    {source.content}
                </blockquote>
            </div>
        </div>
      )}
    </div>
  );
};

const SourceDisplay: React.FC<{ sources: Source[] }> = ({ sources }) => {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-slate-600/50">
      <h4 className="text-sm font-semibold text-slate-400 mb-2 px-1">Sources</h4>
      <div className="space-y-2">
        {sources.map((source, index) => (
          <SourceItem key={index} source={source} index={index} />
        ))}
      </div>
    </div>
  );
};

export default SourceDisplay;