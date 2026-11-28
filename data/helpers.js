/**
 * Shared exercise builders for the generated course packs.
 * Every exercise keeps: one canonical answer, a list of equally VALID
 * answers (accepted → full credit) and a list of near-misses (close →
 * partial credit). `close` is never a valid answer.
 */

const TRUE_ACCEPTED = ['true', 't', 'yes', 'correct', 'right', 'vrai'];
const FALSE_ACCEPTED = ['false', 'f', 'no', 'incorrect', 'wrong', 'faux'];

function unique(list) {
  return [...new Set(list.filter(v => typeof v === 'string' && v.trim().length > 0))];
}

function mc(q, options, answer, accepted = [], close = []) {
  return {
    type: 'multiple_choice',
    q,
    options: unique(options),
    answer,
    accepted: unique([answer, ...accepted]),
    close: unique(close)
  };
}

function fill(q, answer, accepted = [], close = []) {
  return {
    type: 'fill_blank',
    q,
    options: [],
    answer,
    accepted: unique([answer, ...accepted]),
    close: unique(close)
  };
}

function tf(q, isTrue) {
  return {
    type: 'true_false',
    q,
    options: ['True', 'False'],
    answer: isTrue ? 'True' : 'False',
    accepted: [...(isTrue ? TRUE_ACCEPTED : FALSE_ACCEPTED)],
    close: []
  };
}

/**
 * Generate three drills per irregular verb from a [base, past, participle] row.
 * Distractors are taken from other verbs in the table so they are always
 * plausible but never the correct answer.
 */
function verbDrill(rows, limit) {
  const items = [];
  const pasts = rows.map(r => r[1]);
  const parts = rows.map(r => r[2]);

  const pick = (pool, answer, wanted) => {
    const out = [];
    for (const candidate of pool) {
      if (candidate.toLowerCase() === answer.toLowerCase()) continue;
      if (out.some(v => v.toLowerCase() === candidate.toLowerCase())) continue;
      out.push(candidate);
      if (out.length === wanted) break;
    }
    return out;
  };

  for (const [base, past, part] of rows) {
    items.push(mc(
      `What is the Past Simple of the verb "TO ${base.toUpperCase()}"?`,
      [past, ...pick(pasts, past, 3)],
      past,
      [past.toLowerCase()],
      [part.toLowerCase()]
    ));
    items.push(fill(
      `Complete with the Past Participle: "Have you ever _______?" (${base})`,
      part,
      [part.toLowerCase()],
      [past.toLowerCase()]
    ));
    items.push(tf(`The Past Simple of "${base}" is "${past}".`, true));
  }

  return typeof limit === 'number' ? items.slice(0, limit) : items;
}

module.exports = { mc, fill, tf, verbDrill, unique, TRUE_ACCEPTED, FALSE_ACCEPTED };
