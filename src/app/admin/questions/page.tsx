import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAllQuestions, getAllSubtests } from '@/actions/admin';
import { QuestionsClient } from './questions-client';

export default async function QuestionsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login?callbackUrl=/admin/questions');
  }

  if (session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  const [questions, subtests] = await Promise.all([
    getAllQuestions(),
    getAllSubtests(),
  ]);

  return (
    <QuestionsClient 
      questions={questions} 
      subtests={subtests}
      userId={parseInt(session.user.id)}
    />
  );
}
