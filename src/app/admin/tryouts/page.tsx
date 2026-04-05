import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAllTryouts, getAllSubtests, getQuestionsBySubtest } from '@/actions/admin';
import { TryoutsClient } from './tryouts-client';

export default async function TryoutsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login?callbackUrl=/admin/tryouts');
  }

  if (session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  const [tryouts, subtests] = await Promise.all([
    getAllTryouts(),
    getAllSubtests(),
  ]);

  return (
    <TryoutsClient 
      tryouts={tryouts} 
      subtests={subtests}
      userId={parseInt(session.user.id)}
    />
  );
}
