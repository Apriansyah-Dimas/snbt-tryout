'use server';

import { getDb } from '@/lib/db';
import { Subtest, TryoutPackage, UserTryoutSession, DashboardStats } from '@/types';

export async function getSubtests(): Promise<Subtest[]> {
  try {
    const db = getDb();
    const subtests = db.prepare(`
      SELECT 
        id,
        code,
        name,
        category,
        description,
        default_time_minutes as defaultTimeMinutes,
        default_question_count as defaultQuestionCount,
        icon,
        color
      FROM subtests
      ORDER BY category, id
    `).all() as Subtest[];
    
    return subtests;
  } catch (error) {
    console.error('Error fetching subtests:', error);
    return [];
  }
}

export async function getPublishedTryouts(): Promise<TryoutPackage[]> {
  try {
    const db = getDb();
    const tryouts = db.prepare(`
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
      WHERE tp.status = 'published'
      ORDER BY tp.created_at DESC
    `).all() as TryoutPackage[];
    
    return tryouts;
  } catch (error) {
    console.error('Error fetching tryouts:', error);
    return [];
  }
}

export async function getUserSessions(userId: number): Promise<UserTryoutSession[]> {
  try {
    const db = getDb();
    const sessions = db.prepare(`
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
      WHERE uts.user_id = ?
      ORDER BY uts.started_at DESC
      LIMIT 10
    `).all(userId) as UserTryoutSession[];
    
    return sessions;
  } catch (error) {
    console.error('Error fetching user sessions:', error);
    return [];
  }
}

export async function getDashboardStats(userId: number): Promise<DashboardStats> {
  try {
    const db = getDb();
    
    // Total tryouts available
    const totalTryoutsResult = db.prepare(`
      SELECT COUNT(*) as count FROM tryout_packages WHERE status = 'published'
    `).get() as { count: number };
    
    // Completed sessions
    const completedResult = db.prepare(`
      SELECT COUNT(*) as count FROM user_tryout_sessions 
      WHERE user_id = ? AND status = 'completed'
    `).get(userId) as { count: number };
    
    // Average score
    const avgScoreResult = db.prepare(`
      SELECT AVG(score) as average FROM user_tryout_sessions 
      WHERE user_id = ? AND status = 'completed'
    `).get(userId) as { average: number | null };
    
    // Total questions answered
    const questionsResult = db.prepare(`
      SELECT SUM(total_questions) as total FROM user_tryout_sessions 
      WHERE user_id = ?
    `).get(userId) as { total: number | null };
    
    // Recent sessions
    const recentSessions = db.prepare(`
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
      WHERE uts.user_id = ?
      ORDER BY uts.started_at DESC
      LIMIT 5
    `).all(userId) as UserTryoutSession[];
    
    return {
      totalTryouts: totalTryoutsResult.count,
      completedTryouts: completedResult.count,
      averageScore: Math.round(avgScoreResult.average || 0),
      totalQuestionsAnswered: questionsResult.total || 0,
      recentSessions,
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return {
      totalTryouts: 0,
      completedTryouts: 0,
      averageScore: 0,
      totalQuestionsAnswered: 0,
      recentSessions: [],
    };
  }
}
