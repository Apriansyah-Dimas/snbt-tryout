'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  HelpCircle,
  ArrowLeft,
  RotateCcw,
  BookOpen,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserTryoutSession } from '@/types';
import { formatTime, cn } from '@/utils/helpers';
import { SafeHtml } from '@/components/ui/safe-html';

interface ResultClientProps {
  session: UserTryoutSession;
  answers: any[];
}

export function ResultClient({ session, answers }: ResultClientProps) {
  const [showPembahasan, setShowPembahasan] = useState(false);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set());

  const totalQuestions = answers.length;
  const correctCount = answers.filter(a => a.isCorrect).length;
  const wrongCount = answers.filter(a => !a.isCorrect && a.userAnswer).length;
  const emptyCount = answers.filter(a => !a.userAnswer).length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const togglePembahasan = (questionId: number) => {
    setExpandedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'bg-amber-50 border-amber-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-8"
        >
          {/* Back Button */}
          <Link href="/dashboard">
            <Button variant="ghost" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Kembali ke Dashboard
            </Button>
          </Link>

          {/* Result Card */}
          <Card className={cn('border-2', getScoreBgColor(percentage))}>
            <CardContent className="p-8">
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6"
                  style={{ backgroundColor: percentage >= 80 ? '#10b98120' : percentage >= 60 ? '#f59e0b20' : '#ef444420' }}
                >
                  <Trophy className={cn('w-10 h-10', getScoreColor(percentage))} />
                </motion.div>

                <h1 className="text-2xl font-bold text-neutral-900 mb-2">
                  Tryout Selesai!
                </h1>
                <p className="text-neutral-600 mb-6">
                  {session.tryoutName} • {session.subtestName}
                </p>

                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="mb-8"
                >
                  <div className={cn('text-6xl font-bold mb-2', getScoreColor(percentage))}>
                    {percentage}
                  </div>
                  <p className="text-neutral-500">Skor Kamu</p>
                </motion.div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
                  <div className="p-4 rounded-xl bg-white border border-neutral-200">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <HelpCircle className="w-4 h-4 text-neutral-400" />
                      <span className="text-sm text-neutral-500">Total</span>
                    </div>
                    <p className="text-2xl font-bold text-neutral-900">{totalQuestions}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-emerald-600">Benar</span>
                    </div>
                    <p className="text-2xl font-bold text-emerald-600">{correctCount}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-sm text-red-600">Salah</span>
                    </div>
                    <p className="text-2xl font-bold text-red-600">{wrongCount}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-neutral-100 border border-neutral-200">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-neutral-500" />
                      <span className="text-sm text-neutral-500">Waktu</span>
                    </div>
                    <p className="text-2xl font-bold text-neutral-700">
                      {formatTime(session.timeSpentSeconds || 0)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={`/tryout/${session.tryoutId}`}>
              <Button variant="outline" size="lg" leftIcon={<RotateCcw className="w-5 h-5" />}>
                Coba Lagi
              </Button>
            </Link>
            <Button
              size="lg"
              leftIcon={<BookOpen className="w-5 h-5" />}
              onClick={() => setShowPembahasan(!showPembahasan)}
            >
              {showPembahasan ? 'Sembunyikan Pembahasan' : 'Lihat Pembahasan'}
            </Button>
          </div>

          {/* Pembahasan Section */}
          {showPembahasan && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-bold text-neutral-900">Pembahasan Soal</h2>
              
              {answers.map((answer, index) => (
                <Card key={answer.id} className="overflow-hidden">
                  <button
                    onClick={() => togglePembahasan(answer.questionId)}
                    className="w-full p-6 text-left hover:bg-neutral-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge variant={answer.isCorrect ? 'success' : answer.userAnswer ? 'error' : 'default'}>
                            Soal {index + 1}
                          </Badge>
                          {answer.isCorrect ? (
                            <span className="text-emerald-600 text-sm font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Benar
                            </span>
                          ) : answer.userAnswer ? (
                            <span className="text-red-600 text-sm font-medium flex items-center gap-1">
                              <XCircle className="w-4 h-4" /> Salah
                            </span>
                          ) : (
                            <span className="text-neutral-500 text-sm font-medium flex items-center gap-1">
                              <HelpCircle className="w-4 h-4" /> Kosong
                            </span>
                          )}
                        </div>
                        <div className="text-neutral-900 line-clamp-2">
                          <SafeHtml html={answer.questionText} />
                        </div>
                      </div>
                      {expandedQuestions.has(answer.questionId) ? (
                        <ChevronUp className="w-5 h-5 text-neutral-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-neutral-400 flex-shrink-0" />
                      )}
                    </div>
                  </button>

                  {expandedQuestions.has(answer.questionId) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-neutral-200"
                    >
                      <div className="p-6 space-y-4">
                        {/* Question Images */}
                        {answer.questionImages && answer.questionImages.length > 0 && (
                          <div className="space-y-2">
                            {answer.questionImages.map((img: string, idx: number) => (
                              <img
                                key={idx}
                                src={img}
                                alt={`Gambar soal ${idx + 1}`}
                                className="max-w-full rounded-lg border border-neutral-200"
                              />
                            ))}
                          </div>
                        )}

                        {/* Options */}
                        <div className="space-y-2">
                          <p className="font-medium text-neutral-900">Pilihan Jawaban:</p>
                          {answer.options.map((option: any) => (
                            <div
                              key={option.label}
                              className={cn(
                                'flex items-center gap-3 p-3 rounded-lg',
                                option.label === answer.correctAnswer
                                  ? 'bg-emerald-50 border border-emerald-200'
                                  : option.label === answer.userAnswer && option.label !== answer.correctAnswer
                                  ? 'bg-red-50 border border-red-200'
                                  : 'bg-neutral-50'
                              )}
                            >
                              <span
                                className={cn(
                                  'w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm',
                                  option.label === answer.correctAnswer
                                    ? 'bg-emerald-500 text-white'
                                    : option.label === answer.userAnswer && option.label !== answer.correctAnswer
                                    ? 'bg-red-500 text-white'
                                    : 'bg-neutral-200 text-neutral-600'
                                )}
                              >
                                {option.label}
                              </span>
                              <span className="flex-1">{option.text}</span>
                              {option.label === answer.correctAnswer && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Explanation */}
                        {answer.explanationText && (
                          <div className="p-4 rounded-xl bg-primary-50 border border-primary-100">
                            <p className="font-medium text-primary-900 mb-2">Pembahasan:</p>
                            <div className="text-primary-800">
                              <SafeHtml html={answer.explanationText} />
                            </div>
                            {answer.explanationImages && answer.explanationImages.length > 0 && (
                              <div className="mt-3 space-y-2">
                                {answer.explanationImages.map((img: string, idx: number) => (
                                  <img
                                    key={idx}
                                    src={img}
                                    alt={`Gambar pembahasan ${idx + 1}`}
                                    className="max-w-full rounded-lg border border-primary-200"
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </Card>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
