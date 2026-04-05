import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function calculateScore(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'easy':
      return 'text-emerald-600 bg-emerald-50';
    case 'medium':
      return 'text-amber-600 bg-amber-50';
    case 'hard':
      return 'text-rose-600 bg-rose-50';
    default:
      return 'text-neutral-600 bg-neutral-50';
  }
}

export function getDifficultyLabel(difficulty: string): string {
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

export function getSubtestColor(code: string): string {
  const colors: Record<string, string> = {
    'PU': '#10b981',
    'PPU': '#3b82f6',
    'PBM': '#8b5cf6',
    'PM_TPS': '#f59e0b',
    'LBI': '#ec4899',
    'LBE': '#06b6d4',
    'PM_LIT': '#84cc16'
  };
  return colors[code] || '#10b981';
}

export function generateTryoutCode(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TRY${year}${month}${day}-${random}`;
}
