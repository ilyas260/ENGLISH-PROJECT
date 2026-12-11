/**
 * scripts/tag_exercises.js
 * Idempotently assigns `skill_tag` and `explanation` to all existing exercises.
 * Run: node scripts/tag_exercises.js
 */
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: parseInt(process.env.PGPORT || '5432', 10),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'english_game',
});

function inferSkillTag(ex) {
  const q = (ex.question_text || '').toLowerCase();
  const ans = (ex.correct_answer || '').toLowerCase();
  const tid = Number(ex.theme_id);

  // Content-based overrides (cross-theme accuracy)
  if (/false friend|sensible|actually|eventually|library|bookshop|deception|attend/.test(q)) {
    return 'false_friends';
  }
  if (/preposition|for or since|\bsince\b|\bfor\b|\bon monday|\bat 8:00|depends|listen to|married to/.test(q)) {
    return 'prepositions';
  }
  if (ex.question_type === 'fill_blank' && ans.length >= 6 && [6, 7, 9, 10, 12].includes(tid)) {
    return 'spelling';
  }

  // Theme-based primary mapping
  switch (tid) {
    case 1: return 'tenses';
    case 2: return /conditional|modal|passive|tag|comparative|superlative/.test(q) ? 'advanced_grammar' : 'prepositions';
    case 3: return 'irregular_verbs';
    case 4: return 'idioms';
    case 5: return 'slang';
    case 6: return /idiom|cake|bullet|feet|moon|beans|leg|weather|nail|oil|towel|eye/.test(q) ? 'idioms' : 'false_friends';
    case 7: return /in|on|at|to|from|for/.test(ans) ? 'prepositions' : 'vocabulary';
    case 8: return 'idioms';
    case 9: return /on|at|in|an?\b/.test(ans) ? 'prepositions' : 'tenses';
    case 10: return 'business';
    case 11: return 'advanced_grammar';
    case 12: return /idiom|metaphor|proverb/.test(q) ? 'idioms' : 'vocabulary';
    default: return ex.question_type === 'fill_blank' ? 'spelling' : 'vocabulary';
  }
}

function buildExplanation(ex, tag) {
  const ans = ex.correct_answer;
  const tagLabels = {
    tenses: `La forme attendue est "${ans}". Vérifiez les marqueurs temporels (now, yesterday, since, for) pour choisir le bon temps.`,
    irregular_verbs: `Verbe irrégulier : la forme correcte est "${ans}". Mémorisez les 3 formes (V1 / V2 / V3).`,
    false_friends: `Attention aux faux-amis français-anglais : ici, la réponse exacte est "${ans}".`,
    idioms: `Expression idiomatique anglaise : "${ans}" ne se traduit pas littéralement mot à mot.`,
    slang: `Argot / anglais familier moderne : "${ans}" correspond à l'usage courant natif.`,
    prepositions: `Préposition ou article fixe en anglais : utilisez "${ans}" dans ce contexte.`,
    vocabulary: `Vocabulaire clé : la réponse appropriée dans ce contexte est "${ans}".`,
    spelling: `Vérifiez attentivement l'orthographe exacte du mot attendu : "${ans}".`,
    business: `Anglais professionnel : la formulation formelle standard est "${ans}".`,
    advanced_grammar: `Structure grammaticale (modaux, conditionnels, inversion ou passif) : la forme correcte est "${ans}".`
  };
  return tagLabels[tag] || `Réponse attendue : "${ans}".`;
}

async function main() {
  await pool.query(`ALTER TABLE exercises ADD COLUMN IF NOT EXISTS skill_tag VARCHAR(50) DEFAULT 'vocabulary'`);
  await pool.query(`ALTER TABLE exercises ADD COLUMN IF NOT EXISTS explanation TEXT`);

  const { rows } = await pool.query('SELECT id, theme_id, question_type, question_text, correct_answer, skill_tag, explanation FROM exercises ORDER BY id');
  let updated = 0;

  for (const ex of rows) {
    const tag = inferSkillTag(ex);
    const explanation = ex.explanation && ex.explanation.trim().length > 0 ? ex.explanation : buildExplanation(ex, tag);
    await pool.query(
      'UPDATE exercises SET skill_tag = $1, explanation = $2 WHERE id = $3',
      [tag, explanation, ex.id]
    );
    updated++;
  }

  const summary = await pool.query('SELECT skill_tag, COUNT(*)::int AS total FROM exercises GROUP BY skill_tag ORDER BY total DESC');
  console.log(`Tagged ${updated} exercises successfully:`);
  console.table(summary.rows);
  await pool.end();
}

main().catch(err => {
  console.error('Tagging failed:', err);
  process.exit(1);
});
