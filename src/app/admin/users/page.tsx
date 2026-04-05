import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAllUsers } from '@/actions/admin';
import { UsersClient } from './users-client';

export default async function UsersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login?callbackUrl=/admin/users');
  }

  if (session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  const users = await getAllUsers();

  return <UsersClient users={users} />;
}
