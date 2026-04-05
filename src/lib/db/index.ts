import Database from 'better-sqlite3';
import { join } from 'path';

const DB_PATH = join(process.cwd(), 'database', 'snbt_tryout.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initializeDatabase();
  }
  return db;
}

function initializeDatabase() {
  if (!db) return;

  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT CHECK(role IN ('admin', 'user')) NOT NULL DEFAULT 'user',
      full_name TEXT NOT NULL,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Subtests table (master data)
  db.exec(`
    CREATE TABLE IF NOT EXISTS subtests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT CHECK(category IN ('TPS', 'LITERASI')) NOT NULL,
      description TEXT,
      default_time_minutes INTEGER DEFAULT 25,
      default_question_count INTEGER DEFAULT 20,
      icon TEXT DEFAULT 'book-open',
      color TEXT DEFAULT '#10b981',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Questions table (bank soal)
  db.exec(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subtest_id INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      question_images TEXT DEFAULT '[]',
      options TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      explanation_text TEXT,
      explanation_images TEXT DEFAULT '[]',
      difficulty TEXT CHECK(difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'medium',
      is_active BOOLEAN DEFAULT 1,
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (subtest_id) REFERENCES subtests(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  // Tryout packages table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tryout_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      subtest_id INTEGER NOT NULL,
      question_count INTEGER NOT NULL DEFAULT 20,
      time_limit_minutes INTEGER NOT NULL DEFAULT 25,
      status TEXT CHECK(status IN ('draft', 'published', 'archived')) DEFAULT 'draft',
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (subtest_id) REFERENCES subtests(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  // Tryout questions (soal yang terpilih untuk tryout)
  db.exec(`
    CREATE TABLE IF NOT EXISTS tryout_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tryout_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      order_number INTEGER NOT NULL,
      FOREIGN KEY (tryout_id) REFERENCES tryout_packages(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id)
    )
  `);

  // User tryout sessions
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_tryout_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      tryout_id INTEGER NOT NULL,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      score INTEGER DEFAULT 0,
      correct_count INTEGER DEFAULT 0,
      total_questions INTEGER NOT NULL,
      status TEXT CHECK(status IN ('in_progress', 'completed', 'abandoned')) DEFAULT 'in_progress',
      time_spent_seconds INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (tryout_id) REFERENCES tryout_packages(id)
    )
  `);

  // User answers
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      user_answer TEXT,
      is_correct BOOLEAN,
      answered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES user_tryout_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id)
    )
  `);

  // Insert master data subtests if empty
  const subtestCount = db.prepare('SELECT COUNT(*) as count FROM subtests').get() as { count: number };
  if (subtestCount.count === 0) {
    const insertSubtest = db.prepare(`
      INSERT INTO subtests (code, name, category, description, default_time_minutes, default_question_count, icon, color)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const subtests = [
      ['PU', 'Penalaran Umum', 'TPS', 'Tes kemampuan berpikir logis dan analitis', 25, 30, 'brain', '#10b981'],
      ['PPU', 'Pengetahuan dan Pemahaman Umum', 'TPS', 'Tes pengetahuan umum dan kekinian', 15, 20, 'book-open', '#3b82f6'],
      ['PBM', 'Pemahaman Bacaan dan Menulis', 'TPS', 'Tes kemampuan memahami dan menganalisis teks', 20, 20, 'file-text', '#8b5cf6'],
      ['PM_TPS', 'Penalaran Matematika (TPS)', 'TPS', 'Tes penalaran logis matematika', 25, 20, 'calculator', '#f59e0b'],
      ['LBI', 'Literasi Bahasa Indonesia', 'LITERASI', 'Tes literasi dalam bahasa Indonesia', 30, 30, 'languages', '#ec4899'],
      ['LBE', 'Literasi Bahasa Inggris', 'LITERASI', 'Tes literasi dalam bahasa Inggris', 25, 20, 'globe', '#06b6d4'],
      ['PM_LIT', 'Penalaran Matematika (Literasi)', 'LITERASI', 'Tes literasi matematika', 25, 20, 'trending-up', '#84cc16']
    ];

    for (const subtest of subtests) {
      insertSubtest.run(...subtest);
    }
  }

  // Create default admin user if no users exist
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    
    db.prepare(`
      INSERT INTO users (username, password_hash, role, full_name, email)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin', hashedPassword, 'admin', 'Administrator', 'admin@snbt.com');
  }
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
