/**
 * COURSE PACK GENERATOR
 * ---------------------
 * Builds data/courses.json from the curated blueprints in data/.
 * The generator refuses to write anything if a single exercise fails
 * validation, so the shipped content cannot silently contain broken
 * multiple-choice options, missing answers or duplicated IDs.
 *
 * Usage: node generate_courses.js
 */
const fs = require('fs');
const path = require('path');

const blueprints = [
  ...require('./data/blueprints-a'),
  ...require('./data/blueprints-b'),
  ...require('./data/blueprints-c')
];

const VALID_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const VALID_TYPES = ['multiple_choice', 'fill_blank', 'true_false'];
const errors = [];
const warn = (msg) => errors.push(msg);
const norm = (v) => String(v || '').trim().toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();

// Different spellings of the same answer ("don't" / "dont", "8:30" / "8.30")
// are stored once so the quiz never marks two identical texts separately.
function dedupeByNorm(list) {
  const seen = new Set();
  const out = [];
  for (const value of list || []) {
    const key = norm(value);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

function validateCourse(course, seenIds, seenExerciseIds) {
  const tag = `Course ${course.id}`;
  if (!Number.isInteger(course.id) || course.id < 100) warn(`${tag}: invalid id`);
  if (seenIds.has(course.id)) warn(`${tag}: duplicate theme id`);
  seenIds.add(course.id);
  if (!VALID_LEVELS.includes(course.level)) warn(`${tag}: invalid level "${course.level}"`);
  if (!course.title || !course.description) warn(`${tag}: missing title/description`);
  if (!Array.isArray(course.items) || course.items.length < 8 || course.items.length > 20) {
    warn(`${tag}: expected 8-20 exercises, got ${course.items?.length}`);
  }
  if (!Array.isArray(course.lesson) || course.lesson.length === 0) warn(`${tag}: missing lesson content`);

  (course.items || []).forEach((item, idx) => {
    const label = `${tag} exercise #${idx + 1}`;
    if (!item.q || item.q.trim().length < 8) warn(`${label}: question text too short`);
    if (!VALID_TYPES.includes(item.type)) warn(`${label}: invalid type "${item.type}"`);
    if (!item.answer || !String(item.answer).trim()) warn(`${label}: missing canonical answer`);

    const accepted = dedupeByNorm([item.answer, ...(item.accepted || [])]);
    const acceptedNorm = accepted.map(norm);
    if (!acceptedNorm.includes(norm(item.answer))) warn(`${label}: canonical answer missing from accepted list`);

    const close = dedupeByNorm(item.close || []);
    if (close.some(v => acceptedNorm.includes(norm(v)))) warn(`${label}: a "close" answer is also accepted as correct`);

    if (item.type === 'multiple_choice') {
      const options = dedupeByNorm(item.options || []);
      if (options.length < 3) warn(`${label}: multiple choice needs at least 3 distinct options`);
      if (!options.some(v => norm(v) === norm(item.answer))) warn(`${label}: correct answer missing from options`);
    } else if (item.type === 'true_false') {
      if (!/^(true|false)$/i.test(String(item.answer))) warn(`${label}: true/false answer must be True or False`);
      const opts = (item.options || []).map(norm);
      if (opts.join('|') !== 'true|false') warn(`${label}: true/false options must be True and False`);
    } else if (item.type === 'fill_blank') {
      if ((item.options || []).length !== 0) warn(`${label}: fill-in-the-blank must have no options`);
    }

    const exId = course.id * 100 + idx + 1;
    if (seenExerciseIds.has(exId)) warn(`${label}: duplicate generated exercise id ${exId}`);
    seenExerciseIds.add(exId);
  });
}

function buildLessonHTML(course) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return course.lesson.map(([heading, points]) => {
    const bullets = String(points).split('|').map(p => `<p>• ${esc(p.trim())}</p>`).join('\n');
    return `<h3>${esc(heading)}</h3>\n${bullets}`;
  }).join('\n<hr class="my-3 border-black">\n');
}

const seenIds = new Set();
const seenExerciseIds = new Set();
blueprints.forEach(c => validateCourse(c, seenIds, seenExerciseIds));

if (errors.length) {
  console.error('❌ Course validation failed:');
  errors.forEach(e => console.error('  - ' + e));
  process.exit(1);
}

const themes = [];
const exercises = {};
let total = 0;

for (const course of blueprints) {
  themes.push({
    id: course.id,
    title: course.title,
    description: course.description,
    color_theme: course.color,
    icon: course.icon,
    level: course.level,
    lesson_title: `Lesson ${course.level}: ${course.title}`.slice(0, 150),
    lesson_content: buildLessonHTML(course),
    exercise_count: course.items.length
  });

  exercises[course.id] = course.items.map((item, idx) => ({
    id: course.id * 100 + idx + 1,
    theme_id: course.id,
    question_type: item.type,
    question_text: item.q,
    options_json: item.options || [],
    correct_answer: item.answer,
    accepted_answers_json: dedupeByNorm([item.answer, ...(item.accepted || [])]),
    close_answers_json: dedupeByNorm(item.close || [])
  }));
  total += course.items.length;
}

const payload = {
  generatedBy: 'generate_courses.js',
  totalThemes: themes.length,
  totalExercises: total,
  themes,
  exercises
};

const outPath = path.join(__dirname, 'data', 'courses.json');
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');

console.log(`✅ Generated ${themes.length} courses and ${total} exercises → ${outPath}`);
for (const level of VALID_LEVELS) {
  const list = themes.filter(t => t.level === level);
  const q = list.reduce((sum, t) => sum + exercises[t.id].length, 0);
  console.log(`   ${level}: ${list.length} courses, ${q} exercises`);
}
