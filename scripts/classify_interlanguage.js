/**
 * scripts/classify_interlanguage.js
 * Backfills `interlanguage_type` and `interlanguage_detail` for all existing answer_log rows.
 * Run: node scripts/classify_interlanguage.js
 */
require('dotenv').config();
const { Pool } = require('pg');
const { classifyInterlanguageError } = require('../lib/interlanguage');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'english_game',
});

async function main() {
  await pool.query('ALTER TABLE answer_log ADD COLUMN IF NOT EXISTS interlanguage_type VARCHAR(50)');
  await pool.query('ALTER TABLE answer_log ADD COLUMN IF NOT EXISTS interlanguage_detail TEXT');

  const { rows } = await pool.query(`
    SELECT al.id, al.user_id, al.exercise_id, al.user_answer, al.result, COALESCE(e.skill_tag, '') AS skill_tag
    FROM answer_log al
    LEFT JOIN exercises e ON e.id = al.exercise_id
    WHERE al.result <> 'correct'
    ORDER BY al.user_id, al.exercise_id, al.answered_at ASC
  `);

  const missSeen = new Map();
  let updated = 0;

  for (const r of rows) {
    const key = `${r.user_id}:${r.exercise_id}`;
    const priorMissCount = r.result === 'wrong' ? (missSeen.get(key) || 0) : 0;
    if (r.result === 'wrong') missSeen.set(key, priorMissCount + 1);

    const il = classifyInterlanguageError({
      userAnswer: r.user_answer,
      skillTag: r.skill_tag,
      result: r.result,
      priorMissCount
    });

    await pool.query(
      'UPDATE answer_log SET interlanguage_type = $1, interlanguage_detail = $2 WHERE id = $3',
      [il.type, il.detail, r.id]
    );
    updated++;
  }

  const summary = await pool.query(`
    SELECT interlanguage_type, COUNT(*)::int AS total
    FROM answer_log
    WHERE interlanguage_type IS NOT NULL
    GROUP BY interlanguage_type
    ORDER BY total DESC
  `);
  console.log(`Classified ${updated} non-correct answers:`);
  console.table(summary.rows);
  await pool.end();
}

main().catch(err => {
  console.error('Classification failed:', err);
  process.exit(1);
});
