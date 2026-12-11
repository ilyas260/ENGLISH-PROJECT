/**
 * scripts/seed_teacher.js
 * Idempotent demo seed for the Teacher Dashboard:
 *   - 1 demo teacher account: prof.sarah / Teacher2026! (role = 'teacher')
 *   - 1 demo class: "English B1-B2 — Groupe A"
 *   - 15 realistic students with 30 days of answer_log & scores + teacher_notes
 *
 * Run: node scripts/seed_teacher.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'english_game',
});

const STUDENTS_SPEC = [
  { username: 'emma_laurent',    email: 'emma.laurent@campus.edu',    profile: 'top',      weak: [],                                lastActiveDaysAgo: 0, streakBias: 0.9 },
  { username: 'lucas_bernard',   email: 'lucas.bernard@campus.edu',   profile: 'good',     weak: ['false_friends'],                 lastActiveDaysAgo: 1, streakBias: 0.8 },
  { username: 'chloe_martin',    email: 'chloe.martin@campus.edu',    profile: 'spelling', weak: ['spelling', 'irregular_verbs'],   lastActiveDaysAgo: 0, streakBias: 0.7 },
  { username: 'adam_benali',     email: 'adam.benali@campus.edu',     profile: 'top',      weak: ['advanced_grammar'],              lastActiveDaysAgo: 1, streakBias: 0.9 },
  { username: 'ines_mansouri',   email: 'ines.mansouri@campus.edu',   profile: 'good',     weak: ['prepositions', 'tenses'],        lastActiveDaysAgo: 2, streakBias: 0.75 },
  { username: 'hugo_moreau',     email: 'hugo.moreau@campus.edu',     profile: 'risk',     weak: ['tenses', 'irregular_verbs'],     lastActiveDaysAgo: 2, streakBias: 0.4, declining: true },
  { username: 'lina_alami',      email: 'lina.alami@campus.edu',      profile: 'good',     weak: ['idioms'],                        lastActiveDaysAgo: 1, streakBias: 0.8 },
  { username: 'nathan_petit',    email: 'nathan.petit@campus.edu',    profile: 'rusher',   weak: ['false_friends', 'prepositions'], lastActiveDaysAgo: 0, streakBias: 0.5 },
  { username: 'sara_idrissi',    email: 'sara.idrissi@campus.edu',    profile: 'inactive', weak: ['tenses', 'vocabulary'],          lastActiveDaysAgo: 11, streakBias: 0.2 },
  { username: 'theo_dubois',     email: 'theo.dubois@campus.edu',     profile: 'risk',     weak: ['advanced_grammar', 'business'],  lastActiveDaysAgo: 4, streakBias: 0.35, declining: true },
  { username: 'yasmine_tazi',    email: 'yasmine.tazi@campus.edu',    profile: 'top',      weak: [],                                lastActiveDaysAgo: 0, streakBias: 0.95 },
  { username: 'maxime_leroy',    email: 'maxime.leroy@campus.edu',    profile: 'inactive', weak: ['irregular_verbs', 'spelling'],   lastActiveDaysAgo: 9, streakBias: 0.25 },
  { username: 'camille_roux',    email: 'camille.roux@campus.edu',    profile: 'good',     weak: ['slang', 'idioms'],               lastActiveDaysAgo: 3, streakBias: 0.65 },
  { username: 'yanis_kaddouri',  email: 'yanis.kaddouri@campus.edu',  profile: 'spelling', weak: ['spelling', 'false_friends'],     lastActiveDaysAgo: 1, streakBias: 0.7 },
  { username: 'lea_fontaine',    email: 'lea.fontaine@campus.edu',    profile: 'risk',     weak: ['prepositions', 'tenses'],        lastActiveDaysAgo: 8, streakBias: 0.3, declining: true }
];

function deterministicRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pickWrongAnswer(ex) {
  let opts = ex.options_json || [];
  if (typeof opts === 'string') {
    try { opts = JSON.parse(opts); } catch (_) { opts = []; }
  }
  const wrongOpts = Array.isArray(opts) ? opts.filter(o => o !== ex.correct_answer) : [];
  if (wrongOpts.length > 0) return wrongOpts[0];
  return ex.correct_answer.length > 3 ? ex.correct_answer.slice(0, -2) + 'xx' : 'wrong';
}

function pickCloseAnswer(ex) {
  let close = ex.close_answers_json || [];
  if (typeof close === 'string') {
    try { close = JSON.parse(close); } catch (_) { close = []; }
  }
  if (Array.isArray(close) && close.length > 0) return close[0];
  return ex.correct_answer.length > 2 ? ex.correct_answer.slice(0, -1) : ex.correct_answer + 'e';
}

async function ensureMigrations() {
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'student'`);
  await pool.query(`ALTER TABLE exercises ADD COLUMN IF NOT EXISTS skill_tag VARCHAR(50) DEFAULT 'vocabulary'`);
  await pool.query(`ALTER TABLE exercises ADD COLUMN IF NOT EXISTS explanation TEXT`);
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

async function main() {
  await ensureMigrations();

  // 1. Upsert Demo Teacher
  const teacherHash = await bcrypt.hash('Teacher2026!', 10);
  const teacherRes = await pool.query(
    `INSERT INTO users (username, email, password_hash, role, total_score)
     VALUES ($1, $2, $3, 'teacher', 0)
     ON CONFLICT (username) DO UPDATE SET
       role = 'teacher',
       password_hash = EXCLUDED.password_hash
     RETURNING id, username, email, role`,
    ['prof.sarah', 'prof.sarah@englishlearning.edu', teacherHash]
  );
  const teacher = teacherRes.rows[0];

  // 2. Ensure Demo Class
  let classRes = await pool.query(
    'SELECT id, name FROM classes WHERE teacher_id = $1 AND name = $2',
    [teacher.id, 'English B1-B2 — Groupe A']
  );
  let classId;
  if (classRes.rows.length === 0) {
    const ins = await pool.query(
      'INSERT INTO classes (name, teacher_id) VALUES ($1, $2) RETURNING id',
      ['English B1-B2 — Groupe A', teacher.id]
    );
    classId = ins.rows[0].id;
  } else {
    classId = classRes.rows[0].id;
  }

  // Load tagged exercises
  const exRes = await pool.query('SELECT id, theme_id, question_type, options_json, correct_answer, close_answers_json, skill_tag FROM exercises ORDER BY id');
  const exercises = exRes.rows;
  if (exercises.length === 0) {
    throw new Error('No exercises found in DB. Run schema.sql + scripts/tag_exercises.js first.');
  }

  const studentHash = await bcrypt.hash('Student123!', 10);

  for (let sIdx = 0; sIdx < STUDENTS_SPEC.length; sIdx++) {
    const spec = STUDENTS_SPEC[sIdx];
    const rand = deterministicRand((sIdx + 1) * 7919);

    const uRes = await pool.query(
      `INSERT INTO users (username, email, password_hash, role, total_score)
       VALUES ($1, $2, $3, 'student', 0)
       ON CONFLICT (username) DO UPDATE SET role = 'student'
       RETURNING id`,
      [spec.username, spec.email, studentHash]
    );
    const studentId = uRes.rows[0].id;

    await pool.query(
      'INSERT INTO class_students (class_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [classId, studentId]
    );

    // Check if student already has seeded answer_log (idempotent)
    const existingLogs = await pool.query('SELECT COUNT(*)::int AS cnt FROM answer_log WHERE user_id = $1', [studentId]);
    if (existingLogs.rows[0].cnt > 0) {
      continue;
    }

    let totalScore = 0;
    const totalDays = 30;
    const endDayOffset = spec.lastActiveDaysAgo; // 0 = active today, 11 = inactive 11 days
    const themeBuckets = new Map();

    for (let dayAgo = totalDays; dayAgo >= endDayOffset; dayAgo--) {
      if (rand() > spec.streakBias) continue; // skip some days naturally

      const questionsThisDay = spec.profile === 'top' ? 6 : (spec.profile === 'inactive' ? 3 : 5);
      for (let q = 0; q < questionsThisDay; q++) {
        const ex = exercises[Math.floor(rand() * exercises.length)];
        const isWeakSkill = spec.weak.includes(ex.skill_tag);

        // Accuracy model
        let pCorrect = 0.78;
        if (spec.profile === 'top') pCorrect = 0.90;
        else if (spec.profile === 'good') pCorrect = 0.78;
        else if (spec.profile === 'spelling') pCorrect = 0.76;
        else if (spec.profile === 'rusher') pCorrect = 0.56;
        else if (spec.profile === 'risk') pCorrect = 0.52;
        else if (spec.profile === 'inactive') pCorrect = 0.55;

        if (isWeakSkill) pCorrect -= 0.35;
        if (spec.declining && dayAgo < 10) pCorrect -= 0.22; // Recent 15-22% accuracy drop

        const r = rand();
        let result = 'wrong';
        let userAnswer = pickWrongAnswer(ex);
        let pts = 0;

        if (r < Math.max(0.15, pCorrect)) {
          result = 'correct';
          userAnswer = ex.correct_answer;
          pts = 100;
        } else if ((spec.profile === 'spelling' || ex.question_type === 'fill_blank') && r < Math.min(0.95, pCorrect + 0.24)) {
          result = 'close';
          userAnswer = pickCloseAnswer(ex);
          pts = 50;
        }

        totalScore += pts;
        const baseMs = spec.profile === 'rusher' ? 1400 : (result === 'wrong' ? 3200 : 6500);
        const timeMs = Math.round(baseMs + rand() * (spec.profile === 'rusher' ? 1100 : 6500));

        const hoursAgo = dayAgo * 24 + Math.floor(rand() * 12);
        await pool.query(
          `INSERT INTO answer_log (user_id, exercise_id, theme_id, user_answer, result, time_spent_ms, answered_at)
           VALUES ($1, $2, $3, $4, $5, $6, NOW() - ($7 || ' hours')::interval)`,
          [studentId, ex.id, ex.theme_id, userAnswer, result, timeMs, String(hoursAgo)]
        );

        const bucketKey = `${ex.theme_id}:${dayAgo}`;
        themeBuckets.set(bucketKey, (themeBuckets.get(bucketKey) || 0) + pts);
      }
    }

    // Populate session scores table cleanly
    for (const [key, sc] of themeBuckets.entries()) {
      const [themeId, dayAgo] = key.split(':').map(Number);
      await pool.query(
        `INSERT INTO scores (user_id, theme_id, score, played_at)
         VALUES ($1, $2, $3, NOW() - ($4 || ' days')::interval)`,
        [studentId, themeId, sc, String(dayAgo)]
      );
    }

    await pool.query('UPDATE users SET total_score = $1 WHERE id = $2', [totalScore, studentId]);
  }

  // Add a couple of sample teacher notes if none exist
  const notesCount = await pool.query('SELECT COUNT(*)::int AS cnt FROM teacher_notes WHERE teacher_id = $1', [teacher.id]);
  if (notesCount.rows[0].cnt === 0) {
    const hugo = await pool.query('SELECT id FROM users WHERE username = $1', ['hugo_moreau']);
    const nathan = await pool.query('SELECT id FROM users WHERE username = $1', ['nathan_petit']);
    if (hugo.rows[0]) {
      await pool.query(
        'INSERT INTO teacher_notes (teacher_id, student_id, note) VALUES ($1, $2, $3)',
        [teacher.id, hugo.rows[0].id, 'Baisse de précision récente sur les temps verbaux. Prévoir une révision ciblée sur le Present Perfect.']
      );
    }
    if (nathan.rows[0]) {
      await pool.query(
        'INSERT INTO teacher_notes (teacher_id, student_id, note) VALUES ($1, $2, $3)',
        [teacher.id, nathan.rows[0].id, 'Répond très vite (< 2s) : encourager à relire les phrases avant validation, notamment sur les faux-amis.']
      );
    }
  }

  console.log(`Seed complete: teacher=${teacher.username}, classId=${classId}, students=${STUDENTS_SPEC.length}`);
  await pool.end();
}

main().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
