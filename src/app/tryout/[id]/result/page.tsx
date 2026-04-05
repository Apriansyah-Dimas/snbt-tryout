import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getTryoutResult } from '@/actions/session';
import { ResultClient } from './result-client';

interface ResultPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ session?: string }>;
}

export default async function ResultPage({ params, searchParams }: ResultPageProps) {
  const session = await getServerSession(authOptions);
  const { id } = await params;
  const { session: sessionIdParam } = await searchParams;

  if (!session) {
    redirect('/login');
  }

  if (!sessionIdParam) {
    redirect('/dashboard');
  }

  const sessionId = parseInt(sessionIdParam);
  const { session: tryoutSession, answers } = await getTryoutResult(sessionId);

  if (!tryoutSession) {
    redirect('/dashboard');
  }

  // Verify the session belongs to the current user
  if (tryoutSession.userId !== parseInt(session.user.id)) {
    redirect('/dashboard');
  }

  return (
    <ResultClient
      session={tryoutSession}
      answers={answers}
    />
  );
}
