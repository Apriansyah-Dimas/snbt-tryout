import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAdminStats } from '@/actions/admin';
import { AdminDashboardClient } from './admin-client';

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login?callbackUrl=/admin');
  }

  if (session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  const stats = await getAdminStats();

  if (!stats) {
    return <div>Error loading dashboard</div>;
  }

  return <AdminDashboardClient stats={stats} />;
}
