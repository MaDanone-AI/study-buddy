import React, { useState, useRef, useEffect } from 'react';
import { GeminiInput, PanelConfig, LearningMode, FileProcessingProgress } from '../../types';
import { SendIcon, PaperclipIcon, MicrophoneIcon, CloseIcon } from '../common/Icon';

interface ChatInputProps {
  onSendMessage: (input: GeminiInput) => void;
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  config: PanelConfig;
  knowledgeBaseReady: boolean;
  isQADocumentLoaded: boolean;
  fileProcessingProgress: FileProcessingProgress | null;
}

const FileUploadProgress: React.FC<{ progress: FileProcessingProgress }> = ({ progress }) => (
    <div className="w-full bg-slate-700/50 rounded-2xl p-4 border border-slate-600/50">
        <div className="flex justify-between items-center mb-1 text-sm">
            <span className="text-slate-300 font-medium">{progress.stage}</span>
            <span className="text-sky-400 font-semibold">{progress.percentage}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2.5">
            <div 
                className="bg-sky-500 h-2.5 rounded-full transition-all duration-300 ease-in-out" 
                style={{ width: `${progress.percentage}%` }}
            ></div>
        </div>
    </div>
);


const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, onFileUpload, isLoading, config, knowledgeBaseReady, isQADocumentLoaded, fileProcessingProgress }) => {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const isImageMode = config.mode === LearningMode.AnalyzeImage;
  const isKnowledgeMode = config.mode === LearningMode.KnowledgeBase;
  const isQAMode = config.mode === LearningMode.QA;
  const isQuizMode = config.mode === LearningMode.Quiz;
  
  const isTextInputDisabled = isLoading || (isKnowledgeMode && !knowledgeBaseReady);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [text]);

  // Setup Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          interimTranscript += event.results[i][0].transcript;
        }
        setText(prev => prev.endsWith(' ') || prev === '' ? prev + interimTranscript : prev + ' ' + interimTranscript);
      };
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported by your browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
    setIsListening(!isListening);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (isKnowledgeMode || isQAMode || isQuizMode) {
        if ((isQAMode || isQuizMode) && file.type !== 'application/pdf') {
          alert('Invalid file type. Please upload a PDF file.');
          if (fileInputRef.current) fileInputRef.current.value = '';
          return;
        }
        if (isKnowledgeMode && !['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          alert('Invalid file type. Please upload a PDF, JPG, PNG, or WEBP file.');
          if (fileInputRef.current) fileInputRef.current.value = '';
          return;
        }
        onFileUpload(file);
      } else if (isImageMode) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          alert('Invalid file type. Please upload a JPG, PNG, or WEBP image.');
          return;
        }
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result as string);
        reader.readAsDataURL(file);
      }
    }
  };

  const clearAttachment = () => {
    setImageFile(null);
    setImagePreview(null);
    if(fileInputRef.current) fileInputRef.current.value = '';
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || (!text.trim() && !imageFile)) return;
    if (isKnowledgeMode && !knowledgeBaseReady) return;

    let geminiInput: GeminiInput = { text };
    if (isImageMode && imageFile && imagePreview) {
      const base64Data = imagePreview.split(',')[1];
      geminiInput.image = { data: base64Data, mimeType: imageFile.type };
    }
    
    onSendMessage(geminiInput);
    setText('');
    clearAttachment();
  };
  
  const getAcceptedFileTypes = () => {
    if (isKnowledgeMode) return "image/png, image/jpeg, image/webp, application/pdf";
    if (isImageMode) return "image/png, image/jpeg, image/webp";
    if (isQAMode || isQuizMode) return "application/pdf";
    return "";
  };

  const getPlaceholderText = () => {
    if (isKnowledgeMode && !knowledgeBaseReady) {
      return "Please upload a document to begin...";
    }
    if (isQAMode && isQADocumentLoaded) {
      return `Ask a question about your uploaded PDF...`;
    }
    return config.placeholder;
  };

  return (
    <div className="p-4 sm:p-6 bg-slate-900/10 border-t border-white/10 animate-slide-in-bottom">
      <div className="max-w-4xl mx-auto">
        {fileProcessingProgress ? (
           <FileUploadProgress progress={fileProcessingProgress} />
        ) : (
          <form onSubmit={handleSubmit}>
            {isImageMode && imagePreview && (
              <div className="relative w-32 h-32 mb-2 p-1 border border-slate-600 rounded-lg group">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-md" />
                <button
                  type="button"
                  onClick={clearAttachment}
                  className="absolute -top-2 -right-2 bg-slate-700 text-white rounded-full p-1 hover:bg-red-500"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="relative flex items-end bg-slate-800/50 rounded-2xl p-2 border border-white/10 focus-within:ring-2 focus-within:ring-sky-500 shadow-lg">
              {(isImageMode || isKnowledgeMode || isQAMode || isQuizMode) && (
                <>
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-slate-400 hover:text-sky-400 disabled:opacity-50 transition active:scale-95"
                    disabled={isLoading}
                    aria-label="Attach file"
                  >
                    <PaperclipIcon className="w-6 h-6" />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                    className="hidden" 
                    accept={getAcceptedFileTypes()}
                  />
                </>
              )}
              <textarea
                ref={textareaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    handleSubmit(e);
                  }
                }}
                placeholder={getPlaceholderText()}
                rows={1}
                className="flex-1 bg-transparent px-3 py-2.5 resize-none max-h-48 text-slate-200 placeholder-slate-400 focus:outline-none disabled:cursor-not-allowed"
                disabled={isTextInputDisabled}
              />
              <button 
                type="button" 
                onClick={toggleListening}
                className={`p-2 rounded-full transition-all active:scale-95 ${isListening ? 'text-red-400 animate-pulse' : 'text-slate-400 hover:text-sky-400'}`}
                disabled={isTextInputDisabled}
                aria-label={isListening ? 'Stop listening' : 'Start listening'}
              >
                <MicrophoneIcon className="w-6 h-6" />
              </button>
              <button 
                type="submit" 
                className="ml-2 p-2.5 bg-sky-600 text-white rounded-full transition-all hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed active:scale-95"
                disabled={isTextInputDisabled || (!text.trim() && !imageFile)}
                aria-label="Send message"
              >
                <SendIcon className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ChatInput;