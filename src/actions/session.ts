'use server';

import { getDb } from '@/lib/db';
import { Question, TryoutPackage, UserTryoutSession } from '@/types';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function getTryoutDetails(tryoutId: number): Promise<{ tryout: TryoutPackage | null; questions: Question[] }> {
  try {
    const db = getDb();
    
    // Get tryout details
    const tryout = db.prepare(`
      SELECT 
        tp.id,
        tp.name,
        tp.description,
        tp.subtest_id as subtestId,
        s.name as subtestName,
        s.code as subtestCode,
        tp.question_count as questionCount,
        tp.time_limit_minutes as timeLimitMinutes,
        tp.status,
        tp.created_by as createdBy,
        tp.created_at as createdAt
      FROM tryout_packages tp
      JOIN subtests s ON tp.subtest_id = s.id
      WHERE tp.id = ? AND tp.status = 'published'
    `).get(tryoutId) as TryoutPackage | undefined;

    if (!tryout) {
      return { tryout: null, questions: [] };
    }

    // Get questions for this tryout
    const questions = db.prepare(`
      SELECT 
        q.id,
        q.subtest_id as subtestId,
        s.name as subtestName,
        s.code as subtestCode,
        q.question_text as questionText,
        q.question_images as questionImages,
        q.options,
        q.correct_answer as correctAnswer,
        q.explanation_text as explanationText,
        q.explanation_images as explanationImages,
        q.difficulty,
        q.is_active as isActive,
        q.created_at as createdAt
      FROM tryout_questions tq
      JOIN questions q ON tq.question_id = q.id
      JOIN subtests s ON q.subtest_id = s.id
      WHERE tq.tryout_id = ?
      ORDER BY tq.order_number
    `).all(tryoutId) as Question[];

    // Parse JSON fields
    const parsedQuestions = questions.map(q => ({
      ...q,
      questionImages: JSON.parse(q.questionImages as unknown as string || '[]'),
      options: JSON.parse(q.options as unknown as string),
      explanationImages: JSON.parse(q.explanationImages as unknown as string || '[]'),
    }));

    return { tryout, questions: parsedQuestions };
  } catch (error) {
    console.error('Error fetching tryout details:', error);
    return { tryout: null, questions: [] };
  }
}

export async function startTryoutSession(userId: number, tryoutId: number): Promise<number> {
  try {
    const db = getDb();
    
    // Check if there's an existing in-progress session
    const existingSession = db.prepare(`
      SELECT id FROM user_tryout_sessions 
      WHERE user_id = ? AND tryout_id = ? AND status = 'in_progress'
    `).get(userId, tryoutId) as { id: number } | undefined;

    if (existingSession) {
      return existingSession.id;
    }

    // Get question count
    const tryout = db.prepare(`
      SELECT question_count FROM tryout_packages WHERE id = ?
    `).get(tryoutId) as { question_count: number } | undefined;

    // Create new session
    const result = db.prepare(`
      INSERT INTO user_tryout_sessions (user_id, tryout_id, total_questions, status)
      VALUES (?, ?, ?, 'in_progress')
    `).run(userId, tryoutId, tryout?.question_count || 0);

    return result.lastInsertRowid as number;
  } catch (error) {
    console.error('Error starting tryout session:', error);
    throw error;
  }
}

export async function saveAnswer(sessionId: number, questionId: number, userAnswer: string | null): Promise<void> {
  try {
    const db = getDb();
    
    // Get correct answer
    const question = db.prepare(`
      SELECT correct_answer FROM questions WHERE id = ?
    `).get(questionId) as { correct_answer: string } | undefined;

    const isCorrect = question ? userAnswer === question.correct_answer : false;

    // Check if answer already exists
    const existingAnswer = db.prepare(`
      SELECT id FROM user_answers 
      WHERE session_id = ? AND question_id = ?
    `).get(sessionId, questionId) as { id: number } | undefined;

    if (existingAnswer) {
      // Update existing answer
      db.prepare(`
        UPDATE user_answers 
        SET user_answer = ?, is_correct = ?, answered_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(userAnswer, isCorrect ? 1 : 0, existingAnswer.id);
    } else {
      // Insert new answer
      db.prepare(`
        INSERT INTO user_answers (session_id, question_id, user_answer, is_correct)
        VALUES (?, ?, ?, ?)
      `).run(sessionId, questionId, userAnswer, isCorrect ? 1 : 0);
    }
  } catch (error) {
    console.error('Error saving answer:', error);
    throw error;
  }
}

export async function submitTryout(sessionId: number, timeSpentSeconds: number): Promise<void> {
  try {
    const db = getDb();
    
    // Calculate score
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct
      FROM user_answers
      WHERE session_id = ?
    `).get(sessionId) as { total: number; correct: number };

    const score = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

    // Update session
    db.prepare(`
      UPDATE user_tryout_sessions 
      SET 
        status = 'completed',
        completed_at = CURRENT_TIMESTAMP,
        score = ?,
        correct_count = ?,
        time_spent_seconds = ?
      WHERE id = ?
    `).run(score, stats.correct, timeSpentSeconds, sessionId);

    revalidatePath('/dashboard');
  } catch (error) {
    console.error('Error submitting tryout:', error);
    throw error;
  }
}

export async function getTryoutResult(sessionId: number): Promise<{ session: UserTryoutSession | null; answers: any[] }> {
  try {
    const db = getDb();
    
    const session = db.prepare(`
      SELECT 
        uts.id,
        uts.user_id as userId,
        uts.tryout_id as tryoutId,
        tp.name as tryoutName,
        s.name as subtestName,
        s.code as subtestCode,
        uts.started_at as startedAt,
        uts.completed_at as completedAt,
        uts.score,
        uts.correct_count as correctCount,
        uts.total_questions as totalQuestions,
        uts.status,
        uts.time_spent_seconds as timeSpentSeconds
      FROM user_tryout_sessions uts
      JOIN tryout_packages tp ON uts.tryout_id = tp.id
      JOIN subtests s ON tp.subtest_id = s.id
      WHERE uts.id = ?
    `).get(sessionId) as UserTryoutSession | undefined;

    if (!session) {
      return { session: null, answers: [] };
    }

    const answers = db.prepare(`
      SELECT 
        ua.id,
        ua.session_id as sessionId,
        ua.question_id as questionId,
        q.question_text as questionText,
        q.question_images as questionImages,
        q.options,
        q.correct_answer as correctAnswer,
        q.explanation_text as explanationText,
        q.explanation_images as explanationImages,
        ua.user_answer as userAnswer,
        ua.is_correct as isCorrect,
        ua.answered_at as answeredAt
      FROM user_answers ua
      JOIN questions q ON ua.question_id = q.id
      WHERE ua.session_id = ?
      ORDER BY ua.id
    `).all(sessionId);

    // Parse JSON fields
    const parsedAnswers = answers.map((a: any) => ({
      ...a,
      questionImages: JSON.parse(a.questionImages || '[]'),
      options: JSON.parse(a.options),
      explanationImages: JSON.parse(a.explanationImages || '[]'),
    }));

    return { session, answers: parsedAnswers };
  } catch (error) {
    console.error('Error fetching tryout result:', error);
    return { session: null, answers: [] };
  }
}
