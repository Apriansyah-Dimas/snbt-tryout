'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Flag,
  AlertCircle,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Question, TryoutPackage } from '@/types';
import { saveAnswer, submitTryout } from '@/actions/session';
import { formatTime, cn } from '@/utils/helpers';
import { SafeHtml } from '@/components/ui/safe-html';

interface TryoutInterfaceProps {
  tryout: TryoutPackage;
  questions: Question[];
  sessionId: number;
  userId: number;
}

export function TryoutInterface({ tryout, questions, sessionId, userId }: TryoutInterfaceProps) {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | null>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState(tryout.timeLimitMinutes * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.values(answers).filter(a => a !== null && a !== undefined).length;

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-save answer when changed
  const handleAnswer = useCallback(async (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    await saveAnswer(sessionId, questionId, answer);
  }, [sessionId]);

  const toggleFlag = (questionIndex: number) => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionIndex)) {
        newSet.delete(questionIndex);
      } else {
        newSet.add(questionIndex);
      }
      return newSet;
    });
  };

  const navigateToQuestion = (index: number) => {
    if (index >= 0 && index < totalQuestions) {
      setCurrentQuestionIndex(index);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const timeSpent = (tryout.timeLimitMinutes * 60) - timeRemaining;
      await submitTryout(sessionId, timeSpent);
      router.push(`/tryout/${tryout.id}/result?session=${sessionId}`);
    } catch (error) {
      console.error('Error submitting tryout:', error);
      setIsSubmitting(false);
    }
  };

  const getTimerColor = () => {
    const minutes = timeRemaining / 60;
    if (minutes <= 1) return 'text-red-600 animate-pulse';
    if (minutes <= 5) return 'text-amber-600';
    return 'text-neutral-700';
  };

  const getTimerBgColor = () => {
    const minutes = timeRemaining / 60;
    if (minutes <= 1) return 'bg-red-50 border-red-200';
    if (minutes <= 5) return 'bg-amber-50 border-amber-200';
    return 'bg-white border-neutral-200';
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-neutral-200 shadow-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Tryout Info */}
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#10b98120' }}>
                <BookOpen className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h1 className="font-semibold text-neutral-900 text-sm sm:text-base">{tryout.name}</h1>
                <p className="text-xs text-neutral-500">{tryout.subtestName}</p>
              </div>
            </div>

            {/* Timer */}
            <div className={cn('flex items-center gap-2 px-4 py-2 rounded-xl border', getTimerBgColor())}>
              <Clock className={cn('w-5 h-5', getTimerColor())} />
              <span className={cn('font-mono font-bold text-lg', getTimerColor())}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Navigation - Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="p-4">
              <h3 className="font-semibold text-neutral-900 mb-4">Navigasi Soal</h3>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, index) => {
                  const isAnswered = answers[q.id] !== null && answers[q.id] !== undefined;
                  const isFlagged = flaggedQuestions.has(index);
                  const isCurrent = index === currentQuestionIndex;

                  return (
                    <button
                      key={q.id}
                      onClick={() => navigateToQuestion(index)}
                      className={cn(
                        'relative h-10 rounded-lg font-medium text-sm transition-all duration-200',
                        isCurrent && 'ring-2 ring-primary-500 ring-offset-2',
                        isAnswered 
                          ? 'bg-primary-500 text-white' 
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      )}
                    >
                      {index + 1}
                      {isFlagged && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full border-2 border-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-neutral-200 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-primary-500" />
                  <span className="text-neutral-600">Sudah dijawab ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-neutral-100 border border-neutral-300" />
                  <span className="text-neutral-600">Belum dijawab ({totalQuestions - answeredCount})</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-amber-500" />
                  <span className="text-neutral-600">Ditandai ({flaggedQuestions.size})</span>
                </div>
              </div>
            </Card>

            {/* Submit Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={() => setShowSubmitConfirm(true)}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Mengirim...' : 'Selesai & Submit'}
            </Button>
          </div>

          {/* Question Area */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestionIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-6 sm:p-8">
                  {/* Question Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <Badge variant="primary" className="mb-2">
                        Soal {currentQuestionIndex + 1} dari {totalQuestions}
                      </Badge>
                      <span className="ml-2 text-sm text-neutral-500">
                        • {getDifficultyLabel(currentQuestion.difficulty)}
                      </span>
                    </div>
                    <button
                      onClick={() => toggleFlag(currentQuestionIndex)}
                      className={cn(
                        'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors',
                        flaggedQuestions.has(currentQuestionIndex)
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                      )}
                    >
                      <Flag className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {flaggedQuestions.has(currentQuestionIndex) ? 'Ditandai' : 'Tandai'}
                      </span>
                    </button>
                  </div>

                  {/* Question Text */}
                  <div className="mb-8">
                    <div className="text-lg text-neutral-900 leading-relaxed">
                      <SafeHtml html={currentQuestion.questionText} />
                    </div>
                    
                    {/* Question Images */}
                    {currentQuestion.questionImages && currentQuestion.questionImages.length > 0 && (
                      <div className="mt-4 space-y-4">
                        {currentQuestion.questionImages.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`Gambar soal ${idx + 1}`}
                            className="max-w-full rounded-xl border border-neutral-200"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    {currentQuestion.options.map((option) => (
                      <button
                        key={option.label}
                        onClick={() => handleAnswer(currentQuestion.id, option.label)}
                        className={cn(
                          'w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200',
                          answers[currentQuestion.id] === option.label
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-neutral-200 hover:border-primary-300 hover:bg-neutral-50'
                        )}
                      >
                        <span 
                          className={cn(
                            'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm transition-colors',
                            answers[currentQuestion.id] === option.label
                              ? 'bg-primary-500 text-white'
                              : 'bg-neutral-100 text-neutral-600'
                          )}
                        >
                          {option.label}
                        </span>
                        <div className="flex-1 pt-1">
                          <span className="text-neutral-900">{option.text}</span>
                          {option.image && (
                            <img
                              src={option.image}
                              alt={`Pilihan ${option.label}`}
                              className="mt-2 max-w-full rounded-lg"
                            />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex items-center justify-between mt-8 pt-6 border-t border-neutral-200">
                    <Button
                      variant="ghost"
                      onClick={() => navigateToQuestion(currentQuestionIndex - 1)}
                      disabled={currentQuestionIndex === 0}
                      leftIcon={<ChevronLeft className="w-5 h-5" />}
                    >
                      Sebelumnya
                    </Button>

                    <span className="text-sm text-neutral-500">
                      {answeredCount} dari {totalQuestions} soal dijawab
                    </span>

                    <Button
                      variant="ghost"
                      onClick={() => navigateToQuestion(currentQuestionIndex + 1)}
                      disabled={currentQuestionIndex === totalQuestions - 1}
                      rightIcon={<ChevronRight className="w-5 h-5" />}
                    >
                      Selanjutnya
                    </Button>
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900">Konfirmasi Submit</h3>
            </div>

            <p className="text-neutral-600 mb-6">
              Apakah kamu yakin ingin menyelesaikan tryout ini?
            </p>

            <div className="bg-neutral-50 rounded-xl p-4 mb-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Total Soal:</span>
                <span className="font-medium text-neutral-900">{totalQuestions}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Sudah Dijawab:</span>
                <span className="font-medium text-primary-600">{answeredCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Belum Dijawab:</span>
                <span className="font-medium text-amber-600">{totalQuestions - answeredCount}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowSubmitConfirm(false)}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button
                className="flex-1"
                onClick={handleSubmit}
                isLoading={isSubmitting}
              >
                Ya, Submit
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function getDifficultyLabel(difficulty: string): string {
  switch (difficulty) {
    case 'easy':
      return 'Mudah';
    case 'medium':
      return 'Sedang';
    case 'hard':
      return 'Sulit';
    default:
      return difficulty;
  }
}
