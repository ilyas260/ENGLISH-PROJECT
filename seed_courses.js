/**
 * SEED THE GENERATED COURSE PACK INTO POSTGRESQL
 * -----------------------------------------------
 * Reads data/courses.json (built by generate_courses.js) and upserts the
 * 25 courses + 300 exercises. Safe to run repeatedly: existing exercises
 * for these theme IDs are replaced, other courses are left untouched.
 *
 * Usage: node generate_courses.js && node seed_courses.js
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const pack = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'courses.json'), 'utf8'));

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'english_game',
  connectionTimeoutMillis: 5000
});

async function seed() {
  await pool.query(`
    ALTER TABLE themes ADD COLUMN IF NOT EXISTS level VARCHAR(10) DEFAULT 'A1';
    ALTER TABLE exercises ADD COLUMN IF NOT EXISTS accepted_answers_json JSONB DEFAULT '[]'::jsonb;
  `);

  for (const theme of pack.themes) {
    await pool.query(
      `INSERT INTO themes (id, title, description, color_theme, icon, level, lesson_title, lesson_content)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         color_theme = EXCLUDED.color_theme,
         icon = EXCLUDED.icon,
         level = EXCLUDED.level,
         lesson_title = EXCLUDED.lesson_title,
         lesson_content = EXCLUDED.lesson_content`,
      [theme.id, theme.title, theme.description, theme.color_theme, theme.icon,
        theme.level, theme.lesson_title, theme.lesson_content]
    );
  }

  const ids = pack.themes.map(t => t.id);
  await pool.query('DELETE FROM exercises WHERE theme_id = ANY($1::int[])', [ids]);

  let inserted = 0;
  for (const theme of pack.themes) {
    for (const ex of pack.exercises[theme.id]) {
      await pool.query(
        `INSERT INTO exercises
           (id, theme_id, question_type, question_text, options_json, correct_answer,
            accepted_answers_json, close_answers_json)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7::jsonb, $8::jsonb)`,
        [ex.id, ex.theme_id, ex.question_type, ex.question_text,
          JSON.stringify(ex.options_json), ex.correct_answer,
          JSON.stringify(ex.accepted_answers_json), JSON.stringify(ex.close_answers_json)]
      );
      inserted++;
    }
  }

  await pool.query("SELECT setval('themes_id_seq', (SELECT MAX(id) FROM themes))");
  await pool.query("SELECT setval('exercises_id_seq', (SELECT MAX(id) FROM exercises))");

  const overview = await pool.query(`
    SELECT t.level, COUNT(DISTINCT t.id)::int AS courses, COUNT(e.id)::int AS exercises
    FROM themes t LEFT JOIN exercises e ON e.theme_id = t.id
    WHERE t.id >= 100
    GROUP BY t.level ORDER BY t.level
  `);
  console.log(`✅ Seeded ${pack.themes.length} courses and ${inserted} exercises.`);
  overview.rows.forEach(r => console.log(`   ${r.level}: ${r.courses} courses, ${r.exercises} exercises`));
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err.message);
  process.exitCode = 1;
}).finally(() => pool.end());
