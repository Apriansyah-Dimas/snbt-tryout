'use server';

import { getDb } from '@/lib/db';
import { User, Question, TryoutPackage, UserTryoutSession, Subtest } from '@/types';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

export async function getAdminStats() {
  try {
    const db = getDb();
    
    const usersCount = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = ?').get('user') as { count: number };
    const questionsCount = db.prepare('SELECT COUNT(*) as count FROM questions').get() as { count: number };
    const tryoutsCount = db.prepare('SELECT COUNT(*) as count FROM tryout_packages').get() as { count: number };
    const sessionsCount = db.prepare('SELECT COUNT(*) as count FROM user_tryout_sessions').get() as { count: number };
    
    const recentUsers = db.prepare(`
      SELECT id, username, full_name as fullName, email, created_at as createdAt
      FROM users
      WHERE role = 'user'
      ORDER BY created_at DESC
      LIMIT 5
    `).all() as User[];
    
    const recentSessions = db.prepare(`
      SELECT 
        uts.id,
        uts.user_id as userId,
        u.full_name as userName,
        uts.tryout_id as tryoutId,
        tp.name as tryoutName,
        uts.score,
        uts.completed_at as completedAt
      FROM user_tryout_sessions uts
      JOIN users u ON uts.user_id = u.id
      JOIN tryout_packages tp ON uts.tryout_id = tp.id
      WHERE uts.status = 'completed'
      ORDER BY uts.completed_at DESC
      LIMIT 5
    `).all();
    
    return {
      totalUsers: usersCount.count,
      totalQuestions: questionsCount.count,
      totalTryouts: tryoutsCount.count,
      totalSessions: sessionsCount.count,
      recentUsers,
      recentSessions,
    };
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return null;
  }
}

export async function getAllUsers(): Promise<User[]> {
  try {
    const db = getDb();
    const users = db.prepare(`
      SELECT id, username, full_name as fullName, email, role, created_at as createdAt
      FROM users
      WHERE role = 'user'
      ORDER BY created_at DESC
    `).all() as User[];
    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

export async function createUser(data: {
  username: string;
  password: string;
  fullName: string;
  email?: string;
}) {
  try {
    const db = getDb();
    const hashedPassword = bcrypt.hashSync(data.password, 10);
    
    const result = db.prepare(`
      INSERT INTO users (username, password_hash, full_name, email, role)
      VALUES (?, ?, ?, ?, 'user')
    `).run(data.username, hashedPassword, data.fullName, data.email || null);
    
    revalidatePath('/admin/users');
    return { success: true, userId: result.lastInsertRowid };
  } catch (error: any) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return { success: false, error: 'Username sudah digunakan' };
    }
    return { success: false, error: 'Gagal membuat user' };
  }
}

export async function deleteUser(userId: number) {
  try {
    const db = getDb();
    db.prepare('DELETE FROM users WHERE id = ? AND role = ?').run(userId, 'user');
    revalidatePath('/admin/users');
    return { success: true };
  } catch (error) {
    console.error('Error deleting user:', error);
    return { success: false, error: 'Gagal menghapus user' };
  }
}

export async function getAllQuestions(): Promise<Question[]> {
  try {
    const db = getDb();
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
      FROM questions q
      JOIN subtests s ON q.subtest_id = s.id
      ORDER BY q.created_at DESC
    `).all() as Question[];
    
    return questions.map(q => ({
      ...q,
      questionImages: JSON.parse(q.questionImages as unknown as string || '[]'),
      options: JSON.parse(q.options as unknown as string),
      explanationImages: JSON.parse(q.explanationImages as unknown as string || '[]'),
    }));
  } catch (error) {
    console.error('Error fetching questions:', error);
    return [];
  }
}

export async function createQuestion(data: {
  subtestId: number;
  questionText: string;
  questionImages: string[];
  options: { label: string; text: string; image?: string | null }[];
  correctAnswer: string;
  explanationText: string;
  explanationImages: string[];
  difficulty: string;
  createdBy: number;
}) {
  try {
    const db = getDb();
    
    const result = db.prepare(`
      INSERT INTO questions (
        subtest_id, question_text, question_images, options, 
        correct_answer, explanation_text, explanation_images, 
        difficulty, created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.subtestId,
      data.questionText,
      JSON.stringify(data.questionImages),
      JSON.stringify(data.options),
      data.correctAnswer,
      data.explanationText,
      JSON.stringify(data.explanationImages),
      data.difficulty,
      data.createdBy
    );
    
    revalidatePath('/admin/questions');
    return { success: true, questionId: result.lastInsertRowid };
  } catch (error) {
    console.error('Error creating question:', error);
    return { success: false, error: 'Gagal membuat soal' };
  }
}

export async function deleteQuestion(questionId: number) {
  try {
    const db = getDb();
    db.prepare('DELETE FROM questions WHERE id = ?').run(questionId);
    revalidatePath('/admin/questions');
    return { success: true };
  } catch (error) {
    console.error('Error deleting question:', error);
    return { success: false, error: 'Gagal menghapus soal' };
  }
}

export async function getAllSubtests(): Promise<Subtest[]> {
  try {
    const db = getDb();
    const subtests = db.prepare(`
      SELECT 
        id, code, name, category, description,
        default_time_minutes as defaultTimeMinutes,
        default_question_count as defaultQuestionCount,
        icon, color
      FROM subtests
      ORDER BY category, id
    `).all() as Subtest[];
    return subtests;
  } catch (error) {
    console.error('Error fetching subtests:', error);
    return [];
  }
}

export async function getAllTryouts(): Promise<TryoutPackage[]> {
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
      ORDER BY tp.created_at DESC
    `).all() as TryoutPackage[];
    return tryouts;
  } catch (error) {
    console.error('Error fetching tryouts:', error);
    return [];
  }
}

export async function createTryout(data: {
  name: string;
  description: string;
  subtestId: number;
  questionCount: number;
  timeLimitMinutes: number;
  questionIds: number[];
  createdBy: number;
}) {
  try {
    const db = getDb();
    
    // Insert tryout package
    const result = db.prepare(`
      INSERT INTO tryout_packages (
        name, description, subtest_id, question_count, 
        time_limit_minutes, status, created_by
      )
      VALUES (?, ?, ?, ?, ?, 'published', ?)
    `).run(
      data.name,
      data.description,
      data.subtestId,
      data.questionCount,
      data.timeLimitMinutes,
      data.createdBy
    );
    
    const tryoutId = result.lastInsertRowid as number;
    
    // Insert tryout questions
    const insertQuestion = db.prepare(`
      INSERT INTO tryout_questions (tryout_id, question_id, order_number)
      VALUES (?, ?, ?)
    `);
    
    data.questionIds.forEach((questionId, index) => {
      insertQuestion.run(tryoutId, questionId, index + 1);
    });
    
    revalidatePath('/admin/tryouts');
    return { success: true, tryoutId };
  } catch (error) {
    console.error('Error creating tryout:', error);
    return { success: false, error: 'Gagal membuat tryout' };
  }
}

export async function deleteTryout(tryoutId: number) {
  try {
    const db = getDb();
    db.prepare('DELETE FROM tryout_packages WHERE id = ?').run(tryoutId);
    revalidatePath('/admin/tryouts');
    return { success: true };
  } catch (error) {
    console.error('Error deleting tryout:', error);
    return { success: false, error: 'Gagal menghapus tryout' };
  }
}

export async function getQuestionsBySubtest(subtestId: number): Promise<Question[]> {
  try {
    const db = getDb();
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
      FROM questions q
      JOIN subtests s ON q.subtest_id = s.id
      WHERE q.subtest_id = ? AND q.is_active = 1
      ORDER BY q.created_at DESC
    `).all(subtestId) as Question[];
    
    return questions.map(q => ({
      ...q,
      questionImages: JSON.parse(q.questionImages as unknown as string || '[]'),
      options: JSON.parse(q.options as unknown as string),
      explanationImages: JSON.parse(q.explanationImages as unknown as string || '[]'),
    }));
  } catch (error) {
    console.error('Error fetching questions by subtest:', error);
    return [];
  }
}
