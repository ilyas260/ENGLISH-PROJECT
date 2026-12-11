/**
 * Baamboozle English Game - Backend API Server
 * Lightweight Node.js + Express + pg connector
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const { signAuthToken, optionalAuth, requireAuth } = require('./lib/auth');
const createTeacherRouter = require('./lib/teacherRoutes');
const { classifyInterlanguageError } = require('./lib/interlanguage');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve ONLY whitelisted public frontend files & folders (never expose .env, server.js, schema.sql, .git)
const noCacheHeaders = (res, filePath) => {
  if (/\.(html|js|css)$/i.test(filePath)) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  }
};
const PUBLIC_FILES = new Set(['index.html', 'login.html', 'teacher.html', 'styles.css']);
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
PUBLIC_FILES.forEach((file) => {
  app.get(`/${file}`, (req, res) => {
    noCacheHeaders(res, file);
    res.sendFile(path.join(__dirname, file));
  });
});
app.use('/js', express.static(path.join(__dirname, 'js'), { setHeaders: noCacheHeaders }));
app.use('/partials', express.static(path.join(__dirname, 'partials'), { setHeaders: noCacheHeaders }));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// PostgreSQL Pool Connection
const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'english_game',
  connectionTimeoutMillis: 3000,
});

// Auto-initialize schema if tables do not exist
async function ensureDatabaseSchema() {
  try {
    const check = await pool.query("SELECT to_regclass('public.users') as exists");
    if (!check.rows[0].exists) {
      console.log('⚡ Table "users" not found: initializing database from schema.sql...');
      const schemaPath = path.join(__dirname, 'schema.sql');
      if (fs.existsSync(schemaPath)) {
        const sql = fs.readFileSync(schemaPath, 'utf8');
        await pool.query(sql);
        console.log('✅ PostgreSQL database initialized automatically with schema and seed data!');
      }
    } else {
      // Idempotent migrations for existing databases
      await pool.query("ALTER TABLE themes ADD COLUMN IF NOT EXISTS level VARCHAR(10) DEFAULT 'A1'");
      await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'student'");
      await pool.query("ALTER TABLE exercises ADD COLUMN IF NOT EXISTS skill_tag VARCHAR(50) DEFAULT 'vocabulary'");
      await pool.query("ALTER TABLE exercises ADD COLUMN IF NOT EXISTS explanation TEXT");
      await pool.query(`
        CREATE TABLE IF NOT EXISTS classes (
          id SERIAL PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          teacher_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS class_students (
          class_id INT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
          user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (class_id, user_id)
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS answer_log (
          id SERIAL PRIMARY KEY,
          user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          exercise_id INT REFERENCES exercises(id) ON DELETE SET NULL,
          theme_id INT REFERENCES themes(id) ON DELETE SET NULL,
          user_answer TEXT,
          result VARCHAR(15) NOT NULL CHECK (result IN ('correct', 'close', 'wrong')),
          time_spent_ms INT DEFAULT 0,
          answered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await pool.query("CREATE INDEX IF NOT EXISTS idx_answer_log_user_time ON answer_log(user_id, answered_at DESC)");
      await pool.query("ALTER TABLE answer_log ADD COLUMN IF NOT EXISTS interlanguage_type VARCHAR(50)");
      await pool.query("ALTER TABLE answer_log ADD COLUMN IF NOT EXISTS interlanguage_detail TEXT");
      await pool.query(`
        CREATE TABLE IF NOT EXISTS teacher_notes (
          id SERIAL PRIMARY KEY,
          teacher_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          note TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);
    }

    // Playful themes (Gen-Z slang, memes, silly animal idioms, pop culture)
    // are a MISC category – they are not a CEFR level.
    await pool.query(`
      UPDATE themes SET level = 'MISC'
      WHERE id IN (4, 5, 8)
         OR title ILIKE '%slang%'
         OR title ILIKE '%gen-z%'
         OR title ILIKE '%gen z%'
         OR title ILIKE '%pop culture%'
         OR title ILIKE '%meme%'
    `);
  } catch (err) {
    console.warn('⚠️  Auto-migration check note:', err.message);
  }
}

// Test connection on launch
pool.connect()
  .then(async (client) => {
    console.log('✅ Connected to PostgreSQL database successfully!');
    client.release();
    await ensureDatabaseSchema();
  })
  .catch((err) => {
    console.warn('⚠️  PostgreSQL connection warning:', err.message);
    console.warn('👉 Please ensure PostgreSQL is running and credentials match in .env / schema.sql');
  });

// -------------------------------------------------------------
// 1. HEALTH & STATUS ENDPOINT
// -------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() as current_time, COUNT(*)::int as theme_count FROM themes');
    return res.json({
      status: 'connected',
      database: process.env.PGDATABASE || 'english_game',
      time: result.rows[0].current_time,
      themesAvailable: result.rows[0].theme_count
    });
  } catch (err) {
    return res.status(503).json({
      status: 'disconnected',
      error: err.message,
      hint: 'Make sure your PostgreSQL database exists and schema.sql has been executed.'
    });
  }
});

// -------------------------------------------------------------
// 2. AUTHENTICATION (Register & Login)
// -------------------------------------------------------------
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  try {
    // Check if user or email already exists
    const checkUser = await pool.query(
      'SELECT id, username, email FROM users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($2)',
      [username.trim(), email.trim()]
    );

    if (checkUser.rows.length > 0) {
      const match = checkUser.rows[0];
      if (match.username.toLowerCase() === username.trim().toLowerCase()) {
        return res.status(409).json({ error: 'Username is already taken.' });
      }
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const insertResult = await pool.query(
      `INSERT INTO users (username, email, password_hash, role, total_score)
       VALUES ($1, $2, $3, 'student', 0)
       RETURNING id, username, email, role, total_score, created_at`,
      [username.trim(), email.trim(), passwordHash]
    );

    const newUser = insertResult.rows[0];
    const token = signAuthToken(newUser);
    return res.status(201).json({
      message: 'Account created successfully!',
      user: newUser,
      token
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Server error during registration: ' + err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { login, password } = req.body;

  if (!login || !password) {
    return res.status(400).json({ error: 'Please provide email/username and password.' });
  }

  try {
    const userQuery = await pool.query(
      `SELECT id, username, email, password_hash, role, total_score, created_at
       FROM users
       WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)`,
      [login.trim()]
    );

    if (userQuery.rows.length === 0) {
      return res.status(401).json({ error: 'No account found with this username or email.' });
    }

    const user = userQuery.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Incorrect password. Emotional damage!' });
    }

    delete user.password_hash;
    const token = signAuthToken(user);
    return res.json({
      message: 'Login successful!',
      user,
      token
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error during login: ' + err.message });
  }
});

// -------------------------------------------------------------
// 3. THEMES & EXERCISES ENDPOINTS
// -------------------------------------------------------------
app.get('/api/themes', async (req, res) => {
  const levelFilter = req.query.level ? req.query.level.toUpperCase() : null;
  try {
    const query = `
      SELECT t.id, t.title, t.description, t.color_theme, t.icon, t.level, t.lesson_title, t.lesson_content,
             COUNT(e.id)::int AS exercise_count
      FROM themes t
      LEFT JOIN exercises e ON e.theme_id = t.id
      WHERE ($1::text IS NULL OR $1::text = 'ALL' OR UPPER(t.level) = $1::text)
      GROUP BY t.id
      ORDER BY t.id ASC
    `;
    const result = await pool.query(query, [levelFilter]);
    return res.json(result.rows);
  } catch (err) {
    console.error('Error fetching themes:', err);
    return res.status(500).json({ error: 'Could not fetch themes: ' + err.message });
  }
});

app.get('/api/themes/:id/exercises', async (req, res) => {
  const themeId = parseInt(req.params.id, 10);
  if (isNaN(themeId)) {
    return res.status(400).json({ error: 'Invalid theme ID.' });
  }

  try {
    const themeRes = await pool.query('SELECT * FROM themes WHERE id = $1', [themeId]);
    if (themeRes.rows.length === 0) {
      return res.status(404).json({ error: 'Theme not found.' });
    }

    const exercisesRes = await pool.query(
      `SELECT id, theme_id, question_type, question_text, options_json, correct_answer, close_answers_json
       FROM exercises
       WHERE theme_id = $1
       ORDER BY id ASC`,
      [themeId]
    );

    return res.json({
      theme: themeRes.rows[0],
      exercises: exercisesRes.rows
    });
  } catch (err) {
    console.error('Error fetching exercises:', err);
    return res.status(500).json({ error: 'Could not fetch exercises: ' + err.message });
  }
});

// -------------------------------------------------------------
// 4. SCORES, ANSWER LOGGING & LEADERBOARD
// -------------------------------------------------------------
app.post('/api/scores', optionalAuth, async (req, res) => {
  const { themeId, score } = req.body;

  if (themeId === undefined || score === undefined) {
    return res.status(400).json({ error: 'Theme ID and score are required.' });
  }
  const numericScore = Number(score);
  if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 50000) {
    return res.status(400).json({ error: 'Invalid score value.' });
  }

  // Never trust client-supplied userId; use verified token identity
  const userId = req.user ? req.user.id : null;

  try {
    const scoreInsert = await pool.query(
      `INSERT INTO scores (user_id, theme_id, score)
       VALUES ($1, $2, $3)
       RETURNING id, user_id, theme_id, score, played_at`,
      [userId, themeId, numericScore]
    );

    let updatedTotalScore = null;
    if (userId) {
      const userUpdate = await pool.query(
        `UPDATE users
         SET total_score = total_score + $1
         WHERE id = $2
         RETURNING total_score`,
        [numericScore, userId]
      );
      if (userUpdate.rows.length > 0) {
        updatedTotalScore = userUpdate.rows[0].total_score;
      }
    }

    return res.status(201).json({
      message: 'Score saved successfully!',
      scoreRecord: scoreInsert.rows[0],
      updatedTotalScore
    });
  } catch (err) {
    console.error('Error saving score:', err);
    return res.status(500).json({ error: 'Could not save score: ' + err.message });
  }
});

app.post('/api/answers', requireAuth, async (req, res) => {
  const { exerciseId, themeId, userAnswer, result, timeSpentMs } = req.body || {};
  if (!['correct', 'close', 'wrong'].includes(result)) {
    return res.status(400).json({ error: 'Invalid answer result.' });
  }

  try {
    let skillTag = '';
    let priorMissCount = 0;
    if (exerciseId) {
      const exRes = await pool.query('SELECT skill_tag FROM exercises WHERE id = $1', [exerciseId]);
      if (exRes.rows[0]) skillTag = exRes.rows[0].skill_tag || '';
      if (result === 'wrong') {
        const missRes = await pool.query(
          "SELECT COUNT(*)::int AS cnt FROM answer_log WHERE user_id = $1 AND exercise_id = $2 AND result = 'wrong'",
          [req.user.id, exerciseId]
        );
        priorMissCount = missRes.rows[0]?.cnt || 0;
      }
    }

    const il = classifyInterlanguageError({ userAnswer, skillTag, result, priorMissCount });

    await pool.query(
      `INSERT INTO answer_log (user_id, exercise_id, theme_id, user_answer, result, interlanguage_type, interlanguage_detail, time_spent_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        req.user.id,
        exerciseId || null,
        themeId || null,
        typeof userAnswer === 'string' ? userAnswer.slice(0, 500) : '',
        result,
        il.type,
        il.detail,
        Math.max(0, Math.min(600000, parseInt(timeSpentMs, 10) || 0))
      ]
    );
    return res.status(201).json({ ok: true, interlanguage_type: il.type });
  } catch (err) {
    return res.status(500).json({ error: 'Could not log answer: ' + err.message });
  }
});

// Teacher Dashboard API
app.use('/api/teacher', createTeacherRouter(pool));

app.get('/api/leaderboard', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, total_score, created_at
       FROM users
       ORDER BY total_score DESC, id ASC
       LIMIT 10`
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('Error fetching leaderboard:', err);
    return res.status(500).json({ error: 'Could not fetch leaderboard: ' + err.message });
  }
});

// -------------------------------------------------------------
// 5. STICKERS & VIDEOS DISCOVERY ENDPOINT
// Scans /assets/stickers/ for any media (PNG, JPG, GIF, WEBP, MP4, WEBM)
// -------------------------------------------------------------
app.get('/api/stickers', (req, res) => {
  const baseDir = path.join(__dirname, 'assets', 'stickers');
  const categories = ['correct', 'close', 'wrong'];
  const result = {
    correct: [],
    close: [],
    wrong: []
  };

  categories.forEach((cat) => {
    const catDir = path.join(baseDir, cat);
    if (fs.existsSync(catDir)) {
      const files = fs.readdirSync(catDir);
      result[cat] = files
        .filter(f => /\.(png|jpe?g|gif|webp|mp4|webm)$/i.test(f) && !f.endsWith('.svg'))
        .map(f => `/assets/stickers/${cat}/${f}`);
    }
  });

  return res.json(result);
});

// -------------------------------------------------------------
// 6. ENGLISH SENTENCE COACH ENDPOINT (/api/coach)
// Analyzes free English sentences (built-in ESL rules + LanguageTool)
// -------------------------------------------------------------
const COACH_RULES = [
  {
    pattern: /\bi\b(?![.'’])/g,
    replace: 'I',
    type: 'spelling',
    rule: 'Pronoun "I" capitalization',
    explanation_fr: 'En anglais, le pronom "I" (je) s\'écrit toujours en majuscule.',
    explanation_en: 'In English, the pronoun "I" is always capitalized.'
  },
  {
    pattern: /\b(he|she|it)\s+don['’]?t\b/gi,
    replace: (m, subj) => `${subj} doesn't`,
    type: 'grammar',
    rule: '3rd person singular negative (doesn\'t)',
    explanation_fr: 'Avec he/she/it au présent simple négatif, on utilise "doesn\'t" (et non "don\'t").',
    explanation_en: 'With he/she/it in the present simple negative, use "doesn\'t" instead of "don\'t".'
  },
  {
    pattern: /\bdoesn['’]?t\s+([a-z]+)(s|es)\b/gi,
    replace: (m, verb) => `doesn't ${verb}`,
    type: 'grammar',
    rule: 'Bare infinitive after doesn\'t',
    explanation_fr: 'Après "doesn\'t", le verbe reste à la base verbale (sans -s).',
    explanation_en: 'After "doesn\'t", keep the main verb in its base form (no -s).'
  },
  {
    pattern: /\b(can|could|must|should|would|might|may|will)\s+to\s+([a-z]+)\b/gi,
    replace: (m, modal, verb) => `${modal} ${verb}`,
    type: 'grammar',
    rule: 'No "to" after modal verbs',
    explanation_fr: 'Les modaux (can, must, should, will...) ne sont jamais suivis de "to".',
    explanation_en: 'Modal verbs (can, must, should, will...) are followed by the bare infinitive without "to".'
  },
  {
    pattern: /\bi\s+am\s+agree\b/gi,
    replace: 'I agree',
    type: 'grammar',
    rule: '"Agree" is a verb, not an adjective',
    explanation_fr: 'On dit "I agree" (verbe), jamais "I am agree".',
    explanation_en: 'Use "I agree" directly—"agree" is a verb, not an adjective.'
  },
  {
    pattern: /\bi\s+have\s+(\d+)\s+years?\b/gi,
    replace: (m, age) => `I am ${age} years old`,
    type: 'grammar',
    rule: 'Age uses "to be", not "to have"',
    explanation_fr: 'Pour l\'âge, l\'anglais utilise le verbe "to be" : "I am ... years old".',
    explanation_en: 'Express age with "to be": "I am ... years old", not "I have".'
  },
  {
    pattern: /\b(informations|advices|furnitures|homeworks|knowledges)\b/gi,
    replace: (m) => m.slice(0, -1),
    type: 'grammar',
    rule: 'Uncountable nouns have no plural -s',
    explanation_fr: 'Ce nom est indénombrable en anglais : il ne prend jamais de "-s" au pluriel.',
    explanation_en: 'This noun is uncountable in English and never takes a plural "-s".'
  },
  {
    pattern: /\bmore\s+(better|easier|faster|bigger|smaller|nicer|older|younger)\b/gi,
    replace: (m, adj) => adj,
    type: 'grammar',
    rule: 'Double comparative',
    explanation_fr: 'N\'ajoutez pas "more" devant un comparatif court déjà en "-er" ou irrégulier ("better").',
    explanation_en: 'Do not use "more" before a short "-er" comparative or "better".'
  },
  {
    pattern: /\blisten\s+music\b/gi,
    replace: 'listen to music',
    type: 'grammar',
    rule: 'Preposition "to" after listen',
    explanation_fr: 'Le verbe "listen" demande la préposition "to" devant un objet : "listen to music".',
    explanation_en: '"Listen" requires the preposition "to" before an object: "listen to music".'
  },
  {
    pattern: /\bdepends\s+of\b/gi,
    replace: 'depends on',
    type: 'grammar',
    rule: 'Preposition "on" after depend',
    explanation_fr: 'On dit "depend on" (et non "depend of" comme en français).',
    explanation_en: 'Use "depends on", not "depends of".'
  },
  {
    pattern: /\bexplain\s+me\b/gi,
    replace: 'explain to me',
    type: 'grammar',
    rule: '"Explain" takes "to" before a person',
    explanation_fr: 'En anglais, on dit "explain something to me" (avec "to").',
    explanation_en: 'Use "explain to me" instead of "explain me".'
  },
  {
    pattern: /\bmarried\s+with\b/gi,
    replace: 'married to',
    type: 'grammar',
    rule: 'Preposition "to" with married',
    explanation_fr: 'On dit "married to someone" (et non "married with").',
    explanation_en: 'Say "married to someone", not "married with".'
  },
  {
    pattern: /\ba\s+([aeiou][a-z]+)\b/gi,
    replace: (m, word) => (/^(uni|use|eur|one)/i.test(word) ? m : `an ${word}`),
    type: 'grammar',
    rule: 'Article "an" before vowel sound',
    explanation_fr: 'Utilisez "an" (au lieu de "a") devant un mot commençant par un son voyelle.',
    explanation_en: 'Use "an" instead of "a" before words starting with a vowel sound.'
  },
  {
    pattern: /\b(teh|recieve|definately|seperate|occured|untill|wich|becuase|tommorow)\b/gi,
    replace: (m) => ({
      teh: 'the', recieve: 'receive', definately: 'definitely', seperate: 'separate',
      occured: 'occurred', untill: 'until', wich: 'which', becuase: 'because', tommorow: 'tomorrow'
    }[m.toLowerCase()] || m),
    type: 'spelling',
    rule: 'Common English spelling fix',
    explanation_fr: 'Petite faute d\'orthographe fréquente corrigée.',
    explanation_en: 'Common English spelling mistake fixed.'
  }
];

function analyzeEnglishLocally(rawText) {
  let corrected = rawText.trim();
  const issues = [];

  if (corrected.length > 0 && /^[a-z]/.test(corrected)) {
    const first = corrected[0];
    corrected = first.toUpperCase() + corrected.slice(1);
    issues.push({
      wrong: first,
      suggestion: first.toUpperCase(),
      type: 'style',
      rule: 'Sentence capitalization',
      explanation_fr: 'Commencez la phrase par une lettre majuscule.',
      explanation_en: 'Start your sentence with a capital letter.'
    });
  }

  for (const rule of COACH_RULES) {
    rule.pattern.lastIndex = 0;
    const matches = [...corrected.matchAll(rule.pattern)];
    if (matches.length > 0) {
      const sample = matches[0][0];
      const next = corrected.replace(rule.pattern, rule.replace);
      if (next !== corrected) {
        corrected = next;
        issues.push({
          wrong: sample,
          suggestion: next.slice(Math.max(0, matches[0].index), Math.max(0, matches[0].index) + sample.length + 6).trim(),
          type: rule.type,
          rule: rule.rule,
          explanation_fr: rule.explanation_fr,
          explanation_en: rule.explanation_en
        });
      }
    }
  }

  if (corrected.length > 0 && !/[.!?]$/.test(corrected)) {
    corrected += '.';
    issues.push({
      wrong: '(no punctuation)',
      suggestion: '.',
      type: 'style',
      rule: 'End punctuation',
      explanation_fr: 'Terminez la phrase par un point (.), un point d\'interrogation (?) ou d\'exclamation (!).',
      explanation_en: 'End your sentence with proper punctuation (. ? !).'
    });
  }

  return { corrected, issues };
}

app.post('/api/coach', async (req, res) => {
  const rawText = (req.body && typeof req.body.text === 'string') ? req.body.text.trim() : '';
  if (!rawText) {
    return res.status(400).json({ error: 'Please enter an English sentence to check.' });
  }
  if (rawText.length > 1000) {
    return res.status(400).json({ error: 'Sentence is too long (max 1000 characters).' });
  }

  const localResult = analyzeEnglishLocally(rawText);
  let source = 'built-in';

  // Optional enrichment via public LanguageTool API when online (2.5s timeout)
  if (typeof fetch === 'function') {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const params = new URLSearchParams({ text: rawText, language: 'en-US' });
      const ltRes = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
        signal: controller.signal
      });
      if (ltRes.ok) {
        const ltData = await ltRes.json();
        if (Array.isArray(ltData.matches) && ltData.matches.length > 0 && localResult.issues.length === 0) {
          source = 'languagetool';
          let ltText = rawText;
          // Apply non-overlapping replacements from end to start
          const sorted = [...ltData.matches]
            .filter(m => m.replacements && m.replacements.length > 0)
            .sort((a, b) => b.offset - a.offset);
          for (const m of sorted) {
            const rep = m.replacements[0].value;
            const wrong = rawText.slice(m.offset, m.offset + m.length);
            ltText = ltText.slice(0, m.offset) + rep + ltText.slice(m.offset + m.length);
            localResult.issues.push({
              wrong,
              suggestion: rep,
              type: (m.rule && m.rule.issueType === 'misspelling') ? 'spelling' : 'grammar',
              rule: (m.rule && m.rule.description) || 'Grammar / Style suggestion',
              explanation_fr: m.message,
              explanation_en: m.message
            });
          }
          localResult.corrected = ltText;
        }
      }
    } catch (_) {
      // Offline or timeout: keep local analyzer result silently
    } finally {
      clearTimeout(timer);
    }
  }

  return res.json({
    original: rawText,
    corrected: localResult.corrected,
    isPerfect: localResult.issues.length === 0,
    issues: localResult.issues,
    source
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Baamboozle English Game Server running on port ${PORT}`);
  console.log(`👉 Open http://localhost:${PORT} in your browser!`);
  console.log(`=======================================================`);
});
