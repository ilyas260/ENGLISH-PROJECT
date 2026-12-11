/**
 * lib/teacherRoutes.js — Protected Teacher Dashboard API (/api/teacher/*)
 * All routes require a valid signed token and role 'teacher' or 'admin'.
 */
const express = require('express');
const { requireAuth, requireRole } = require('./auth');
const { INTERLANGUAGE_LABELS_BY_LANG } = require('./interlanguage');

const SKILL_LABELS_BY_LANG = {
  en: {
    tenses: 'Verb Tenses',
    irregular_verbs: 'Irregular Verbs',
    false_friends: 'False Friends',
    idioms: 'Idioms',
    slang: 'Slang & Informal English',
    prepositions: 'Prepositions & Articles',
    vocabulary: 'Vocabulary',
    spelling: 'Spelling',
    business: 'Business English',
    advanced_grammar: 'Advanced Grammar'
  },
  fr: {
    tenses: 'Temps verbaux',
    irregular_verbs: 'Verbes irréguliers',
    false_friends: 'Faux-amis',
    idioms: 'Expressions idiomatiques',
    slang: 'Anglais familier & Slang',
    prepositions: 'Prépositions & Articles',
    vocabulary: 'Vocabulaire',
    spelling: 'Orthographe',
    business: 'Anglais professionnel',
    advanced_grammar: 'Grammaire avancée'
  }
};
const SKILL_LABELS = SKILL_LABELS_BY_LANG.en;

function estimateCefrLevel(accuracy, totalAnswered, totalScore) {
  if (totalAnswered < 5 && totalScore < 200) return 'A1';
  if (accuracy >= 85 && totalScore >= 2200) return 'C1';
  if (accuracy >= 75 && totalScore >= 1400) return 'B2';
  if (accuracy >= 65 && totalScore >= 700) return 'B1';
  if (accuracy >= 50 || totalScore >= 300) return 'A2';
  return 'A1';
}

function computeStatus(lastActiveAt, accuracy, recentDrop) {
  const daysSince = lastActiveAt
    ? Math.floor((Date.now() - new Date(lastActiveAt).getTime()) / (1000 * 60 * 60 * 24))
    : 999;
  if (daysSince >= 7) return 'inactive';
  if (accuracy < 60 || recentDrop >= 15) return 'at_risk';
  return 'active';
}

function buildGeneralAnalysis({
  skills,
  totalAnswered,
  overallAccuracy,
  closeCount,
  wrongCount,
  avgTimeMs,
  activeDays,
  recentAccuracy,
  previousAccuracy
}) {
  const strengths = skills.filter(s => s.total >= 3 && s.accuracy >= 80).map(s => s.label);
  const weaknesses = skills.filter(s => s.total >= 5 && s.accuracy < 60).sort((a, b) => a.accuracy - b.accuracy);
  const closeRatio = (closeCount + wrongCount) > 0 ? Math.round((closeCount / (closeCount + wrongCount)) * 100) : 0;

  let errorNature = 'Équilibrée entre grammaire et vocabulaire';
  if (closeRatio >= 40) {
    errorNature = `Majoritairement orthographique (${closeRatio}% de réponses « proches » / fautes de frappe)`;
  } else if (weaknesses.some(w => ['tenses', 'irregular_verbs', 'prepositions', 'advanced_grammar'].includes(w.skill_tag))) {
    errorNature = 'Principalement grammaticale (conjugaison, modaux ou prépositions)';
  } else if (weaknesses.some(w => ['vocabulary', 'false_friends', 'idioms'].includes(w.skill_tag))) {
    errorNature = 'Principalement lexicale (vocabulaire et faux-amis)';
  }

  let paceNote = 'Rythme de réflexion normal et posé.';
  if (avgTimeMs > 0 && avgTimeMs < 2500) {
    paceNote = `Rythme très rapide (${(avgTimeMs / 1000).toFixed(1)}s/question) : risque de réponses précipitées ou devinettes.`;
  } else if (avgTimeMs > 12000) {
    paceNote = `Temps de réponse élevé (${(avgTimeMs / 1000).toFixed(1)}s/question) : hésitation marquée sur les règles.`;
  }

  let trendNote = 'Progression stable sur la période.';
  if (recentAccuracy !== null && previousAccuracy !== null) {
    const diff = recentAccuracy - previousAccuracy;
    if (diff >= 8) trendNote = `Tendance en hausse (+${diff}% de précision récemment).`;
    else if (diff <= -10) trendNote = `Tendance en baisse (${diff}% de précision sur les 7 derniers jours).`;
  }

  const regularityNote = activeDays >= 12
    ? `Très régulier (${activeDays} jours actifs sur les 30 derniers jours).`
    : (activeDays >= 5
      ? `Régularité modérée (${activeDays} jours actifs sur 30 jours).`
      : `Régularité faible (${activeDays} jour(s) actif(s) sur 30 jours).`);

  return {
    summary: totalAnswered === 0
      ? 'Aucune réponse enregistrée pour cet étudiant pour le moment.'
      : `Précision globale de ${overallAccuracy}% sur ${totalAnswered} questions. ${trendNote}`,
    strengths,
    weaknesses: weaknesses.map(w => ({ skill_tag: w.skill_tag, label: w.label, accuracy: w.accuracy, total: w.total })),
    errorNature,
    paceNote,
    regularityNote,
    trendNote
  };
}

function createTeacherRouter(pool) {
  const router = express.Router();
  router.use(requireAuth, requireRole('teacher', 'admin'));

  async function resolveTeacherClassIds(req, requestedClassId) {
    const isAdmin = req.user.role === 'admin';
    const query = isAdmin
      ? 'SELECT id, name FROM classes ORDER BY id ASC'
      : 'SELECT id, name FROM classes WHERE teacher_id = $1 ORDER BY id ASC';
    const params = isAdmin ? [] : [req.user.id];
    const { rows } = await pool.query(query, params);

    if (requestedClassId) {
      const id = parseInt(requestedClassId, 10);
      const found = rows.find(c => c.id === id);
      if (!found) return { error: 403, classes: rows };
      return { classIds: [id], classes: rows };
    }
    return { classIds: rows.map(c => c.id), classes: rows };
  }

  // 1. Classes CRUD
  router.get('/classes', async (req, res) => {
    try {
      const isAdmin = req.user.role === 'admin';
      const query = `
        SELECT c.id, c.name, c.teacher_id, c.created_at,
               COUNT(cs.user_id)::int AS student_count
        FROM classes c
        LEFT JOIN class_students cs ON cs.class_id = c.id
        ${isAdmin ? '' : 'WHERE c.teacher_id = $1'}
        GROUP BY c.id
        ORDER BY c.id ASC
      `;
      const { rows } = await pool.query(query, isAdmin ? [] : [req.user.id]);
      return res.json(rows);
    } catch (err) {
      return res.status(500).json({ error: 'Could not load classes: ' + err.message });
    }
  });

  router.post('/classes', async (req, res) => {
    const name = (req.body && typeof req.body.name === 'string') ? req.body.name.trim() : '';
    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Class name must be at least 2 characters.' });
    }
    try {
      const { rows } = await pool.query(
        'INSERT INTO classes (name, teacher_id) VALUES ($1, $2) RETURNING id, name, teacher_id, created_at',
        [name, req.user.id]
      );
      return res.status(201).json(rows[0]);
    } catch (err) {
      return res.status(500).json({ error: 'Could not create class: ' + err.message });
    }
  });

  router.post('/classes/:id/students', async (req, res) => {
    const classId = parseInt(req.params.id, 10);
    const identifier = (req.body && typeof req.body.identifier === 'string') ? req.body.identifier.trim() : '';
    if (isNaN(classId) || !identifier) {
      return res.status(400).json({ error: 'Valid class ID and student email/username are required.' });
    }
    try {
      const cls = await pool.query('SELECT id, teacher_id FROM classes WHERE id = $1', [classId]);
      if (cls.rows.length === 0) return res.status(404).json({ error: 'Class not found.' });
      if (req.user.role !== 'admin' && cls.rows[0].teacher_id !== req.user.id) {
        return res.status(403).json({ error: 'You do not own this class.' });
      }

      const stu = await pool.query(
        'SELECT id, username, email, role FROM users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)',
        [identifier]
      );
      if (stu.rows.length === 0) {
        return res.status(404).json({ error: 'Student account not found.' });
      }
      const student = stu.rows[0];
      await pool.query(
        'INSERT INTO class_students (class_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [classId, student.id]
      );
      return res.status(201).json({ message: 'Student added to class.', student });
    } catch (err) {
      return res.status(500).json({ error: 'Could not add student: ' + err.message });
    }
  });

  // 2. Class Overview KPIs, Activity, CEFR Distribution, Heatmap, Weaknesses, Alerts
  router.get('/overview', async (req, res) => {
    const period = [7, 30, 90].includes(Number(req.query.period)) ? Number(req.query.period) : 30;
    const lang = req.query.lang === 'fr' ? 'fr' : 'en';
    const skillLabels = SKILL_LABELS_BY_LANG[lang];
    const ilLabels = INTERLANGUAGE_LABELS_BY_LANG[lang];
    try {
      const scope = await resolveTeacherClassIds(req, req.query.classId);
      if (scope.error) return res.status(scope.error).json({ error: 'Class access denied.' });
      const classIds = scope.classIds;

      if (classIds.length === 0) {
        return res.json({
          kpis: { totalStudents: 0, activeStudents7d: 0, avgAccuracy: 0, avgStreak: 0, totalAnswered: 0, atRiskCount: 0 },
          activitySeries: [],
          cefrDistribution: { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 },
          heatmap: { skills: [], students: [] },
          topWeakSkills: [],
          topMistakes: [],
          alerts: [],
          leaderboard: []
        });
      }

      // Students in scope
      const studentsRes = await pool.query(
        `SELECT DISTINCT u.id, u.username, u.email, u.total_score,
                COUNT(al.id)::int AS total_answered,
                COUNT(*) FILTER (WHERE al.result = 'correct')::int AS correct_count,
                COUNT(*) FILTER (WHERE al.result = 'close')::int AS close_count,
                MAX(al.answered_at) AS last_active_at,
                COUNT(DISTINCT DATE(al.answered_at)) FILTER (WHERE al.answered_at >= NOW() - INTERVAL '14 days')::int AS active_days_14
         FROM class_students cs
         JOIN users u ON u.id = cs.user_id
         LEFT JOIN answer_log al ON al.user_id = u.id AND al.answered_at >= NOW() - ($2 || ' days')::interval
         WHERE cs.class_id = ANY($1::int[])
         GROUP BY u.id
         ORDER BY u.total_score DESC`,
        [classIds, String(period)]
      );

      // Recent vs previous 7d accuracy for alerts
      const trendRes = await pool.query(
        `SELECT u.id AS user_id,
                COUNT(*) FILTER (WHERE al.answered_at >= NOW() - INTERVAL '7 days')::int AS recent_total,
                COUNT(*) FILTER (WHERE al.answered_at >= NOW() - INTERVAL '7 days' AND al.result = 'correct')::int AS recent_ok,
                COUNT(*) FILTER (WHERE al.answered_at < NOW() - INTERVAL '7 days' AND al.answered_at >= NOW() - INTERVAL '21 days')::int AS prev_total,
                COUNT(*) FILTER (WHERE al.answered_at < NOW() - INTERVAL '7 days' AND al.answered_at >= NOW() - INTERVAL '21 days' AND al.result = 'correct')::int AS prev_ok
         FROM class_students cs
         JOIN users u ON u.id = cs.user_id
         LEFT JOIN answer_log al ON al.user_id = u.id
         WHERE cs.class_id = ANY($1::int[])
         GROUP BY u.id`,
        [classIds]
      );
      const trendMap = new Map(trendRes.rows.map(r => [r.user_id, r]));

      const cefrDistribution = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
      const alerts = [];
      let activeStudents7d = 0;
      let atRiskCount = 0;
      let sumAccuracy = 0;
      let accuracyCount = 0;
      let sumStreak = 0;
      let totalAnswered = 0;

      const enrichedStudents = studentsRes.rows.map(s => {
        const acc = s.total_answered > 0
          ? Math.round(((s.correct_count + s.close_count * 0.5) / s.total_answered) * 100)
          : 0;
        if (s.total_answered > 0) {
          sumAccuracy += acc;
          accuracyCount++;
        }
        totalAnswered += s.total_answered;
        sumStreak += s.active_days_14;

        const tr = trendMap.get(s.id);
        let recentDrop = 0;
        if (tr && tr.recent_total >= 3 && tr.prev_total >= 3) {
          const recAcc = Math.round((tr.recent_ok / tr.recent_total) * 100);
          const prevAcc = Math.round((tr.prev_ok / tr.prev_total) * 100);
          recentDrop = prevAcc - recAcc;
        }

        const status = computeStatus(s.last_active_at, acc, recentDrop);
        if (status === 'active' || (s.last_active_at && (Date.now() - new Date(s.last_active_at).getTime()) < 7 * 86400000)) {
          activeStudents7d++;
        }
        if (status === 'at_risk') atRiskCount++;

        const level = estimateCefrLevel(acc, s.total_answered, s.total_score);
        cefrDistribution[level] = (cefrDistribution[level] || 0) + 1;

        if (status === 'inactive') {
          alerts.push({ studentId: s.id, username: s.username, type: 'inactive', message: 'Aucune activité depuis plus de 7 jours' });
        } else if (recentDrop >= 15) {
          alerts.push({ studentId: s.id, username: s.username, type: 'drop', message: `Précision en baisse de ${recentDrop}%` });
        } else if (acc < 55 && s.total_answered >= 5) {
          alerts.push({ studentId: s.id, username: s.username, type: 'risk', message: `Précision faible (${acc}%)` });
        }

        return { id: s.id, username: s.username, total_score: s.total_score, accuracy: acc, level, status };
      });

      // Activity series over period
      const activityRes = await pool.query(
        `SELECT TO_CHAR(DATE(al.answered_at), 'YYYY-MM-DD') AS day,
                COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE al.result = 'correct')::int AS correct
         FROM answer_log al
         JOIN class_students cs ON cs.user_id = al.user_id
         WHERE cs.class_id = ANY($1::int[])
           AND al.answered_at >= NOW() - ($2 || ' days')::interval
         GROUP BY DATE(al.answered_at)
         ORDER BY DATE(al.answered_at) ASC`,
        [classIds, String(period)]
      );

      // Top 5 weakest skills
      const weakSkillsRes = await pool.query(
        `SELECT COALESCE(e.skill_tag, 'vocabulary') AS skill_tag,
                COUNT(*)::int AS total,
                ROUND(AVG(CASE WHEN al.result = 'correct' THEN 100 WHEN al.result = 'close' THEN 50 ELSE 0 END))::int AS accuracy
         FROM answer_log al
         JOIN exercises e ON e.id = al.exercise_id
         JOIN class_students cs ON cs.user_id = al.user_id
         WHERE cs.class_id = ANY($1::int[])
           AND al.answered_at >= NOW() - ($2 || ' days')::interval
         GROUP BY COALESCE(e.skill_tag, 'vocabulary')
         HAVING COUNT(*) >= 3
         ORDER BY accuracy ASC, total DESC
         LIMIT 5`,
        [classIds, String(period)]
      );

      // Top 5 most frequent mistakes
      const mistakesRes = await pool.query(
        `SELECT e.id AS exercise_id, e.question_text, e.correct_answer, COALESCE(e.skill_tag, 'vocabulary') AS skill_tag,
                COUNT(*)::int AS error_count
         FROM answer_log al
         JOIN exercises e ON e.id = al.exercise_id
         JOIN class_students cs ON cs.user_id = al.user_id
         WHERE cs.class_id = ANY($1::int[])
           AND al.result = 'wrong'
           AND al.answered_at >= NOW() - ($2 || ' days')::interval
         GROUP BY e.id
         ORDER BY error_count DESC
         LIMIT 5`,
        [classIds, String(period)]
      );

      // Heatmap: skills x students (top 10 students)
      const heatmapRes = await pool.query(
        `SELECT u.id AS user_id, u.username,
                COALESCE(e.skill_tag, 'vocabulary') AS skill_tag,
                ROUND(AVG(CASE WHEN al.result = 'correct' THEN 100 WHEN al.result = 'close' THEN 50 ELSE 0 END))::int AS accuracy
         FROM answer_log al
         JOIN exercises e ON e.id = al.exercise_id
         JOIN users u ON u.id = al.user_id
         JOIN class_students cs ON cs.user_id = u.id
         WHERE cs.class_id = ANY($1::int[])
           AND al.answered_at >= NOW() - ($2 || ' days')::interval
         GROUP BY u.id, u.username, COALESCE(e.skill_tag, 'vocabulary')`,
        [classIds, String(period)]
      );

      const skillKeys = Object.keys(SKILL_LABELS);
      const heatMapByStudent = new Map();
      heatmapRes.rows.forEach(r => {
        if (!heatMapByStudent.has(r.user_id)) {
          heatMapByStudent.set(r.user_id, { id: r.user_id, username: r.username, scores: {} });
        }
        heatMapByStudent.get(r.user_id).scores[r.skill_tag] = r.accuracy;
      });

      // Interlanguage stats across class
      const ilRes = await pool.query(
        `SELECT al.interlanguage_type AS type, COUNT(*)::int AS count
         FROM answer_log al
         JOIN class_students cs ON cs.user_id = al.user_id
         WHERE cs.class_id = ANY($1::int[])
           AND al.interlanguage_type IS NOT NULL
           AND al.answered_at >= NOW() - ($2 || ' days')::interval
         GROUP BY al.interlanguage_type
         ORDER BY count DESC`,
        [classIds, String(period)]
      );
      const ilTotal = ilRes.rows.reduce((acc, r) => acc + r.count, 0);
      const interlanguageStats = ilRes.rows.map(r => ({
        type: r.type,
        label: ilLabels[r.type] || r.type,
        count: r.count,
        pct: ilTotal > 0 ? Math.round((r.count / ilTotal) * 100) : 0
      }));

      return res.json({
        kpis: {
          totalStudents: studentsRes.rows.length,
          activeStudents7d,
          avgAccuracy: accuracyCount > 0 ? Math.round(sumAccuracy / accuracyCount) : 0,
          avgStreak: studentsRes.rows.length > 0 ? Number((sumStreak / studentsRes.rows.length).toFixed(1)) : 0,
          totalAnswered,
          atRiskCount
        },
        activitySeries: activityRes.rows,
        cefrDistribution,
        heatmap: {
          skills: skillKeys.map(k => ({ key: k, label: skillLabels[k] })),
          students: Array.from(heatMapByStudent.values()).slice(0, 10)
        },
        topWeakSkills: weakSkillsRes.rows.map(w => ({ ...w, label: skillLabels[w.skill_tag] || w.skill_tag })),
        topMistakes: mistakesRes.rows,
        interlanguageStats,
        alerts: alerts.slice(0, 8),
        leaderboard: enrichedStudents.slice(0, 8)
      });
    } catch (err) {
      console.error('Teacher overview error:', err);
      return res.status(500).json({ error: 'Could not compute class overview: ' + err.message });
    }
  });

  // 3. Students List (filterable, sortable)
  router.get('/students', async (req, res) => {
    const search = (req.query.search || '').trim().toLowerCase();
    const levelFilter = (req.query.level || '').trim().toUpperCase();
    const sortBy = req.query.sort || 'score_desc';

    try {
      const scope = await resolveTeacherClassIds(req, req.query.classId);
      if (scope.error) return res.status(scope.error).json({ error: 'Class access denied.' });
      if (scope.classIds.length === 0) return res.json([]);

      const { rows } = await pool.query(
        `SELECT DISTINCT u.id, u.username, u.email, u.total_score,
                COUNT(al.id)::int AS total_answered,
                COUNT(*) FILTER (WHERE al.result = 'correct')::int AS correct_count,
                COUNT(*) FILTER (WHERE al.result = 'close')::int AS close_count,
                MAX(al.answered_at) AS last_active_at
         FROM class_students cs
         JOIN users u ON u.id = cs.user_id
         LEFT JOIN answer_log al ON al.user_id = u.id
         WHERE cs.class_id = ANY($1::int[])
         GROUP BY u.id`,
        [scope.classIds]
      );

      // 7-day daily sparklines per student
      const sparkRes = await pool.query(
        `SELECT al.user_id, DATE(al.answered_at) AS day,
                ROUND(AVG(CASE WHEN al.result = 'correct' THEN 100 WHEN al.result = 'close' THEN 50 ELSE 0 END))::int AS acc
         FROM answer_log al
         JOIN class_students cs ON cs.user_id = al.user_id
         WHERE cs.class_id = ANY($1::int[]) AND al.answered_at >= NOW() - INTERVAL '7 days'
         GROUP BY al.user_id, DATE(al.answered_at)
         ORDER BY DATE(al.answered_at) ASC`,
        [scope.classIds]
      );
      const sparkMap = new Map();
      sparkRes.rows.forEach(r => {
        if (!sparkMap.has(r.user_id)) sparkMap.set(r.user_id, []);
        sparkMap.get(r.user_id).push(r.acc);
      });

      let list = rows.map(r => {
        const accuracy = r.total_answered > 0
          ? Math.round(((r.correct_count + r.close_count * 0.5) / r.total_answered) * 100)
          : 0;
        const level = estimateCefrLevel(accuracy, r.total_answered, r.total_score);
        const status = computeStatus(r.last_active_at, accuracy, 0);
        const progressPct = Math.min(100, Math.round((r.total_answered / 120) * 100));
        return {
          id: r.id,
          username: r.username,
          email: r.email,
          total_score: r.total_score,
          total_answered: r.total_answered,
          accuracy,
          level,
          status,
          progressPct,
          last_active_at: r.last_active_at,
          sparkline: sparkMap.get(r.id) || []
        };
      });

      if (search) {
        list = list.filter(s => s.username.toLowerCase().includes(search) || s.email.toLowerCase().includes(search));
      }
      if (levelFilter && levelFilter !== 'ALL') {
        list = list.filter(s => s.level === levelFilter);
      }

      list.sort((a, b) => {
        if (sortBy === 'accuracy_desc') return b.accuracy - a.accuracy;
        if (sortBy === 'accuracy_asc') return a.accuracy - b.accuracy;
        if (sortBy === 'name_asc') return a.username.localeCompare(b.username);
        if (sortBy === 'recent') return new Date(b.last_active_at || 0) - new Date(a.last_active_at || 0);
        return b.total_score - a.total_score;
      });

      return res.json(list);
    } catch (err) {
      return res.status(500).json({ error: 'Could not load students: ' + err.message });
    }
  });

  // 4. Student Detail + Automatic General Analysis
  router.get('/students/:id', async (req, res) => {
    const studentId = parseInt(req.params.id, 10);
    if (isNaN(studentId)) return res.status(400).json({ error: 'Invalid student ID.' });

    try {
      // Ensure teacher owns a class containing this student (unless admin)
      if (req.user.role !== 'admin') {
        const access = await pool.query(
          `SELECT 1 FROM class_students cs
           JOIN classes c ON c.id = cs.class_id
           WHERE cs.user_id = $1 AND c.teacher_id = $2
           LIMIT 1`,
          [studentId, req.user.id]
        );
        if (access.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied: student is not in your classes.' });
        }
      }

      const userRes = await pool.query(
        'SELECT id, username, email, total_score, created_at FROM users WHERE id = $1',
        [studentId]
      );
      if (userRes.rows.length === 0) return res.status(404).json({ error: 'Student not found.' });
      const student = userRes.rows[0];

      const summaryRes = await pool.query(
        `SELECT COUNT(*)::int AS total_answered,
                COUNT(*) FILTER (WHERE result = 'correct')::int AS correct_count,
                COUNT(*) FILTER (WHERE result = 'close')::int AS close_count,
                COUNT(*) FILTER (WHERE result = 'wrong')::int AS wrong_count,
                COALESCE(ROUND(AVG(time_spent_ms)), 0)::int AS avg_time_ms,
                COALESCE(SUM(time_spent_ms), 0)::bigint AS total_time_ms,
                COUNT(DISTINCT DATE(answered_at)) FILTER (WHERE answered_at >= NOW() - INTERVAL '30 days')::int AS active_days,
                MAX(answered_at) AS last_active_at
         FROM answer_log WHERE user_id = $1`,
        [studentId]
      );
      const sum = summaryRes.rows[0];
      const overallAccuracy = sum.total_answered > 0
        ? Math.round(((sum.correct_count + sum.close_count * 0.5) / sum.total_answered) * 100)
        : 0;

      // Skills breakdown (radar)
      const skillsRes = await pool.query(
        `SELECT COALESCE(e.skill_tag, 'vocabulary') AS skill_tag,
                COUNT(*)::int AS total,
                ROUND(AVG(CASE WHEN al.result = 'correct' THEN 100 WHEN al.result = 'close' THEN 50 ELSE 0 END))::int AS accuracy
         FROM answer_log al
         JOIN exercises e ON e.id = al.exercise_id
         WHERE al.user_id = $1
         GROUP BY COALESCE(e.skill_tag, 'vocabulary')
         ORDER BY accuracy ASC`,
        [studentId]
      );
      const skills = skillsRes.rows.map(s => ({
        ...s,
        label: SKILL_LABELS[s.skill_tag] || s.skill_tag
      }));

      // Weekly progression curve
      const weeklyRes = await pool.query(
        `SELECT TO_CHAR(DATE_TRUNC('week', answered_at), 'YYYY-MM-DD') AS week,
                COUNT(*)::int AS total,
                ROUND(AVG(CASE WHEN result = 'correct' THEN 100 WHEN result = 'close' THEN 50 ELSE 0 END))::int AS accuracy
         FROM answer_log
         WHERE user_id = $1
         GROUP BY DATE_TRUNC('week', answered_at)
         ORDER BY DATE_TRUNC('week', answered_at) ASC`,
        [studentId]
      );

      // Theme progress
      const themeRes = await pool.query(
        `SELECT t.id, t.title, t.level,
                COUNT(al.id)::int AS attempts,
                ROUND(AVG(CASE WHEN al.result = 'correct' THEN 100 WHEN al.result = 'close' THEN 50 ELSE 0 END))::int AS accuracy
         FROM answer_log al
         JOIN themes t ON t.id = al.theme_id
         WHERE al.user_id = $1
         GROUP BY t.id
         ORDER BY accuracy ASC`,
        [studentId]
      );

      // Most missed questions
      const missedRes = await pool.query(
        `SELECT e.id, e.question_text, e.correct_answer, e.explanation, COALESCE(e.skill_tag, 'vocabulary') AS skill_tag,
                MAX(al.user_answer) AS last_user_answer,
                COUNT(*)::int AS miss_count
         FROM answer_log al
         JOIN exercises e ON e.id = al.exercise_id
         WHERE al.user_id = $1 AND al.result = 'wrong'
         GROUP BY e.id
         ORDER BY miss_count DESC, MAX(al.answered_at) DESC
         LIMIT 8`,
        [studentId]
      );

      // Teacher notes
      const notesRes = await pool.query(
        `SELECT tn.id, tn.note, tn.created_at, u.username AS teacher_name
         FROM teacher_notes tn
         JOIN users u ON u.id = tn.teacher_id
         WHERE tn.student_id = $1
         ORDER BY tn.created_at DESC`,
        [studentId]
      );

      const recentWeek = weeklyRes.rows.length > 0 ? weeklyRes.rows[weeklyRes.rows.length - 1].accuracy : null;
      const prevWeek = weeklyRes.rows.length > 1 ? weeklyRes.rows[weeklyRes.rows.length - 2].accuracy : null;

      const analysis = buildGeneralAnalysis({
        skills,
        totalAnswered: sum.total_answered,
        overallAccuracy,
        closeCount: sum.close_count,
        wrongCount: sum.wrong_count,
        avgTimeMs: sum.avg_time_ms,
        activeDays: sum.active_days,
        recentAccuracy: recentWeek,
        previousAccuracy: prevWeek
      });

      const estimatedLevel = estimateCefrLevel(overallAccuracy, sum.total_answered, student.total_score);
      const recommendedThemes = themeRes.rows.filter(t => t.accuracy < 70).slice(0, 3);

      const ilStudentRes = await pool.query(
        `SELECT interlanguage_type AS type, COUNT(*)::int AS count
         FROM answer_log
         WHERE user_id = $1 AND interlanguage_type IS NOT NULL
         GROUP BY interlanguage_type
         ORDER BY count DESC`,
        [studentId]
      );
      const ilStudentTotal = ilStudentRes.rows.reduce((acc, r) => acc + r.count, 0);
      const interlanguageProfile = ilStudentRes.rows.map(r => ({
        type: r.type,
        label: INTERLANGUAGE_LABELS[r.type] || r.type,
        count: r.count,
        pct: ilStudentTotal > 0 ? Math.round((r.count / ilStudentTotal) * 100) : 0
      }));

      return res.json({
        student: {
          ...student,
          estimatedLevel,
          overallAccuracy,
          totalAnswered: sum.total_answered,
          activeDays: sum.active_days,
          totalTimeMinutes: Math.round(Number(sum.total_time_ms) / 60000),
          lastActiveAt: sum.last_active_at
        },
        skills,
        weeklyProgression: weeklyRes.rows,
        themeProgress: themeRes.rows,
        missedQuestions: missedRes.rows,
        interlanguageProfile,
        analysis,
        recommendations: {
          suggestedLevel: estimatedLevel,
          themesToReview: recommendedThemes,
          focusSkills: analysis.weaknesses.slice(0, 3)
        },
        notes: notesRes.rows
      });
    } catch (err) {
      console.error('Student detail error:', err);
      return res.status(500).json({ error: 'Could not load student details: ' + err.message });
    }
  });

  // 5. Add teacher note
  router.post('/students/:id/notes', async (req, res) => {
    const studentId = parseInt(req.params.id, 10);
    const note = (req.body && typeof req.body.note === 'string') ? req.body.note.trim() : '';
    if (isNaN(studentId) || !note) {
      return res.status(400).json({ error: 'Valid student ID and note text are required.' });
    }
    try {
      const { rows } = await pool.query(
        'INSERT INTO teacher_notes (teacher_id, student_id, note) VALUES ($1, $2, $3) RETURNING id, note, created_at',
        [req.user.id, studentId, note]
      );
      return res.status(201).json(rows[0]);
    } catch (err) {
      return res.status(500).json({ error: 'Could not save note: ' + err.message });
    }
  });

  // 6. Export CSV
  router.get('/export', async (req, res) => {
    try {
      const scope = await resolveTeacherClassIds(req, req.query.classId);
      if (scope.error) return res.status(scope.error).json({ error: 'Class access denied.' });
      if (scope.classIds.length === 0) {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="students_report.csv"');
        return res.send('username,email,total_score,total_answered,accuracy_pct,estimated_level,last_active_at\n');
      }

      const { rows } = await pool.query(
        `SELECT DISTINCT u.username, u.email, u.total_score,
                COUNT(al.id)::int AS total_answered,
                COUNT(*) FILTER (WHERE al.result = 'correct')::int AS correct_count,
                COUNT(*) FILTER (WHERE al.result = 'close')::int AS close_count,
                COUNT(*) FILTER (WHERE al.interlanguage_type = 'l1_transfer')::int AS l1_transfer_count,
                COUNT(*) FILTER (WHERE al.interlanguage_type = 'overgeneralization')::int AS overgeneralization_count,
                COUNT(*) FILTER (WHERE al.interlanguage_type = 'fossilization')::int AS fossilization_count,
                COUNT(*) FILTER (WHERE al.interlanguage_type = 'orthographic_slip')::int AS orthographic_count,
                COUNT(*) FILTER (WHERE al.interlanguage_type = 'lexical_gap')::int AS lexical_gap_count,
                MAX(al.answered_at) AS last_active_at
         FROM class_students cs
         JOIN users u ON u.id = cs.user_id
         LEFT JOIN answer_log al ON al.user_id = u.id
         WHERE cs.class_id = ANY($1::int[])
         GROUP BY u.id
         ORDER BY u.total_score DESC`,
        [scope.classIds]
      );

      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = ['username,email,total_score,total_answered,accuracy_pct,estimated_level,l1_transfer_count,overgeneralization_count,fossilization_count,orthographic_count,lexical_gap_count,last_active_at'];
      for (const r of rows) {
        const acc = r.total_answered > 0
          ? Math.round(((r.correct_count + r.close_count * 0.5) / r.total_answered) * 100)
          : 0;
        const lvl = estimateCefrLevel(acc, r.total_answered, r.total_score);
        lines.push([
          esc(r.username), esc(r.email), r.total_score, r.total_answered, acc, lvl,
          r.l1_transfer_count, r.overgeneralization_count, r.fossilization_count, r.orthographic_count, r.lexical_gap_count,
          esc(r.last_active_at || '')
        ].join(','));
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="students_report.csv"');
      return res.send(lines.join('\n'));
    } catch (err) {
      return res.status(500).json({ error: 'Export failed: ' + err.message });
    }
  });

  return router;
}

module.exports = createTeacherRouter;
