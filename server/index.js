require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const builtinPassages = require('./passages');
const { generatePassage } = require('./generator');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ─── Security & Middleware ───
app.use(helmet({ contentSecurityPolicy: false })); // CSP off for SPA
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));

// CORS: restrict origins in production
const ALLOWED_ORIGINS = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(s => s.trim())
  : ['http://localhost:5173', 'http://localhost:3001'];

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (curl, mobile apps, same-origin)
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  }
}));

app.use(express.json({ limit: '100kb' })); // cap body size globally

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 60_000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', globalLimiter);

const writeLimiter = rateLimit({
  windowMs: 60_000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many write requests, please slow down.' },
});

// ─── Seed builtin passages on startup ───
db.seedPassages(builtinPassages);

// ─── Health check ───
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
});

// ─── Passages ───

// GET all passages (metadata only)
app.get('/api/passages', (req, res) => {
  try {
    const validLengths = ['short', 'medium', 'long'];
    const lengthFilter = validLengths.includes(req.query.length) ? req.query.length : null;
    const list = db.getPassagesMeta(lengthFilter);
    res.json(list);
  } catch (err) {
    console.error('Error fetching passages:', err);
    res.status(500).json({ error: 'Failed to fetch passages' });
  }
});

// GET single passage
app.get('/api/passages/:id', (req, res) => {
  try {
    const passage = db.getPassage(req.params.id);
    if (!passage) return res.status(404).json({ error: 'Passage not found' });
    res.json({
      id: passage.id,
      title: passage.title,
      category: passage.category,
      difficulty: passage.difficulty,
      text: passage.text,
      wordCount: passage.wordCount,
    });
  } catch (err) {
    console.error('Error fetching passage:', err);
    res.status(500).json({ error: 'Failed to fetch passage' });
  }
});

// Generate a passage from a title
app.post('/api/passages/generate', writeLimiter, (req, res) => {
  try {
    const { title, difficulty, length } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
    if (title.trim().length > 200) return res.status(400).json({ error: 'Title too long (max 200 chars)' });

    const validDiff = ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium';
    const validLen = ['short', 'medium', 'long'].includes(length) ? length : 'medium';

    const generated = generatePassage(title.trim(), validDiff, validLen);
    const id = uuidv4();

    db.createPassage({
      id,
      title: title.trim(),
      category: generated.category,
      difficulty: validDiff,
      length: validLen,
      text: generated.text,
      wordCount: generated.wordCount,
      questions: [],
    });

    res.json({
      id,
      title: title.trim(),
      category: generated.category,
      wordCount: generated.wordCount,
      length: validLen,
      preview: generated.text.substring(0, 150) + '...',
    });
  } catch (err) {
    console.error('Error generating passage:', err);
    res.status(500).json({ error: 'Failed to generate passage' });
  }
});

// Create a custom passage (paste own text)
app.post('/api/passages/custom', writeLimiter, (req, res) => {
  try {
    const { title, text, difficulty } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const cleanText = text.trim();
    if (cleanText.length > 50_000) return res.status(400).json({ error: 'Text too long (max 50,000 chars)' });

    const cleanTitle = (title && title.trim()) || 'Custom Passage';
    if (cleanTitle.length > 200) return res.status(400).json({ error: 'Title too long (max 200 chars)' });

    const words = cleanText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    if (wordCount < 10) return res.status(400).json({ error: 'Passage must be at least 10 words' });

    const len = wordCount <= 80 ? 'short' : wordCount <= 160 ? 'medium' : 'long';
    const id = uuidv4();

    db.createPassage({
      id,
      title: cleanTitle,
      category: 'Custom',
      difficulty: ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium',
      length: len,
      text: cleanText,
      wordCount,
      questions: [],
    });

    res.json({ id, wordCount, length: len });
  } catch (err) {
    console.error('Error creating custom passage:', err);
    res.status(500).json({ error: 'Failed to create passage' });
  }
});

// ─── Sessions ───

app.post('/api/sessions/start', writeLimiter, (req, res) => {
  try {
    const { passageId } = req.body;
    if (!passageId) return res.status(400).json({ error: 'passageId is required' });

    const passage = db.getPassage(passageId);
    if (!passage) return res.status(404).json({ error: 'Passage not found' });

    const sessionId = uuidv4();
    db.createSession(sessionId, passage.id);

    res.json({
      sessionId,
      passage: {
        id: passage.id,
        title: passage.title,
        category: passage.category,
        difficulty: passage.difficulty,
        text: passage.text,
        wordCount: passage.wordCount,
        hasQuiz: passage.questions && passage.questions.length > 0,
      },
    });
  } catch (err) {
    console.error('Error starting session:', err);
    res.status(500).json({ error: 'Failed to start session' });
  }
});

app.post('/api/sessions/:sessionId/finish-reading', (req, res) => {
  try {
    const session = db.getSession(req.params.sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const endTime = db.setReadingEndTime(session.id);
    const readingTimeMs = endTime - session.startTime;

    const passage = db.getPassage(session.passageId);
    if (!passage) return res.status(404).json({ error: 'Passage not found' });

    const wpm = readingTimeMs > 0 ? Math.round((passage.wordCount / readingTimeMs) * 60000) : 0;
    const questions = (passage.questions || []).map(q => ({
      id: q.id, question: q.question, options: q.options,
    }));

    res.json({ readingTimeMs, wpm, wordCount: passage.wordCount, questions });
  } catch (err) {
    console.error('Error finishing reading:', err);
    res.status(500).json({ error: 'Failed to finish reading' });
  }
});

app.post('/api/sessions/:sessionId/submit-quiz', (req, res) => {
  try {
    const session = db.getSession(req.params.sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const { answers } = req.body;
    if (!answers) return res.status(400).json({ error: 'Answers are required' });

    const passage = db.getPassage(session.passageId);
    if (!passage) return res.status(404).json({ error: 'Passage not found' });

    let correctCount = 0;
    const totalQuestions = passage.questions.length;
    const questionResults = passage.questions.map(q => {
      const userAnswer = answers[String(q.id)] !== undefined
        ? Number(answers[String(q.id)])
        : (answers[q.id] !== undefined ? Number(answers[q.id]) : -1);
      const isCorrect = userAnswer === q.correct;
      if (isCorrect) correctCount++;
      return {
        id: q.id, question: q.question, options: q.options,
        userAnswer, correctAnswer: q.correct, isCorrect,
      };
    });

    const readingTimeMs = (session.readingEndTime || Date.now()) - session.startTime;
    const wpm = readingTimeMs > 0 ? Math.round((passage.wordCount / readingTimeMs) * 60000) : 0;
    const comprehensionScore = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const adjustedWpm = Math.round(wpm * (comprehensionScore / 100));

    const result = {
      id: uuidv4(),
      passageId: passage.id,
      passageTitle: passage.title,
      category: passage.category,
      difficulty: passage.difficulty,
      wordCount: passage.wordCount,
      spokenWordCount: null,
      readingTimeMs, wpm, adjustedWpm,
      accuracy: null,
      comprehensionScore, correctCount, totalQuestions, questionResults,
      mode: 'silent',
      timestamp: new Date().toISOString(),
    };

    db.saveResult(result);
    db.finishSession(session.id);
    res.json(result);
  } catch (err) {
    console.error('Error submitting quiz:', err);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
});

// ─── Voice result with improved accuracy algorithm ───

function cleanWord(w) {
  return w.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function levenshtein(a, b) {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  // Optimized: only keep two rows instead of full matrix
  let prev = Array.from({ length: a.length + 1 }, (_, i) => i);
  let curr = new Array(a.length + 1);
  for (let i = 1; i <= b.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j - 1] === b[i - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[a.length];
}

function isFuzzyMatch(spoken, target) {
  if (spoken === target) return true;
  if (spoken.length < 2 || target.length < 2) return spoken === target;
  const maxDist = target.length <= 4 ? 1 : 2;
  return levenshtein(spoken, target) <= maxDist;
}

app.post('/api/results/voice', writeLimiter, (req, res) => {
  try {
    const { passageId, readingTimeMs, spokenText } = req.body;
    if (!passageId) return res.status(400).json({ error: 'passageId is required' });

    const passage = db.getPassage(passageId);
    if (!passage) return res.status(404).json({ error: 'Passage not found' });

    const spokenWords = spokenText ? spokenText.trim().split(/\s+/).filter(Boolean) : [];
    const spokenWordCount = spokenWords.length;
    const wpm = readingTimeMs > 0 ? Math.round((spokenWordCount / readingTimeMs) * 60000) : 0;

    // Accuracy: fuzzy matching with Levenshtein + lookahead
    const passageWords = passage.text.split(/\s+/).filter(Boolean).map(cleanWord).filter(Boolean);
    const spokenClean = spokenWords.map(cleanWord).filter(Boolean);

    let matchCount = 0;
    let passageIdx = 0;

    for (let i = 0; i < spokenClean.length && passageIdx < passageWords.length; i++) {
      if (!spokenClean[i]) continue;

      // Direct/fuzzy match at current position
      if (isFuzzyMatch(spokenClean[i], passageWords[passageIdx])) {
        matchCount++;
        passageIdx++;
        continue;
      }

      // Lookahead: check next 5 passage words
      let found = false;
      const lookahead = Math.min(5, passageWords.length - passageIdx - 1);
      for (let j = 1; j <= lookahead; j++) {
        if (isFuzzyMatch(spokenClean[i], passageWords[passageIdx + j])) {
          matchCount++;
          passageIdx = passageIdx + j + 1;
          found = true;
          break;
        }
      }

      // FIX D3: If not found, this spoken word is an extra insertion.
      // Do NOT advance passageIdx — the current passage word may still match later.
    }

    const accuracy = passageWords.length > 0
      ? Math.min(Math.round((matchCount / passageWords.length) * 100), 100)
      : 0;

    const result = {
      id: uuidv4(),
      passageId: passage.id,
      passageTitle: passage.title,
      category: passage.category,
      difficulty: passage.difficulty,
      wordCount: passage.wordCount,
      spokenWordCount,
      readingTimeMs, wpm,
      adjustedWpm: Math.round(wpm * (accuracy / 100)),
      accuracy,
      comprehensionScore: null, // voice mode has no comprehension quiz
      correctCount: matchCount,
      totalQuestions: passageWords.length,
      questionResults: [],
      mode: 'voice',
      timestamp: new Date().toISOString(),
    };

    db.saveResult(result);
    res.json(result);
  } catch (err) {
    console.error('Error submitting voice result:', err);
    res.status(500).json({ error: 'Failed to submit voice result' });
  }
});

// ─── Results & Info ───

app.get('/api/results', (req, res) => {
  try {
    res.json(db.getAllResults());
  } catch (err) {
    console.error('Error fetching results:', err);
    res.status(500).json({ error: 'Failed to fetch results' });
  }
});

app.get('/api/speed-info', (req, res) => {
  res.json({
    categories: [
      { label: 'Beginner', range: '1 - 50 WPM', color: '#ef4444', min: 0, max: 50 },
      { label: 'Slow Reader', range: '51 - 100 WPM', color: '#f97316', min: 51, max: 100 },
      { label: 'Below Average', range: '101 - 150 WPM', color: '#eab308', min: 101, max: 150 },
      { label: 'Average Reader', range: '151 - 200 WPM', color: '#a3e635', min: 151, max: 200 },
      { label: 'Good Reader', range: '201 - 250 WPM', color: '#22c55e', min: 201, max: 250 },
      { label: 'Fast Reader', range: '251 - 300 WPM', color: '#3b82f6', min: 251, max: 300 },
      { label: 'Speed Reader', range: '301 - 350 WPM', color: '#8b5cf6', min: 301, max: 350 },
      { label: 'Elite Reader', range: '350+ WPM', color: '#d946ef', min: 351, max: 99999 },
    ],
    averageWpm: 200,
    worldRecord: 4700,
  });
});

// ─── 404 for unknown API routes ───
app.all('/api/:path', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// ─── Production: serve static frontend ───
if (NODE_ENV === 'production') {
  const path = require('path');
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}

// ─── Start server ───
const server = app.listen(PORT, () => {
  console.log(`Velocity API running on http://localhost:${PORT} [${NODE_ENV}]`);
});

// ─── Graceful shutdown ───
function shutdown() {
  console.log('Shutting down...');
  server.close(() => {
    db.close();
    process.exit(0);
  });
  // Force exit after 5s if something hangs
  setTimeout(() => process.exit(1), 5000);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
