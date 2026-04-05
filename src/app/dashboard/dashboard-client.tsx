'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Clock, 
  Trophy, 
  Target,
  ArrowRight,
  Calendar,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DashboardStats, TryoutPackage, UserTryoutSession } from '@/types';
import { formatDate, calculateScore, getSubtestColor } from '@/utils/helpers';

interface DashboardClientProps {
  user: {
    id: string;
    username: string;
    fullName: string;
    role: string;
  };
  stats: DashboardStats;
  tryouts: TryoutPackage[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.25, 1, 0.5, 1] as const,
    },
  },
};

export function DashboardClient({ user, stats, tryouts }: DashboardClientProps) {
  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Welcome Section */}
          <motion.div variants={itemVariants}>
            <h1 className="text-3xl font-bold text-neutral-900">
              Halo, {user.fullName}! 👋
            </h1>
            <p className="mt-2 text-neutral-600">
              Selamat datang kembali. Siap berlatih hari ini?
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card variant="stats" className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <CardContent className="p-6 relative">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-white/80 text-sm">Tryout Tersedia</p>
                    <p className="text-3xl font-bold text-white">{stats.totalTryouts}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-primary-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-neutral-500 text-sm">Tryout Selesai</p>
                    <p className="text-3xl font-bold text-neutral-900">{stats.completedTryouts}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-amber-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-neutral-500 text-sm">Rata-rata Skor</p>
                    <p className="text-3xl font-bold text-neutral-900">{stats.averageScore}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-violet-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
                    <Target className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-neutral-500 text-sm">Soal Dikerjakan</p>
                    <p className="text-3xl font-bold text-neutral-900">{stats.totalQuestionsAnswered}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Available Tryouts */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle>Tryout Tersedia</CardTitle>
                    <Badge variant="primary">{tryouts.length} Tryout</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {tryouts.length === 0 ? (
                    <div className="text-center py-12">
                      <BookOpen className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                      <p className="text-neutral-500">Belum ada tryout tersedia</p>
                    </div>
                  ) : (
                    tryouts.map((tryout) => (
                      <div
                        key={tryout.id}
                        className="flex items-center justify-between p-4 rounded-xl border border-neutral-200 hover:border-primary-300 hover:shadow-medium transition-all duration-250"
                      >
                        <div className="flex items-start gap-4">
                          <div 
                            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: getSubtestColor(tryout.subtestCode || '') + '20' }}
                          >
                            <BookOpen className="w-6 h-6" style={{ color: getSubtestColor(tryout.subtestCode || '') }} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-neutral-900">{tryout.name}</h3>
                            <div className="flex items-center gap-3 mt-1 text-sm text-neutral-500">
                              <span className="flex items-center gap-1">
                                <Target className="w-4 h-4" />
                                {tryout.subtestName}
                              </span>
                              <span className="flex items-center gap-1">
                                <HelpCircle className="w-4 h-4" />
                                {tryout.questionCount} Soal
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {tryout.timeLimitMinutes} Menit
                              </span>
                            </div>
                          </div>
                        </div>
                        <Link href={`/tryout/${tryout.id}`}>
                          <Button size="sm" leftIcon={<Play className="w-4 h-4" />}>
                            Mulai
                          </Button>
                        </Link>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Sessions */}
            <motion.div variants={itemVariants}>
              <Card className="h-full">
                <CardHeader className="pb-4">
                  <CardTitle>Riwayat Tryout</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {stats.recentSessions.length === 0 ? (
                    <div className="text-center py-12">
                      <Calendar className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                      <p className="text-neutral-500">Belum ada riwayat</p>
                      <p className="text-sm text-neutral-400 mt-1">
                        Mulai kerjakan tryout untuk melihat riwayat
                      </p>
                    </div>
                  ) : (
                    stats.recentSessions.map((session) => (
                      <div
                        key={session.id}
                        className="p-4 rounded-xl bg-neutral-50 border border-neutral-100"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-medium text-neutral-900">{session.tryoutName}</h4>
                            <p className="text-sm text-neutral-500">{session.subtestName}</p>
                          </div>
                          {session.status === 'completed' ? (
                            <Badge variant={session.score && session.score >= 70 ? 'success' : 'warning'}>
                              {session.score}
                            </Badge>
                          ) : (
                            <Badge variant="info">Sedang Mengerjakan</Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-neutral-400">
                            {formatDate(session.startedAt)}
                          </span>
                          {session.status === 'completed' ? (
                            <Link 
                              href={`/tryout/${session.tryoutId}/result?session=${session.id}`}
                              className="text-primary-600 hover:text-primary-700 font-medium"
                            >
                              Lihat Hasil
                            </Link>
                          ) : (
                            <Link 
                              href={`/tryout/${session.tryoutId}`}
                              className="text-primary-600 hover:text-primary-700 font-medium"
                            >
                              Lanjutkan
                            </Link>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
