// SNBT Tryout Platform - Type Definitions

export type UserRole = 'admin' | 'user';

export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string | null;
  role: UserRole;
  createdAt: string;
}

export type SubtestCode = 'PU' | 'PPU' | 'PBM' | 'PM_TPS' | 'LBI' | 'LBE' | 'PM_LIT';
export type SubtestCategory = 'TPS' | 'LITERASI';

export interface Subtest {
  id: number;
  code: SubtestCode;
  name: string;
  category: SubtestCategory;
  description: string;
  defaultTimeMinutes: number;
  defaultQuestionCount: number;
  icon: string;
  color: string;
}

export interface Option {
  label: string;
  text: string;
  image?: string | null;
}

export interface Question {
  id: number;
  subtestId: number;
  subtestName?: string;
  subtestCode?: SubtestCode;
  questionText: string;
  questionImages: string[];
  options: Option[];
  correctAnswer: string;
  explanationText: string;
  explanationImages: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  isActive: boolean;
  createdAt: string;
}

export interface TryoutPackage {
  id: number;
  name: string;
  description: string;
  subtestId: number;
  subtestName?: string;
  subtestCode?: SubtestCode;
  questionCount: number;
  timeLimitMinutes: number;
  status: 'draft' | 'published' | 'archived';
  createdBy: number;
  createdAt: string;
}

export interface UserTryoutSession {
  id: number;
  userId: number;
  tryoutId: number;
  tryoutName?: string;
  subtestName?: string;
  subtestCode?: SubtestCode;
  startedAt: string;
  completedAt?: string | null;
  score: number;
  correctCount: number;
  totalQuestions: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  timeSpentSeconds?: number;
}

export interface UserAnswer {
  id: number;
  sessionId: number;
  questionId: number;
  questionText?: string;
  questionImages?: string[];
  options?: Option[];
  correctAnswer?: string;
  explanationText?: string;
  explanationImages?: string[];
  userAnswer: string | null;
  isCorrect: boolean | null;
  answeredAt: string;
}

export interface TryoutResult {
  session: UserTryoutSession;
  answers: UserAnswer[];
  statistics: {
    totalQuestions: number;
    answeredCount: number;
    correctCount: number;
    wrongCount: number;
    emptyCount: number;
    score: number;
    percentage: number;
  };
}

export interface DashboardStats {
  totalTryouts: number;
  completedTryouts: number;
  averageScore: number;
  totalQuestionsAnswered: number;
  recentSessions: UserTryoutSession[];
}

export interface AdminStats {
  totalUsers: number;
  totalQuestions: number;
  totalTryouts: number;
  totalSessions: number;
  recentUsers: User[];
  recentSessions: UserTryoutSession[];
}
