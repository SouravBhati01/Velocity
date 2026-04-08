const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, 'velocity.db'));

// Enable WAL mode for concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

// ─── Schema ───
db.exec(`
  CREATE TABLE IF NOT EXISTS passages (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT,
    difficulty TEXT,
    length TEXT,
    text TEXT NOT NULL,
    word_count INTEGER,
    questions TEXT DEFAULT '[]',
    is_builtin INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    passage_id TEXT NOT NULL,
    start_time INTEGER,
    reading_end_time INTEGER,
    finished INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS results (
    id TEXT PRIMARY KEY,
    passage_id TEXT,
    passage_title TEXT,
    category TEXT,
    difficulty TEXT,
    word_count INTEGER,
    spoken_word_count INTEGER,
    reading_time_ms INTEGER,
    wpm INTEGER,
    adjusted_wpm INTEGER,
    accuracy INTEGER,
    comprehension_score INTEGER,
    correct_count INTEGER,
    total_questions INTEGER,
    question_results TEXT DEFAULT '[]',
    mode TEXT,
    timestamp TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_passages_length ON passages(length);
  CREATE INDEX IF NOT EXISTS idx_results_timestamp ON results(timestamp);
  CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created_at);
`);

// ─── Prepared statements ───
const stmts = {
  // Passages
  getPassageById: db.prepare('SELECT * FROM passages WHERE id = ?'),
  getPassagesByLength: db.prepare('SELECT id, title, category, difficulty, word_count, length FROM passages WHERE length = ?'),
  getAllPassagesMeta: db.prepare('SELECT id, title, category, difficulty, word_count, length FROM passages'),
  insertPassage: db.prepare(`
    INSERT OR IGNORE INTO passages (id, title, category, difficulty, length, text, word_count, questions, is_builtin)
    VALUES (@id, @title, @category, @difficulty, @length, @text, @wordCount, @questions, @isBuiltin)
  `),

  // Sessions
  getSession: db.prepare('SELECT * FROM sessions WHERE id = ?'),
  insertSession: db.prepare(`
    INSERT INTO sessions (id, passage_id, start_time) VALUES (@id, @passageId, @startTime)
  `),
  updateSessionReadingEnd: db.prepare('UPDATE sessions SET reading_end_time = ? WHERE id = ?'),
  finishSession: db.prepare('UPDATE sessions SET finished = 1 WHERE id = ?'),
  cleanupStaleSessions: db.prepare("DELETE FROM sessions WHERE created_at < datetime('now', '-24 hours') AND finished = 0"),

  // Results
  insertResult: db.prepare(`
    INSERT INTO results (id, passage_id, passage_title, category, difficulty, word_count, spoken_word_count,
      reading_time_ms, wpm, adjusted_wpm, accuracy, comprehension_score, correct_count, total_questions,
      question_results, mode, timestamp)
    VALUES (@id, @passageId, @passageTitle, @category, @difficulty, @wordCount, @spokenWordCount,
      @readingTimeMs, @wpm, @adjustedWpm, @accuracy, @comprehensionScore, @correctCount, @totalQuestions,
      @questionResults, @mode, @timestamp)
  `),
  getAllResults: db.prepare('SELECT * FROM results ORDER BY timestamp DESC LIMIT 500'),
};

// ─── Seed builtin passages ───
function seedPassages(builtinPassages) {
  const insert = db.transaction((passages) => {
    for (const p of passages) {
      const actualWordCount = p.text.trim().split(/\s+/).filter(Boolean).length;
      stmts.insertPassage.run({
        id: String(p.id),
        title: p.title,
        category: p.category,
        difficulty: p.difficulty,
        length: p.length,
        text: p.text,
        wordCount: actualWordCount, // recalculated, not trusting hardcoded value
        questions: JSON.stringify(p.questions || []),
        isBuiltin: 1,
      });
    }
  });
  insert(builtinPassages);
}

// Cleanup stale sessions on startup
stmts.cleanupStaleSessions.run();

// ─── Helper functions ───
function getPassage(id) {
  const row = stmts.getPassageById.get(String(id));
  if (!row) return null;
  return {
    ...row,
    id: row.id,
    wordCount: row.word_count,
    questions: JSON.parse(row.questions || '[]'),
  };
}

function getPassagesMeta(lengthFilter) {
  const rows = lengthFilter
    ? stmts.getPassagesByLength.all(lengthFilter)
    : stmts.getAllPassagesMeta.all();
  return rows.map(r => ({
    id: r.id,
    title: r.title,
    category: r.category,
    difficulty: r.difficulty,
    wordCount: r.word_count,
    length: r.length,
  }));
}

function createPassage({ id, title, category, difficulty, length, text, wordCount, questions }) {
  stmts.insertPassage.run({
    id: String(id),
    title,
    category,
    difficulty,
    length,
    text,
    wordCount,
    questions: JSON.stringify(questions || []),
    isBuiltin: 0,
  });
}

function getSession(id) {
  const row = stmts.getSession.get(id);
  if (!row) return null;
  return {
    id: row.id,
    passageId: row.passage_id,
    startTime: row.start_time,
    readingEndTime: row.reading_end_time,
    finished: !!row.finished,
  };
}

function createSession(id, passageId) {
  stmts.insertSession.run({ id, passageId: String(passageId), startTime: Date.now() });
}

function setReadingEndTime(sessionId) {
  const now = Date.now();
  stmts.updateSessionReadingEnd.run(now, sessionId);
  return now;
}

function finishSession(sessionId) {
  stmts.finishSession.run(sessionId);
}

function saveResult(result) {
  stmts.insertResult.run({
    id: result.id,
    passageId: String(result.passageId),
    passageTitle: result.passageTitle,
    category: result.category,
    difficulty: result.difficulty,
    wordCount: result.wordCount,
    spokenWordCount: result.spokenWordCount || null,
    readingTimeMs: result.readingTimeMs,
    wpm: result.wpm,
    adjustedWpm: result.adjustedWpm,
    accuracy: result.accuracy != null ? result.accuracy : null,
    comprehensionScore: result.comprehensionScore != null ? result.comprehensionScore : null,
    correctCount: result.correctCount,
    totalQuestions: result.totalQuestions,
    questionResults: JSON.stringify(result.questionResults || []),
    mode: result.mode,
    timestamp: result.timestamp,
  });
}

function getAllResults() {
  const rows = stmts.getAllResults.all();
  return rows.map(r => ({
    id: r.id,
    passageId: r.passage_id,
    passageTitle: r.passage_title,
    category: r.category,
    difficulty: r.difficulty,
    wordCount: r.word_count,
    spokenWordCount: r.spoken_word_count,
    readingTimeMs: r.reading_time_ms,
    wpm: r.wpm,
    adjustedWpm: r.adjusted_wpm,
    accuracy: r.accuracy,
    comprehensionScore: r.comprehension_score,
    correctCount: r.correct_count,
    totalQuestions: r.total_questions,
    questionResults: JSON.parse(r.question_results || '[]'),
    mode: r.mode,
    timestamp: r.timestamp,
  }));
}

function close() {
  db.close();
}

module.exports = {
  seedPassages, getPassage, getPassagesMeta, createPassage,
  getSession, createSession, setReadingEndTime, finishSession,
  saveResult, getAllResults, close,
};
