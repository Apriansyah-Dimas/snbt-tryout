import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getDashboardStats, getPublishedTryouts } from '@/actions/tryout';
import { DashboardClient } from './dashboard-client';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login?callbackUrl=/dashboard');
  }

  if (session.user.role === 'admin') {
    redirect('/admin');
  }

  const userId = parseInt(session.user.id);
  const [stats, tryouts] = await Promise.all([
    getDashboardStats(userId),
    getPublishedTryouts(),
  ]);

  return (
    <DashboardClient 
      user={session.user}
      stats={stats}
      tryouts={tryouts}
    />
  );
}
