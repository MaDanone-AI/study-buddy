import React, { useState, useEffect, useRef, useMemo } from 'react';
import { SpeakerIcon, ClockIcon } from './Icon';
import { QuizData, QuizQuestion, MatchingPair } from '../../types';

interface ResponseDisplayProps {
  data: any;
}

const isQuizData = (data: any): data is QuizData => {
  return data && (
    (Array.isArray(data.questions) && data.questions.length > 0) ||
    (Array.isArray(data.matching) && data.matching.length > 0)
  );
};

// --- Multiple Choice Component ---
interface MultipleChoiceDisplayProps {
  questions: QuizQuestion[];
  submitted: boolean;
  onSubmit: () => void;
}

const MultipleChoiceDisplay: React.FC<MultipleChoiceDisplayProps> = ({ questions, submitted, onSubmit }) => {
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [score, setScore] = useState(0);

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: answer }));
  };

  const handleSubmit = () => {
    let currentScore = 0;
    questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        currentScore++;
      }
    });
    setScore(currentScore);
    onSubmit();
  };

  const getOptionClass = (question: QuizQuestion, option: string, index: number) => {
    if (!submitted) return 'border-slate-600 hover:border-sky-500';
    if (option === question.correctAnswer) return 'border-green-500 bg-green-500/10';
    if (option === answers[index] && option !== question.correctAnswer) return 'border-red-500 bg-red-500/10';
    return 'border-slate-600';
  };

  return (
    <div className="space-y-4">
      {questions.map((q, qIndex) => (
        <div key={qIndex} className="bg-slate-700/40 rounded-lg p-4 border border-slate-600/50">
          <p className="font-semibold text-slate-300 mb-3">{qIndex + 1}. {q.question}</p>
          <div className="space-y-2">
            {q.options.map((option, oIndex) => (
              <label key={oIndex} className={`flex items-center p-3 rounded-lg border-2 transition-all cursor-pointer ${getOptionClass(q, option, qIndex)}`}>
                <input
                  type="radio"
                  name={`question-${qIndex}`}
                  value={option}
                  checked={answers[qIndex] === option}
                  onChange={() => handleAnswerChange(qIndex, option)}
                  disabled={submitted}
                  className="w-4 h-4 text-sky-600 bg-slate-700 border-slate-600 focus:ring-sky-500"
                />
                <span className="ml-3 text-slate-300">{option}</span>
              </label>
            ))}
          </div>
          {submitted && (
            <div className={`mt-3 p-3 rounded-lg text-sm ${answers[qIndex] === q.correctAnswer ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
              <strong>Correct Answer: {q.correctAnswer}</strong>
              <p className="mt-1">{q.explanation}</p>
            </div>
          )}
        </div>
      ))}
      {!submitted ? (
         <button onClick={handleSubmit} className="w-full mt-4 py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg shadow-md">
           Check Answers
         </button>
      ) : (
        <div className="text-center bg-slate-800 p-4 rounded-lg mt-4">
          <h4 className="text-xl font-bold text-slate-200">Score: <span className="text-sky-400">{score} / {questions.length}</span></h4>
        </div>
      )}
    </div>
  );
};

// --- Matching Game Component ---
interface MatchingDisplayProps {
  pairs: MatchingPair[];
  submitted: boolean;
  onSubmit: () => void;
}

const MatchingDisplay: React.FC<MatchingDisplayProps> = ({ pairs, submitted, onSubmit }) => {
  const shuffledDefinitions = useMemo(() => 
    pairs.map(p => p.definition).sort(() => Math.random() - 0.5), 
  [pairs]);
  
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});

  const handleAnswerChange = (termIndex: number, selectedDefinition: string) => {
    setAnswers(prev => ({ ...prev, [termIndex]: selectedDefinition }));
  };
  
  const getFeedbackClass = (index: number) => {
      if (!submitted) return 'border-slate-600 focus:ring-sky-500 focus:border-sky-500';
      if(answers[index] === pairs[index].definition) return 'border-green-500 bg-green-500/10 ring-green-500/50';
      return 'border-red-500 bg-red-500/10 ring-red-500/50';
  }

  return (
    <div className="space-y-3 bg-slate-700/40 rounded-lg p-4 border border-slate-600/50">
        {pairs.map((pair, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-2 items-center gap-3">
                <div className="p-3 bg-slate-800/50 rounded-md text-slate-300">{pair.term}</div>
                <select 
                    value={answers[index] || ""}
                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                    disabled={submitted}
                    className={`w-full p-3 bg-slate-800 rounded-md border text-slate-200 placeholder-slate-500 transition ${getFeedbackClass(index)}`}
                >
                    <option value="" disabled>Select a match...</option>
                    {shuffledDefinitions.map((def, defIndex) => (
                        <option key={defIndex} value={def}>{def}</option>
                    ))}
                </select>
                {submitted && answers[index] !== pair.definition && (
                    <div className="md:col-span-2 text-sm text-amber-400 bg-amber-500/10 p-2 rounded-md">
                        Correct match for "{pair.term}" is: "{pair.definition}"
                    </div>
                )}
            </div>
        ))}
         {!submitted && (
            <button onClick={onSubmit} className="w-full mt-4 py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg shadow-md">
                Check Matches
            </button>
        )}
    </div>
  )
};

// --- Main Quiz Container ---
const QuizDisplay: React.FC<{ quiz: QuizData }> = ({ quiz }) => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [matchingSubmitted, setMatchingSubmitted] = useState(false);
  
  // Timer lifecycle management
  useEffect(() => {
    // Reset state when a new quiz is loaded
    setTime(0);
    setIsRunning(true);
    setMcqSubmitted(false);
    setMatchingSubmitted(false);
  }, [quiz]);

  useEffect(() => {
    let interval: number | undefined;
    if (isRunning) {
      interval = window.setInterval(() => {
        setTime(prevTime => prevTime + 1);
      }, 1000);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [isRunning]);

  useEffect(() => {
    const allSubmitted =
      (!quiz.questions || quiz.questions.length === 0 || mcqSubmitted) &&
      (!quiz.matching || quiz.matching.length === 0 || matchingSubmitted);

    if (allSubmitted && time >= 0) {
      setIsRunning(false);
    }
  }, [quiz, mcqSubmitted, matchingSubmitted, time]);
  
  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8 mt-2">
      <div className="p-3 bg-slate-800/60 rounded-lg text-center border border-slate-700/50">
        <div className="flex items-center justify-center">
            <ClockIcon className="w-6 h-6 mr-3 text-slate-400"/>
            <h4 className="text-lg font-semibold text-slate-200">
                {isRunning ? 'Timer' : 'Final Time'}: 
                <span className="font-mono text-sky-400 ml-2 tracking-wider">{formatTime(time)}</span>
            </h4>
        </div>
      </div>
      {quiz.questions && quiz.questions.length > 0 && (
        <section>
          <h3 className="text-xl font-bold text-slate-200 mb-4 border-b border-slate-600 pb-2">Multiple Choice</h3>
          <MultipleChoiceDisplay 
            questions={quiz.questions}
            submitted={mcqSubmitted}
            onSubmit={() => setMcqSubmitted(true)}
          />
        </section>
      )}

      {quiz.matching && quiz.matching.length > 0 && (
        <section>
          <h3 className="text-xl font-bold text-slate-200 mb-4 border-b border-slate-600 pb-2">Matching Game</h3>
          <MatchingDisplay 
            pairs={quiz.matching}
            submitted={matchingSubmitted}
            onSubmit={() => setMatchingSubmitted(true)}
          />
        </section>
      )}
    </div>
  );
};


const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ data }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const utteranceQueue = useRef<SpeechSynthesisUtterance[]>([]);
  
  useEffect(() => {
    const loadAndSelectVoice = () => {
      const availableVoices = speechSynthesis.getVoices();
      if (availableVoices.length === 0) return;
      const usEnglishVoices = availableVoices.filter(v => v.lang.startsWith('en-US'));
      const bestVoice =
        usEnglishVoices.find(v => /neural/i.test(v.name)) ||
        usEnglishVoices.find(v => /google/i.test(v.name)) ||
        usEnglishVoices.find(v => v.localService) ||
        usEnglishVoices[0] ||
        availableVoices.find(v => v.lang.startsWith('en')) ||
        availableVoices[0];
      setSelectedVoice(bestVoice);
    };

    speechSynthesis.addEventListener('voiceschanged', loadAndSelectVoice);
    loadAndSelectVoice();

    return () => {
      speechSynthesis.removeEventListener('voiceschanged', loadAndSelectVoice);
      if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [data]);

  const speakQueue = () => {
    if (utteranceQueue.current.length > 0) {
      const utterance = utteranceQueue.current.shift();
      if (utterance) {
        speechSynthesis.speak(utterance);
      }
    } else {
      setIsSpeaking(false);
    }
  };

  const handleToggleSpeech = () => {
    if (typeof data !== 'string' || !data) return;

    if (isSpeaking) {
      speechSynthesis.cancel();
      utteranceQueue.current = [];
      setIsSpeaking(false);
    } else {
      const cleanedText = data.replace(/\*\*(.*?)\*\*/g, '$1').replace(/#+\s/g, '');
      const sentences = cleanedText.match(/[^.!?]+[.!?]*|[\s\S]+/g) || [];

      utteranceQueue.current = sentences.map(sentence => {
        const utterance = new SpeechSynthesisUtterance(sentence.trim());
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
        utterance.rate = 1.05;
        utterance.pitch = 1;
        utterance.onend = speakQueue;
        utterance.onerror = (event) => {
          console.error("SpeechSynthesis Error:", event.error, `Text: "${sentence}"`);
          speakQueue();
        };
        return utterance;
      });

      setIsSpeaking(true);
      speakQueue();
    }
  };

  if (isQuizData(data)) {
    return <QuizDisplay quiz={data} />;
  }
  
  if (typeof data === 'string') {
    const createMarkup = (text: string) => {
      const html = text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-200">$1</strong>');
      return { __html: html };
    };

    return (
       <div className="relative group">
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
              onClick={handleToggleSpeech} 
              className={`p-1.5 rounded-full transition-colors ${isSpeaking ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-600 text-slate-300 hover:bg-slate-500'}`}
              aria-label={isSpeaking ? "Stop reading response" : "Read response aloud"}
            >
              <SpeakerIcon className="w-5 h-5" />
            </button>
        </div>
        <div 
          className="whitespace-pre-wrap font-sans text-slate-300 leading-relaxed"
          dangerouslySetInnerHTML={createMarkup(data)}
        />
      </div>
    );
  }

  return null;
};

export default ResponseDisplay;