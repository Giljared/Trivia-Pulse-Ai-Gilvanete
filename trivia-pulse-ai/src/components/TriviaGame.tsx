import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { generateTriviaQuestion, generateSpeech, TriviaQuestion, PERSONALITIES } from '../services/gemini';
import { useLiveSession } from '../hooks/useLiveSession';
import { Mic, MicOff, Send, Volume2, VolumeX, Trophy, ArrowRight, Loader2, RefreshCw } from 'lucide-react';

interface Props {
  personalityId: string;
}

export const TriviaGame: React.FC<Props> = ({ personalityId }) => {
  const personality = PERSONALITIES.find(p => p.id === personalityId)!;
  const [gameState, setGameState] = useState<'loading' | 'question' | 'feedback' | 'finished'>('loading');
  const [currentQuestion, setCurrentQuestion] = useState<TriviaQuestion | null>(null);
  const [score, setScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const { isConnected, connect, disconnect, transcription, sendMessage } = useLiveSession(personality.instruction, personality.voice);

  const loadNextQuestion = async () => {
    setIsThinking(true);
    setGameState('loading');
    try {
      const q = await generateTriviaQuestion("General Knowledge", "Medium");
      setCurrentQuestion(q);
      setGameState('question');
      setSelectedAnswer(null);
      
      // Host introduces the question
      const speechData = await generateSpeech(`${personality.name} here. Your next question is: ${q.question}`, personality.voice);
      if (speechData && audioRef.current) {
        audioRef.current.src = `data:audio/mp3;base64,${speechData}`;
        audioRef.current.play();
      }
    } catch (err) {
      console.error("Failed to load question:", err);
    } finally {
      setIsThinking(false);
    }
  };

  useEffect(() => {
    loadNextQuestion();
  }, []);

  const handleAnswer = async (answer: string) => {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);
    const isCorrect = answer === currentQuestion?.correctAnswer;
    
    if (isCorrect) setScore(s => s + 1);
    setQuestionCount(q => q + 1);
    setGameState('feedback');

    const feedbackText = isCorrect 
      ? `Correct! ${currentQuestion?.explanation}`
      : `Not quite. The correct answer was ${currentQuestion?.correctAnswer}. ${currentQuestion?.explanation}`;

    const speechData = await generateSpeech(feedbackText, personality.voice);
    if (speechData && audioRef.current) {
      audioRef.current.src = `data:audio/mp3;base64,${speechData}`;
      audioRef.current.play();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 flex flex-col gap-8">
      <audio ref={audioRef} className="hidden" />
      
      {/* Header */}
      <div className="flex justify-between items-center bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
            {personality.name[0]}
          </div>
          <div>
            <h2 className="font-bold text-white">{personality.name}</h2>
            <p className="text-xs text-zinc-400">AI Host Active</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Score</p>
            <p className="text-2xl font-black text-indigo-400">{score}</p>
          </div>
          <button 
            onClick={() => {
              if (isLiveMode) {
                disconnect();
                setIsLiveMode(false);
              } else {
                connect();
                setIsLiveMode(true);
              }
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
              isLiveMode 
                ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
            }`}
          >
            {isLiveMode ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isLiveMode ? 'End Live Session' : 'Go Live (Voice)'}
          </button>
        </div>
      </div>

      {/* Game Area */}
      <div className="min-h-[400px] flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">
          {gameState === 'loading' ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
              <p className="text-zinc-400 font-medium">Host is preparing the next challenge...</p>
            </motion.div>
          ) : gameState === 'question' || gameState === 'feedback' ? (
            <motion.div 
              key="question"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex flex-col gap-8"
            >
              <div className="bg-zinc-900/80 p-8 rounded-3xl border border-zinc-800 shadow-2xl">
                <h3 className="text-2xl md:text-3xl font-bold text-white text-center leading-tight">
                  {currentQuestion?.question}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentQuestion?.options.map((option, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={!selectedAnswer ? { scale: 1.02 } : {}}
                    whileTap={!selectedAnswer ? { scale: 0.98 } : {}}
                    onClick={() => handleAnswer(option)}
                    disabled={!!selectedAnswer}
                    className={`p-6 rounded-2xl border-2 text-left transition-all font-bold text-lg ${
                      selectedAnswer === option
                        ? option === currentQuestion.correctAnswer
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : 'bg-red-500/20 border-red-500 text-red-400'
                        : selectedAnswer && option === currentQuestion.correctAnswer
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    <span className="mr-4 text-zinc-500">{String.fromCharCode(65 + idx)}.</span>
                    {option}
                  </motion.button>
                ))}
              </div>

              {gameState === 'feedback' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex flex-col items-center gap-6"
                >
                  <div className="bg-indigo-500/10 p-6 rounded-2xl border border-indigo-500/20 w-full text-center">
                    <p className="text-indigo-300 italic">"{currentQuestion?.explanation}"</p>
                  </div>
                  <button 
                    onClick={loadNextQuestion}
                    className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg shadow-indigo-500/30 transition-all"
                  >
                    Next Question <ArrowRight className="w-6 h-6" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Live Transcription Overlay */}
      {isLiveMode && isConnected && (
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50"
        >
          <div className="bg-black/80 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">Live Conversation</p>
            </div>
            <p className="text-white text-sm line-clamp-2 italic">
              {transcription || "Listening for your voice..."}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
};
