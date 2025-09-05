
export enum LearningMode {
  QA = 'QA',
  Summarize = 'Summarize',
  AnalyzeImage = 'AnalyzeImage',
  Quiz = 'Quiz',
  KnowledgeBase = 'KnowledgeBase',
  VoiceConversation = 'VoiceConversation',
}

export enum Persona {
  Default = 'Default',
  Socratic = 'Socratic',
  Simple = 'Simple',
  Expert = 'Expert',
}

export interface PersonaConfig {
  id: Persona;
  name: string;
  description: string;
  systemInstruction: string;
  Icon: React.ElementType;
}

export interface PanelConfig {
  mode: LearningMode;
  title: string;
  description: string;
  inputLabel: string;
  buttonText: string;
  placeholder: string;
  Icon: React.ElementType;
}

export interface GeminiInput {
  text?: string;
  image?: {
    data: string; // base64 encoded data
    mimeType: string;
  };
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface MatchingPair {
  term: string;
  definition: string;
}

export interface QuizData {
  questions?: QuizQuestion[];
  matching?: MatchingPair[];
}

export interface Source {
  content: string;
  type: 'document_chunk' | 'web_link';
  title?: string; // for web links
}

export interface SourcedContent {
  answer: string;
  sources: Source[];
}

export interface DocumentOverviewData {
  fileName: string;
  title: string;
  summary: string;
  keyTopics: string[];
  suggestedQuestions: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  content: any; // Can be string, QuizData, SourcedContent, or an error object
  mode?: LearningMode;
}

export interface FileProcessingProgress {
  stage: string;
  percentage: number;
}
