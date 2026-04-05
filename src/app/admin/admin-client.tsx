'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Users, 
  FileQuestion, 
  BookOpen, 
  Activity,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AdminDashboardClientProps {
  stats: {
    totalUsers: number;
    totalQuestions: number;
    totalTryouts: number;
    totalSessions: number;
    recentUsers: any[];
    recentSessions: any[];
  };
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

export function AdminDashboardClient({ stats }: AdminDashboardClientProps) {
  const statCards = [
    {
      title: 'Total Pengguna',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      href: '/admin/users',
    },
    {
      title: 'Total Soal',
      value: stats.totalQuestions,
      icon: FileQuestion,
      color: 'bg-violet-500',
      href: '/admin/questions',
    },
    {
      title: 'Total Tryout',
      value: stats.totalTryouts,
      icon: BookOpen,
      color: 'bg-emerald-500',
      href: '/admin/tryouts',
    },
    {
      title: 'Total Sesi',
      value: stats.totalSessions,
      icon: Activity,
      color: 'bg-amber-500',
      href: '/admin/tryouts',
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-neutral-900">Dashboard Admin</h1>
        <p className="mt-2 text-neutral-600">
          Kelola pengguna, soal, dan tryout dari satu tempat.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="hover:shadow-medium transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-500">{stat.title}</p>
                    <p className="text-3xl font-bold text-neutral-900 mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Users */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle>Pengguna Terbaru</CardTitle>
                <Link href="/admin/users">
                  <Button variant="ghost" size="sm">Lihat Semua</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {stats.recentUsers.length === 0 ? (
                <p className="text-neutral-500 text-center py-8">Belum ada pengguna</p>
              ) : (
                <div className="space-y-4">
                  {stats.recentUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-neutral-50"
                    >
                      <div>
                        <p className="font-medium text-neutral-900">{user.fullName}</p>
                        <p className="text-sm text-neutral-500">@{user.username}</p>
                      </div>
                      <span className="text-xs text-neutral-400">
                        {new Date(user.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Sessions */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle>Sesi Terbaru</CardTitle>
                <Link href="/admin/tryouts">
                  <Button variant="ghost" size="sm">Lihat Semua</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {stats.recentSessions.length === 0 ? (
                <p className="text-neutral-500 text-center py-8">Belum ada sesi</p>
              ) : (
                <div className="space-y-4">
                  {stats.recentSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-neutral-50"
                    >
                      <div>
                        <p className="font-medium text-neutral-900">{session.userName}</p>
                        <p className="text-sm text-neutral-500">{session.tryoutName}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${session.score >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {session.score}
                        </p>
                        <p className="text-xs text-neutral-400">
                          {new Date(session.completedAt).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Aksi Cepat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link href="/admin/users">
                <Button className="w-full" variant="outline" leftIcon={<Users className="w-4 h-4" />}>
                  Tambah Pengguna
                </Button>
              </Link>
              <Link href="/admin/questions">
                <Button className="w-full" variant="outline" leftIcon={<FileQuestion className="w-4 h-4" />}>
                  Tambah Soal
                </Button>
              </Link>
              <Link href="/admin/tryouts">
                <Button className="w-full" variant="outline" leftIcon={<BookOpen className="w-4 h-4" />}>
                  Buat Tryout
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
