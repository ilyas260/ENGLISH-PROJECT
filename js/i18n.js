/**
 * i18n.js — Internationalisation FR / EN pour English Learning App
 * Usage : setLanguage('fr') ou setLanguage('en')
 * Les éléments HTML doivent avoir l'attribut data-i18n="clé"
 */

const TRANSLATIONS = {
  fr: {
    /* ── Header ── */
    'nav.dashboard':     'Tableau de bord',
    'nav.lessons':       'Mes leçons',
    'nav.leaderboard':   'Classement',
    'header.synced':     'Synchronisé',
    'lang.toggle':       'EN',

    /* ── Dashboard greeting ── */
    'dash.supra':        "Votre espace d'apprentissage",
    'dash.subtitle':     "Un peu de pratique aujourd'hui, plus de confiance demain.",

    /* ── Hero card ── */
    'hero.level':        'A2 • ÉLÉMENTAIRE',
    'hero.motto':        'Chaque leçon vous rapproche de votre prochain niveau.',
    'hero.themes':       '2 thèmes maîtrisés sur 12. Continuez sur votre lancée !',
    'hero.keepGoing':    'Continuez sur votre lancée !',
    'hero.cta':          'Reprendre mon parcours',
    'hero.cap':          'PROCHAIN CAP',
    'hero.capName':      'English Champion',
    'hero.capSub':       'Chaque effort compte.',
    'hero.mastered':     '/ 12 thèmes maîtrisés',

    /* ── Quick access ── */
    'quick.title':       'Un peu de pratique ?',
    'quick.all':         'Toutes les activités',
    'quick.lessons':     'Leçons',
    'quick.lessonsSub':  'Apprendre pas à pas',
    'quick.quiz':        'Quiz',
    'quick.quizSub':     'Tester ses acquis',
    'quick.oral':        'Expression orale',
    'quick.oralSub':     'Prendre la parole',
    'quick.vocab':       'Vocabulaire',
    'quick.vocabSub':    'Enrichir ses mots',

    /* ── Next step section ── */
    'next.title':        'Votre prochaine étape',
    'next.subtitle':     'Des leçons adaptées à votre niveau.',
    'next.path':         'Voir le parcours',
    'next.inProgress':   'EN COURS',
    'next.discover':     'À DÉCOUVRIR',
    'next.resume':       'Reprendre',
    'next.start':        'Commencer',
    'next.lesson':       'Leçon',

    /* ── CEFR filter ── */
    'cefr.all':          'Tous',

    /* ── Widgets ── */
    'widget.daily':        'Objectif du jour',
    'widget.dailySub':     'Chaque petit pas compte.',
    'widget.dailyGoal':    '10 nouveaux mots',
    'widget.dailyLearned': '6 mots appris aujourd\'hui',
    'widget.dailyCta':     'Apprendre mes 4 prochains mots',
    'widget.streak':       'Votre régularité',
    'widget.streakDays':   '5 jours de suite',
    'widget.streakSub':    'Une belle semaine d\'apprentissage.',
    'widget.streakCont':   'Continuez aujourd\'hui pour garder votre série.',
    'widget.tip':          'L\'ASTUCE DU JOUR',
    'widget.tipTitle':     '15 minutes par jour font la différence.',
    'widget.tipSub':       'La régularité vaut mieux qu\'une longue session.',

    /* ── Footer ── */
    'footer.left':       'English Learning',
    'footer.right':      'Votre anglais, à votre rythme.',
    'footer.help':       'Centre d\'aide',
    'footer.privacy':    'Confidentialité',

    /* ── Notifications ── */
    'notif.title':       'Notifications',
    'notif.new':         'Nouvelles',
    'notif.markAll':     'Tout marquer comme lu',

    /* ── Leaderboard modal ── */
    'lb.title':          'Classement Mondial',
    'lb.subtitle':       'Meilleurs scores et progression des apprenants',
    'lb.refresh':        'Actualiser',
    'lb.live':           'Mis à jour en direct',

    /* ── Arcade & Advanced Lab ── */
    'arcade.sectionTitle':  'Mini-Jeux & Labo Avancé',
    'arcade.sectionSub':    '5 modes de jeu rapides, correcteur de phrases et test de niveau CECRL.',
    'arcade.speedTitle':    'Speed Round',
    'arcade.speedSub':      'Chrono 60 secondes',
    'arcade.memoryTitle':   'Memory',
    'arcade.memorySub':     'Mots & verbes irréguliers',
    'arcade.pairsTag':      'Paires',
    'arcade.scrambleTitle': 'Word Scramble & Pendu',
    'arcade.scrambleSub':   'Deviner lettre par lettre',
    'arcade.vocabTag':      'Mots',
    'arcade.builderTitle':  'Sentence Builder',
    'arcade.builderSub':    'Remettre dans l\'ordre',
    'arcade.grammarTag':    'Syntaxe',
    'arcade.listeningTitle':'Listening Quiz',
    'arcade.listeningSub':  'Écouter & écrire',
    'coach.btnOpen':        'Correcteur de phrases',
    'coach.tag':            'Correcteur & Explications',
    'coach.title':          'Correcteur de phrases anglaises',
    'coach.desc':           'Écrivez librement une phrase en anglais. Le coach détecte les erreurs de grammaire, d\'orthographe ou de faux-amis et vous explique comment l\'améliorer.',
    'coach.analyze':        'Corriger ma phrase',
    'placement.btnOpen':    'Test de niveau',
    'placement.tag':        'Diagnostic rapide • 10 questions',
    'placement.title':      'Test de niveau CECRL',
    'speak.listen':         'Écouter (TTS)',
    'speak.verify':         'Vérifier ma voix',

    /* ── Teacher Portal ── */
    'teacher.portal':       'Espace Professeur',
    'teacher.navOverview':  'Tableau de bord',
    'teacher.navStudents':  'Difficultés & Étudiants',
    'teacher.navClasses':   'Mes Classes',
    'teacher.navReports':   'Rapports & Statistiques',
    'teacher.navSettings':  'Paramètres',
    'teacher.logout':       'Déconnexion',
    'teacher.searchPh':     'Rechercher un étudiant...',
    'teacher.allClasses':   'Toutes mes classes',
    'teacher.days7':        '7 jours',
    'teacher.days30':       '30 jours',
    'teacher.days90':       '90 jours',
    'teacher.kpiStudents':  'Étudiants suivis',
    'teacher.kpiStudentsSub':'Étudiants',
    'teacher.kpiActive':    'Actifs (7 jours)',
    'teacher.kpiAnswers':   'réponses',
    'teacher.kpiRisk':      'Difficultés Actives',
    'teacher.kpiRiskSub':   'Étudiants en alerte',
    'teacher.kpiAcc':       'Précision Moyenne',
    'teacher.kpiStreak':    'Série moy.',
    'teacher.tableTitle':   'Suivi des Étudiants et Alertes d\'Apprentissage',
    'teacher.tableSub':     'Cliquez sur un étudiant pour ouvrir son diagnostic complet.',
    'teacher.seeAll':       'Voir tous',
    'teacher.colStudent':   'Étudiant',
    'teacher.colLevel':     'Niveau',
    'teacher.colStatus':    'Statut',
    'teacher.colLast':      'Dernière activité',
    'teacher.colAcc':       'Précision',
    'teacher.colActions':   'Actions',
    'teacher.viewCard':     'Voir fiche',
    'teacher.obstacles':    'Analyse des Obstacles Courants',
    'teacher.obstaclesSub': '(Compétences à renforcer)',
    'teacher.priorityStu':  'Étudiants en difficulté prioritaire',
    'teacher.recoTitle':    'Recommandations / Activités suggérées',
    'teacher.interlang':    'Erreurs d\'Interlangue (L1 → L2)',
    'teacher.statusOk':     'En progression',
    'teacher.statusHelp':   'Besoin d\'aide',
    'teacher.statusCrit':   'Critique'
  },

  en: {
    /* ── Header ── */
    'nav.dashboard':     'Dashboard',
    'nav.lessons':       'My Lessons',
    'nav.leaderboard':   'Leaderboard',
    'header.synced':     'Synced',
    'lang.toggle':       'FR',

    /* ── Dashboard greeting ── */
    'dash.supra':        'Your Learning Space',
    'dash.subtitle':     'A little practice today, more confidence tomorrow.',

    /* ── Hero card ── */
    'hero.level':        'A2 • ELEMENTARY',
    'hero.motto':        'Each lesson brings you closer to your next level.',
    'hero.themes':       '2 themes mastered out of 12. Keep up the momentum!',
    'hero.keepGoing':    'Keep up the momentum!',
    'hero.cta':          'Resume my path',
    'hero.cap':          'NEXT MILESTONE',
    'hero.capName':      'English Champion',
    'hero.capSub':       'Every effort counts.',
    'hero.mastered':     '/ 12 themes mastered',

    /* ── Quick access ── */
    'quick.title':       'A little practice?',
    'quick.all':         'All activities',
    'quick.lessons':     'Lessons',
    'quick.lessonsSub':  'Learn step by step',
    'quick.quiz':        'Quiz',
    'quick.quizSub':     'Test your knowledge',
    'quick.oral':        'Speaking',
    'quick.oralSub':     'Take the floor',
    'quick.vocab':       'Vocabulary',
    'quick.vocabSub':    'Enrich your words',

    /* ── Next step section ── */
    'next.title':        'Your next step',
    'next.subtitle':     'Lessons adapted to your level.',
    'next.path':         'See the path',
    'next.inProgress':   'IN PROGRESS',
    'next.discover':     'TO DISCOVER',
    'next.resume':       'Resume',
    'next.start':        'Start',
    'next.lesson':       'Lesson',

    /* ── CEFR filter ── */
    'cefr.all':          'All',

    /* ── Widgets ── */
    'widget.daily':        'Daily goal',
    'widget.dailySub':     'Every small step counts.',
    'widget.dailyGoal':    '10 new words',
    'widget.dailyLearned': '6 words learned today',
    'widget.dailyCta':     'Learn my next 4 words',
    'widget.streak':       'Your streak',
    'widget.streakDays':   '5-day streak',
    'widget.streakSub':    'A great learning week.',
    'widget.streakCont':   'Keep going today to maintain your streak.',
    'widget.tip':          'TIP OF THE DAY',
    'widget.tipTitle':     '15 minutes a day makes the difference.',
    'widget.tipSub':       'Consistency beats a long session.',

    /* ── Footer ── */
    'footer.left':       'English Learning',
    'footer.right':      'Your English, at your pace.',
    'footer.help':       'Help Center',
    'footer.privacy':    'Privacy',

    /* ── Notifications ── */
    'notif.title':       'Notifications',
    'notif.new':         'New',
    'notif.markAll':     'Mark all as read',

    /* ── Leaderboard modal ── */
    'lb.title':          'World Leaderboard',
    'lb.subtitle':       'Best scores and learner progress',
    'lb.refresh':        'Refresh',
    'lb.live':           'Live update',

    /* ── Arcade & Advanced Lab ── */
    'arcade.sectionTitle':  'Mini-Games & Advanced Lab',
    'arcade.sectionSub':    '5 quick game modes, sentence corrector, and CEFR placement test.',
    'arcade.speedTitle':    'Speed Round',
    'arcade.speedSub':      '60-second sprint',
    'arcade.memoryTitle':   'Memory',
    'arcade.memorySub':     'Words & irregular verbs',
    'arcade.pairsTag':      'Pairs',
    'arcade.scrambleTitle': 'Word Scramble & Hangman',
    'arcade.scrambleSub':   'Guess letter by letter',
    'arcade.vocabTag':      'Words',
    'arcade.builderTitle':  'Sentence Builder',
    'arcade.builderSub':    'Put words in order',
    'arcade.grammarTag':    'Syntax',
    'arcade.listeningTitle':'Listening Quiz',
    'arcade.listeningSub':  'Listen & type',
    'coach.btnOpen':        'Sentence Coach',
    'coach.tag':            'Corrector & Explanations',
    'coach.title':          'English Sentence Coach',
    'coach.desc':           'Write any English sentence freely. The coach detects grammar, spelling, or false-friend mistakes and explains how to improve it.',
    'coach.analyze':        'Check my sentence',
    'placement.btnOpen':    'Placement Test',
    'placement.tag':        'Quick diagnostic • 10 questions',
    'placement.title':      'CEFR Placement Test',
    'speak.listen':         'Listen (TTS)',
    'speak.verify':         'Check my voice',

    /* ── Teacher Portal ── */
    'teacher.portal':       'Teacher Portal',
    'teacher.navOverview':  'Dashboard',
    'teacher.navStudents':  'Difficulties & Students',
    'teacher.navClasses':   'My Classes',
    'teacher.navReports':   'Reports & Analytics',
    'teacher.navSettings':  'Settings',
    'teacher.logout':       'Sign Out',
    'teacher.searchPh':     'Search a student...',
    'teacher.allClasses':   'All my classes',
    'teacher.days7':        '7 days',
    'teacher.days30':       '30 days',
    'teacher.days90':       '90 days',
    'teacher.kpiStudents':  'Tracked Students',
    'teacher.kpiStudentsSub':'Students',
    'teacher.kpiActive':    'Active (7 days)',
    'teacher.kpiAnswers':   'answers',
    'teacher.kpiRisk':      'Active Difficulties',
    'teacher.kpiRiskSub':   'Students at risk',
    'teacher.kpiAcc':       'Average Accuracy',
    'teacher.kpiStreak':    'Avg. streak',
    'teacher.tableTitle':   'Student Monitoring & Learning Alerts',
    'teacher.tableSub':     'Click on a student to open their full diagnostic.',
    'teacher.seeAll':       'View all',
    'teacher.colStudent':   'Student',
    'teacher.colLevel':     'Level',
    'teacher.colStatus':    'Status',
    'teacher.colLast':      'Last activity',
    'teacher.colAcc':       'Accuracy',
    'teacher.colActions':   'Actions',
    'teacher.viewCard':     'View profile',
    'teacher.obstacles':    'Common Obstacles Analysis',
    'teacher.obstaclesSub': '(Skills to strengthen)',
    'teacher.priorityStu':  'Priority students needing support',
    'teacher.recoTitle':    'Recommendations / Suggested Activities',
    'teacher.interlang':    'Interlanguage Errors (L1 → L2)',
    'teacher.statusOk':     'On track',
    'teacher.statusHelp':   'Needs help',
    'teacher.statusCrit':   'Critical'
  }
};

/**
 * Applique la langue à tous les éléments [data-i18n].
 * @param {string} lang  'fr' | 'en'
 */
function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) lang = 'fr';
  localStorage.setItem('app_lang', lang);
  document.documentElement.lang = lang === 'fr' ? 'fr-FR' : 'en-US';

  const dict = TRANSLATIONS[lang];

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  });

  /* Met à jour le label du bouton toggle (affiche le drapeau ou code de la langue OPPOSÉE) */
  const langLabel = document.getElementById('langLabel');
  if (langLabel) {
    langLabel.textContent = dict['lang.toggle'];
  }
}

/**
 * Retourne la traduction d'une clé pour la langue courante.
 * @param {string} key
 * @returns {string}
 */
function t(key) {
  const lang = localStorage.getItem('app_lang') || 'fr';
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['fr'];
  return dict[key] !== undefined ? dict[key] : key;
}

/* Expose globalement */
window.setLanguage = setLanguage;
window.t = t;
window.TRANSLATIONS = TRANSLATIONS;
