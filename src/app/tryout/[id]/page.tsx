import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getTryoutDetails, startTryoutSession } from '@/actions/session';
import { TryoutInterface } from './tryout-interface';

interface TryoutPageProps {
  params: Promise<{ id: string }>;
}

export default async function TryoutPage({ params }: TryoutPageProps) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  if (!session) {
    redirect('/login?callbackUrl=/tryout/' + id);
  }

  if (session.user.role === 'admin') {
    redirect('/admin');
  }

  const tryoutId = parseInt(id);
  const userId = parseInt(session.user.id);

  const { tryout, questions } = await getTryoutDetails(tryoutId);

  if (!tryout || questions.length === 0) {
    redirect('/dashboard');
  }

  // Start or get existing session
  const sessionId = await startTryoutSession(userId, tryoutId);

  return (
    <TryoutInterface
      tryout={tryout}
      questions={questions}
      sessionId={sessionId}
      userId={userId}
    />
  );
}
