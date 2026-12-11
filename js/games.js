/**
 * games.js — Mini-Games Arcade Engine
 * 5 interactive mini-games reusing app.js audio, fuzzy matching, TTS, and score saving:
 *   1. Speed Round (60s rapid-fire QCM)
 *   2. Memory Match (words & irregular verbs pairs)
 *   3. Word Scramble / Hangman (letter-by-letter vocabulary challenge)
 *   4. Sentence Builder (word ordering syntax trainer)
 *   5. Listening Quiz (TTS dictation + Levenshtein check)
 */
(function () {
  const ARCADE_META = {
    speed:     { title: 'Speed Round (60s)',      sub: 'Chrono • Maximum de bonnes réponses', icon: 'fa-stopwatch',      color: 'bg-rose-50 border-rose-100 text-rose-600' },
    memory:    { title: 'Memory Match',           sub: 'Paires • Vocabulaire & Verbes irréguliers', icon: 'fa-layer-group', color: 'bg-indigo-50 border-indigo-100 text-indigo-600' },
    scramble:  { title: 'Word Scramble & Pendu',  sub: 'Vocabulaire • Devine le mot caché',   icon: 'fa-font',           color: 'bg-amber-50 border-amber-100 text-amber-600' },
    builder:   { title: 'Sentence Builder',       sub: 'Syntaxe • Remets les mots dans l\'ordre', icon: 'fa-cubes',     color: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
    listening: { title: 'Listening Quiz',         sub: 'Compréhension orale • Écoute & écris', icon: 'fa-headphones',  color: 'bg-sky-50 border-sky-100 text-sky-600' }
  };

  const SPEED_POOL = [
    { q: 'Which sentence is in Present Continuous?', opts: ['She works now', 'She is working right now', 'She worked now', 'She has work'], a: 'She is working right now' },
    { q: 'What is the past participle of "TO FLY"?', opts: ['Flew', 'Flown', 'Flyed', 'Flowed'], a: 'Flown' },
    { q: 'False friend: What does "actually" mean?', opts: ['Actuellement', 'En fait / En réalité', 'Habituellement', 'Éventuellement'], a: 'En fait / En réalité' },
    { q: 'Choose the right preposition: "It depends ___ you."', opts: ['of', 'from', 'on', 'at'], a: 'on' },
    { q: 'Past simple of "TO CATCH":', opts: ['Catched', 'Caught', 'Cought', 'Catch'], a: 'Caught' },
    { q: 'Complete: "I have lived here ___ 2020."', opts: ['for', 'since', 'during', 'from'], a: 'since' },
    { q: 'What does "Break a leg!" mean?', opts: ['Run fast', 'Good luck!', 'Be careful', 'Stop talking'], a: 'Good luck!' },
    { q: 'Choose the modal: "You ___ not smoke in the hospital."', opts: ['must', 'can to', 'should to', 'have'], a: 'must' },
    { q: 'What does "Sensible" mean in English?', opts: ['Émotif', 'Raisonnable / Sensé', 'Fragile', 'Célèbre'], a: 'Raisonnable / Sensé' },
    { q: 'Second conditional: "If I ___ rich, I would travel."', opts: ['am', 'was be', 'were', 'will be'], a: 'were' },
    { q: 'Where do you BUY books in English?', opts: ['Library', 'Bookshop', 'Bakery', 'Pharmacy'], a: 'Bookshop' },
    { q: 'Past simple of "TO WRITE":', opts: ['Writed', 'Written', 'Wrote', 'Write'], a: 'Wrote' },
    { q: 'Complete: "She ___ like coffee."', opts: ['don\'t', 'doesn\'t', 'isn\'t', 'not'], a: 'doesn\'t' },
    { q: 'Idiom: "Raining cats and dogs" means:', opts: ['Sunny day', 'Snowing lightly', 'Raining very heavily', 'Windy'], a: 'Raining very heavily' },
    { q: 'Opposite of "Win" in gaming slang:', opts: ['Take an L', 'No cap', 'Bet', 'Mid'], a: 'Take an L' }
  ];

  const MEMORY_SETS = {
    verbs: [
      { id: 1, a: 'Break',  b: 'Broke / Broken' },
      { id: 2, a: 'Write',  b: 'Wrote / Written' },
      { id: 3, a: 'Fly',    b: 'Flew / Flown' },
      { id: 4, a: 'Speak',  b: 'Spoke / Spoken' },
      { id: 5, a: 'Catch',  b: 'Caught / Caught' },
      { id: 6, a: 'Drink',  b: 'Drank / Drunk' }
    ],
    vocab: [
      { id: 1, a: 'Sensible',    b: 'Practical & wise' },
      { id: 2, a: 'Actually',    b: 'In reality' },
      { id: 3, a: 'Resilient',   b: 'Recovers quickly' },
      { id: 4, a: 'Bookshop',    b: 'Store selling books' },
      { id: 5, a: 'Eventually',  b: 'In the end' },
      { id: 6, a: 'Underdog',    b: 'Expected to lose' }
    ]
  };

  const SCRAMBLE_WORDS = [
    { word: 'RESILIENT',   hint: 'Able to recover quickly from difficulties (adj.)', level: 'B2' },
    { word: 'ACTUALLY',    hint: 'In fact / in reality (false friend of actuellement)', level: 'A2' },
    { word: 'SENSIBLE',    hint: 'Showing good judgment / reasonable', level: 'B1' },
    { word: 'BREAKFAST',   hint: 'The first meal of the morning', level: 'A1' },
    { word: 'KNOWLEDGE',   hint: 'Uncountable noun: facts and skills you learn', level: 'B1' },
    { word: 'UMBRELLA',    hint: 'You carry it when it rains cats and dogs', level: 'A1' },
    { word: 'ELOQUENT',    hint: 'Fluent and persuasive when speaking', level: 'C1' },
    { word: 'TOMORROW',    hint: 'The day after today', level: 'A1' }
  ];

  const BUILDER_SENTENCES = [
    { words: ['She', 'is', 'studying', 'English', 'right', 'now'], hint: 'Present Continuous — action happening now' },
    { words: ['Have', 'you', 'ever', 'been', 'to', 'London'], hint: 'Present Perfect question — life experience' },
    { words: ['If', 'it', 'rains', 'tomorrow', 'we', 'will', 'stay', 'home'], hint: 'First Conditional — real future possibility' },
    { words: ['You', 'should', 'listen', 'to', 'this', 'podcast'], hint: 'Modal advice + preposition "to"' },
    { words: ['I', 'have', 'lived', 'here', 'for', 'three', 'years'], hint: 'Duration with Present Perfect + "for"' },
    { words: ['Could', 'you', 'please', 'explain', 'that', 'to', 'me'], hint: 'Polite request with "explain to me"' }
  ];

  const LISTENING_SENTENCES = [
    { text: 'She is working right now', hint: 'Present Continuous (5 words)' },
    { text: 'It is raining cats and dogs', hint: 'Weather idiom (6 words)' },
    { text: 'I have lived here for three years', hint: 'Present Perfect + duration (7 words)' },
    { text: 'Could you please pass the salt', hint: 'Polite request (6 words)' },
    { text: 'Actions speak louder than words', hint: 'English proverb (5 words)' },
    { text: 'Actually he comes from London', hint: 'False friend clarity (5 words)' }
  ];

  const arcadeState = {
    activeGame: null,
    score: 0,
    timerId: null,
    secondsLeft: 60
  };

  function el(id) {
    return document.getElementById(id);
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function stopArcadeTimer() {
    if (arcadeState.timerId) {
      clearInterval(arcadeState.timerId);
      arcadeState.timerId = null;
    }
  }

  function updateArcadeHeader(gameKey) {
    const meta = ARCADE_META[gameKey] || ARCADE_META.speed;
    if (el('arcadeTitle')) el('arcadeTitle').textContent = meta.title;
    if (el('arcadeSubtitleBadge')) el('arcadeSubtitleBadge').textContent = meta.sub;
    const iconBox = el('arcadeIconBox');
    if (iconBox) {
      iconBox.className = `w-11 h-11 rounded-2xl border flex items-center justify-center text-lg flex-shrink-0 ${meta.color}`;
      iconBox.innerHTML = `<i class="fa-solid ${meta.icon}"></i>`;
    }
    if (el('arcadeScoreText')) el('arcadeScoreText').textContent = `${arcadeState.score} XP`;
    const timerPill = el('arcadeTimerPill');
    if (timerPill) {
      timerPill.classList.toggle('hidden', gameKey !== 'speed');
      timerPill.classList.toggle('flex', gameKey === 'speed');
    }
  }

  function addArcadeScore(points) {
    arcadeState.score += points;
    if (el('arcadeScoreText')) el('arcadeScoreText').textContent = `${arcadeState.score} XP`;
  }

  async function renderArcadeSummary(title, subtitle, extraStatsHtml) {
    stopArcadeTimer();
    const earned = arcadeState.score;
    const body = el('arcadeBody');
    if (!body) return;

    if (earned > 0 && typeof playVictoryFanfare === 'function') playVictoryFanfare();
    if (earned >= 100 && typeof fireConfetti === 'function') fireConfetti();

    let savedOk = false;
    if (earned > 0 && typeof saveScoreToBackend === 'function') {
      const fallbackThemeId = (typeof state !== 'undefined' && state.themes && state.themes[0]) ? state.themes[0].id : 1;
      savedOk = await saveScoreToBackend(fallbackThemeId, earned);
    }

    body.innerHTML = `
      <div class="text-center py-6 space-y-4">
        <div class="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center text-3xl mx-auto shadow-sm">
          <i class="fa-solid fa-trophy"></i>
        </div>
        <div>
          <h4 class="text-xl font-black text-slate-900">${title}</h4>
          <p class="text-xs font-medium text-slate-500 mt-1">${subtitle}</p>
        </div>
        <div class="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-mono font-black text-lg">
          <i class="fa-solid fa-bolt text-amber-500"></i>
          <span>+${earned} XP</span>
        </div>
        ${extraStatsHtml || ''}
        <p class="text-[11px] font-semibold ${savedOk ? 'text-emerald-600' : 'text-slate-400'}">
          ${earned > 0 ? (savedOk ? 'Score enregistré sur votre profil.' : 'Score enregistré localement.') : 'Terminez une manche pour gagner des XP.'}
        </p>
        <div class="flex items-center justify-center gap-3 pt-2">
          <button id="btnArcadeReplay" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-sm">
            <i class="fa-solid fa-rotate-right mr-1.5"></i>Rejouer
          </button>
          <button id="btnArcadeDone" class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase cursor-pointer">
            Fermer
          </button>
        </div>
      </div>
    `;

    el('btnArcadeReplay')?.addEventListener('click', () => startMiniGame(arcadeState.activeGame));
    el('btnArcadeDone')?.addEventListener('click', closeArcadeModal);
  }

  // ------------------------------------------------------------------
  // 1. SPEED ROUND (60 SECONDS)
  // ------------------------------------------------------------------
  function runSpeedRound() {
    const questions = shuffle(SPEED_POOL);
    let idx = 0;
    let correct = 0;
    let streak = 0;
    arcadeState.secondsLeft = 60;

    if (el('arcadeTimerText')) el('arcadeTimerText').textContent = '60s';

    function drawQuestion() {
      if (arcadeState.secondsLeft <= 0) return;
      const item = questions[idx % questions.length];
      const body = el('arcadeBody');
      if (!body) return;

      body.innerHTML = `
        <div class="space-y-4 py-2">
          <div class="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Question #${idx + 1}</span>
            <span class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">Série : ${streak}</span>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p class="text-base font-black text-slate-900 leading-snug">${item.q}</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${item.opts.map(opt => `
              <button class="speed-opt-btn text-left p-3.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 font-bold text-sm text-slate-800 transition-all cursor-pointer">
                ${opt}
              </button>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('.speed-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = btn.textContent.trim();
          if (picked === item.a) {
            correct++;
            streak++;
            addArcadeScore(25 + Math.min(25, streak * 5));
            if (typeof playSuccessSound === 'function') playSuccessSound();
            btn.classList.add('bg-emerald-50', 'border-emerald-400', 'text-emerald-800');
          } else {
            streak = 0;
            if (typeof playWrongSound === 'function') playWrongSound();
            btn.classList.add('bg-rose-50', 'border-rose-400', 'text-rose-800');
          }
          idx++;
          setTimeout(drawQuestion, 240);
        });
      });
    }

    drawQuestion();

    arcadeState.timerId = setInterval(() => {
      arcadeState.secondsLeft--;
      if (el('arcadeTimerText')) el('arcadeTimerText').textContent = `${arcadeState.secondsLeft}s`;
      if (arcadeState.secondsLeft <= 0) {
        renderArcadeSummary(
          'Temps écoulé !',
          `${correct} bonne${correct > 1 ? 's' : ''} réponse${correct > 1 ? 's' : ''} sur ${idx} question${idx > 1 ? 's' : ''} en 60 secondes.`,
          ''
        );
      }
    }, 1000);
  }

  // ------------------------------------------------------------------
  // 2. MEMORY MATCH (VOCABULARY & IRREGULAR VERBS)
  // ------------------------------------------------------------------
  function runMemoryGame(mode = 'verbs') {
    const pairs = MEMORY_SETS[mode] || MEMORY_SETS.verbs;
    const cards = shuffle(
      pairs.flatMap(p => [
        { pairId: p.id, text: p.a, side: 'A' },
        { pairId: p.id, text: p.b, side: 'B' }
      ])
    );

    let flipped = [];
    let matchedCount = 0;
    let moves = 0;
    let locked = false;

    const body = el('arcadeBody');
    if (!body) return;

    body.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button id="memModeVerbs" class="px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${mode === 'verbs' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600'}">Verbes irréguliers</button>
            <button id="memModeVocab" class="px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${mode === 'vocab' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600'}">Vocabulaire</button>
          </div>
          <span id="memStats" class="text-xs font-bold text-slate-500">Coups : 0 • Paires : 0 / ${pairs.length}</span>
        </div>

        <div id="memoryGrid" class="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          ${cards.map((c, idx) => `
            <button class="mem-card h-24 rounded-2xl border-2 border-slate-200 bg-slate-50 hover:border-indigo-300 font-bold text-xs p-2 flex items-center justify-center text-center transition-all cursor-pointer select-none" data-idx="${idx}">
              <i class="fa-solid fa-question text-slate-300 text-lg"></i>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    el('memModeVerbs')?.addEventListener('click', () => { arcadeState.score = 0; updateArcadeHeader('memory'); runMemoryGame('verbs'); });
    el('memModeVocab')?.addEventListener('click', () => { arcadeState.score = 0; updateArcadeHeader('memory'); runMemoryGame('vocab'); });

    const cardButtons = body.querySelectorAll('.mem-card');
    cardButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (locked || btn.dataset.matched === '1' || btn.dataset.open === '1') return;
        const idx = parseInt(btn.dataset.idx, 10);
        const card = cards[idx];

        if (typeof playClickSound === 'function') playClickSound();
        btn.dataset.open = '1';
        btn.className = 'mem-card h-24 rounded-2xl border-2 border-indigo-500 bg-indigo-50 text-indigo-900 font-extrabold text-xs p-2 flex items-center justify-center text-center transition-all';
        btn.textContent = card.text;

        flipped.push({ btn, card });
        if (flipped.length < 2) return;

        moves++;
        locked = true;
        const [first, second] = flipped;

        if (first.card.pairId === second.card.pairId && first.card.side !== second.card.side) {
          first.btn.dataset.matched = '1';
          second.btn.dataset.matched = '1';
          first.btn.className = 'mem-card h-24 rounded-2xl border-2 border-emerald-400 bg-emerald-50 text-emerald-800 font-extrabold text-xs p-2 flex items-center justify-center text-center';
          second.btn.className = first.btn.className;
          matchedCount++;
          addArcadeScore(30);
          if (typeof playSuccessSound === 'function') playSuccessSound();
          flipped = [];
          locked = false;
        } else {
          setTimeout(() => {
            [first, second].forEach(item => {
              item.btn.dataset.open = '0';
              item.btn.className = 'mem-card h-24 rounded-2xl border-2 border-slate-200 bg-slate-50 hover:border-indigo-300 font-bold text-xs p-2 flex items-center justify-center text-center transition-all cursor-pointer select-none';
              item.btn.innerHTML = '<i class="fa-solid fa-question text-slate-300 text-lg"></i>';
            });
            flipped = [];
            locked = false;
          }, 650);
        }

        const statsEl = el('memStats');
        if (statsEl) statsEl.textContent = `Coups : ${moves} • Paires : ${matchedCount} / ${pairs.length}`;

        if (matchedCount === pairs.length) {
          const bonus = Math.max(20, 120 - moves * 5);
          addArcadeScore(bonus);
          setTimeout(() => {
            renderArcadeSummary('Bravo, toutes les paires trouvées !', `Terminé en ${moves} coups (bonus précision +${bonus} XP).`, '');
          }, 450);
        }
      });
    });
  }

  // ------------------------------------------------------------------
  // 3. WORD SCRAMBLE & HANGMAN (PENDU)
  // ------------------------------------------------------------------
  function runScrambleGame() {
    const list = shuffle(SCRAMBLE_WORDS).slice(0, 5);
    let wordIdx = 0;

    function playWord() {
      if (wordIdx >= list.length) {
        renderArcadeSummary('Série vocabulaire terminée !', 'Vous avez complété les 5 mots du défi.', '');
        return;
      }

      const item = list[wordIdx];
      const target = item.word.toUpperCase();
      const scrambled = shuffle(target.split('')).join(' ');
      const guessed = new Set();
      let lives = 6;

      function draw() {
        const body = el('arcadeBody');
        if (!body) return;

        const masked = target.split('').map(ch => (guessed.has(ch) ? ch : '_')).join(' ');
        const won = target.split('').every(ch => guessed.has(ch));
        const lost = lives <= 0;
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

        body.innerHTML = `
          <div class="space-y-4">
            <div class="flex items-center justify-between text-xs font-bold">
              <span class="text-slate-500">Mot ${wordIdx + 1} / ${list.length} • Niveau ${item.level}</span>
              <span class="px-2.5 py-1 rounded-full ${lives > 2 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}">
                Vies : ${lives} / 6
              </span>
            </div>

            <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-center space-y-2">
              <p class="text-xs font-semibold text-amber-900">Indice : ${item.hint}</p>
              <p class="text-[11px] font-mono font-bold text-slate-500 tracking-widest">Lettres mélangées : ${scrambled}</p>
              <div class="text-2xl sm:text-3xl font-mono font-black tracking-[0.25em] text-slate-900 py-2">
                ${lost ? target.split('').join(' ') : masked}
              </div>
              <button id="btnScrambleSpeak" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-amber-200 text-amber-700 text-xs font-bold cursor-pointer hover:bg-amber-100">
                <i class="fa-solid fa-volume-high"></i> Écouter le mot
              </button>
            </div>

            ${(won || lost) ? `
              <div class="p-3.5 rounded-2xl text-center ${won ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'}">
                <p class="text-sm font-black mb-2">${won ? 'Mot trouvé ! (+60 XP)' : `Dommage ! Le mot était ${target}.`}</p>
                <button id="btnNextScramble" class="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase cursor-pointer">
                  Mot suivant <i class="fa-solid fa-arrow-right ml-1"></i>
                </button>
              </div>
            ` : `
              <div class="grid grid-cols-7 sm:grid-cols-9 gap-1.5">
                ${alphabet.map(ch => {
                  const used = guessed.has(ch);
                  const hit = used && target.includes(ch);
                  const cls = !used
                    ? 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-800 cursor-pointer'
                    : (hit ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-slate-100 border-slate-200 text-slate-300');
                  return `<button class="scram-key py-2 rounded-lg border font-mono font-black text-xs ${cls}" data-ch="${ch}" ${used ? 'disabled' : ''}>${ch}</button>`;
                }).join('')}
              </div>
            `}
          </div>
        `;

        el('btnScrambleSpeak')?.addEventListener('click', () => {
          if (typeof speakText === 'function') speakText(target.toLowerCase());
        });

        if (won || lost) {
          el('btnNextScramble')?.addEventListener('click', () => {
            wordIdx++;
            playWord();
          });
          return;
        }

        body.querySelectorAll('.scram-key').forEach(btn => {
          btn.addEventListener('click', () => {
            const ch = btn.dataset.ch;
            guessed.add(ch);
            if (target.includes(ch)) {
              if (typeof playClickSound === 'function') playClickSound();
              if (target.split('').every(c => guessed.has(c))) {
                addArcadeScore(60);
                if (typeof playSuccessSound === 'function') playSuccessSound();
              }
            } else {
              lives--;
              if (typeof playWrongSound === 'function') playWrongSound();
            }
            draw();
          });
        });
      }

      draw();
    }

    playWord();
  }

  // ------------------------------------------------------------------
  // 4. SENTENCE BUILDER (WORD ORDERING)
  // ------------------------------------------------------------------
  function runSentenceBuilder() {
    const items = shuffle(BUILDER_SENTENCES).slice(0, 5);
    let idx = 0;

    function playItem() {
      if (idx >= items.length) {
        renderArcadeSummary('Atelier syntaxe terminé !', 'Vous avez reconstruit les 5 phrases anglaises.', '');
        return;
      }

      const item = items[idx];
      const pool = shuffle(item.words.map((w, i) => ({ id: i, word: w })));
      let chosen = [];
      let checked = false;
      let isRight = false;

      function draw() {
        const body = el('arcadeBody');
        if (!body) return;
        const available = pool.filter(p => !chosen.some(c => c.id === p.id));

        body.innerHTML = `
          <div class="space-y-4">
            <div class="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Phrase ${idx + 1} / ${items.length}</span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">${item.hint}</span>
            </div>

            <!-- Target Tray -->
            <div class="min-h-[74px] p-4 rounded-2xl border-2 border-dashed ${checked ? (isRight ? 'border-emerald-400 bg-emerald-50/60' : 'border-rose-400 bg-rose-50/60') : 'border-slate-300 bg-slate-50'} flex flex-wrap gap-2 items-center">
              ${chosen.length === 0 ? '<span class="text-xs text-slate-400 font-medium">Cliquez sur les mots ci-dessous pour former la phrase...</span>' : ''}
              ${chosen.map(c => `
                <button class="builder-chosen px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-900 font-bold text-sm shadow-2xs cursor-pointer hover:bg-rose-50" data-id="${c.id}">
                  ${c.word}
                </button>
              `).join('')}
            </div>

            <!-- Word Bank -->
            <div class="flex flex-wrap gap-2 justify-center py-2">
              ${available.map(p => `
                <button class="builder-bank px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-800 font-bold text-sm shadow-2xs cursor-pointer" data-id="${p.id}">
                  ${p.word}
                </button>
              `).join('')}
            </div>

            ${checked ? `
              <div class="p-3 rounded-2xl text-xs font-bold flex items-center justify-between ${isRight ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}">
                <span>${isRight ? 'Ordre parfait ! (+60 XP)' : `Réponse attendue : "${item.words.join(' ')}"`}</span>
                <button id="btnBuilderSpeak" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 cursor-pointer">
                  <i class="fa-solid fa-volume-high"></i>
                </button>
              </div>
              <button id="btnBuilderNext" class="w-full py-3 rounded-xl bg-slate-900 text-white text-xs font-extrabold uppercase cursor-pointer">
                Phrase suivante <i class="fa-solid fa-arrow-right ml-1"></i>
              </button>
            ` : `
              <div class="flex items-center gap-2">
                <button id="btnBuilderClear" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase cursor-pointer">Réinitialiser</button>
                <button id="btnBuilderCheck" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold uppercase cursor-pointer disabled:opacity-40" ${available.length > 0 ? 'disabled' : ''}>
                  Vérifier l'ordre
                </button>
              </div>
            `}
          </div>
        `;

        if (!checked) {
          body.querySelectorAll('.builder-bank').forEach(btn => {
            btn.addEventListener('click', () => {
              const id = parseInt(btn.dataset.id, 10);
              const found = pool.find(p => p.id === id);
              if (found) {
                chosen.push(found);
                if (typeof playClickSound === 'function') playClickSound();
                draw();
              }
            });
          });
          body.querySelectorAll('.builder-chosen').forEach(btn => {
            btn.addEventListener('click', () => {
              const id = parseInt(btn.dataset.id, 10);
              chosen = chosen.filter(c => c.id !== id);
              draw();
            });
          });
          el('btnBuilderClear')?.addEventListener('click', () => { chosen = []; draw(); });
          el('btnBuilderCheck')?.addEventListener('click', () => {
            checked = true;
            isRight = chosen.map(c => c.word).join(' ') === item.words.join(' ');
            if (isRight) {
              addArcadeScore(60);
              if (typeof playSuccessSound === 'function') playSuccessSound();
            } else if (typeof playWrongSound === 'function') {
              playWrongSound();
            }
            if (typeof speakText === 'function') speakText(item.words.join(' '));
            draw();
          });
        } else {
          el('btnBuilderSpeak')?.addEventListener('click', () => {
            if (typeof speakText === 'function') speakText(item.words.join(' '));
          });
          el('btnBuilderNext')?.addEventListener('click', () => {
            idx++;
            playItem();
          });
        }
      }

      draw();
    }

    playItem();
  }

  // ------------------------------------------------------------------
  // 5. LISTENING QUIZ (TTS DICTATION + FUZZY MATCH)
  // ------------------------------------------------------------------
  function runListeningQuiz() {
    const items = shuffle(LISTENING_SENTENCES).slice(0, 5);
    let idx = 0;

    function speakWithRate(text, rate) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = rate;
        window.speechSynthesis.speak(u);
      }
    }

    function playItem() {
      if (idx >= items.length) {
        renderArcadeSummary('Session d\'écoute terminée !', 'Votre oreille anglaise progresse vite.', '');
        return;
      }

      const item = items[idx];
      let submitted = false;
      let verdict = null;

      function draw() {
        const body = el('arcadeBody');
        if (!body) return;

        body.innerHTML = `
          <div class="space-y-4">
            <div class="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Dictée audio ${idx + 1} / ${items.length}</span>
              <span class="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">${item.hint}</span>
            </div>

            <div class="p-5 rounded-2xl bg-sky-50/60 border border-sky-200 flex flex-wrap items-center justify-center gap-3">
              <button id="btnListenNormal" class="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold uppercase cursor-pointer inline-flex items-center gap-2 shadow-sm">
                <i class="fa-solid fa-volume-high"></i> Écouter (Normal)
              </button>
              <button id="btnListenSlow" class="px-4 py-2.5 rounded-xl bg-white hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-bold uppercase cursor-pointer inline-flex items-center gap-2">
                <i class="fa-solid fa-gauge-simple-med"></i> Lent (0.65x)
              </button>
            </div>

            <input id="listeningInput" type="text" autocomplete="off" class="w-full rounded-2xl border border-slate-200 bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 px-4 py-3 text-sm font-bold text-slate-900 outline-none" placeholder="Tapez exactement ce que vous entendez..." ${submitted ? 'disabled' : ''}>

            ${submitted ? `
              <div class="p-3.5 rounded-2xl text-xs font-bold border ${verdict === 'correct' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : (verdict === 'close' ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-rose-50 border-rose-200 text-rose-800')}">
                <p class="mb-1">${verdict === 'correct' ? 'Exact ! (+60 XP)' : (verdict === 'close' ? 'Presque ! Petite faute de frappe (+30 XP)' : 'Pas tout à fait !')}</p>
                <p class="font-semibold">Phrase exacte : "${item.text}"</p>
              </div>
              <button id="btnListenNext" class="w-full py-3 rounded-xl bg-slate-900 text-white text-xs font-extrabold uppercase cursor-pointer">
                Suivant <i class="fa-solid fa-arrow-right ml-1"></i>
              </button>
            ` : `
              <button id="btnListenSubmit" class="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold uppercase cursor-pointer shadow-sm">
                Vérifier ma dictée
              </button>
            `}
          </div>
        `;

        el('btnListenNormal')?.addEventListener('click', () => speakWithRate(item.text, 0.95));
        el('btnListenSlow')?.addEventListener('click', () => speakWithRate(item.text, 0.65));

        if (!submitted) {
          const input = el('listeningInput');
          input?.focus();
          const check = () => {
            const val = (input?.value || '').trim();
            if (!val) return;
            const cUser = typeof cleanString === 'function' ? cleanString(val) : val.toLowerCase();
            const cTarget = typeof cleanString === 'function' ? cleanString(item.text) : item.text.toLowerCase();
            if (cUser === cTarget) {
              verdict = 'correct';
              addArcadeScore(60);
              if (typeof playSuccessSound === 'function') playSuccessSound();
            } else if (typeof levenshteinDistance === 'function' && levenshteinDistance(cUser, cTarget) <= 3) {
              verdict = 'close';
              addArcadeScore(30);
              if (typeof playCloseSound === 'function') playCloseSound();
            } else {
              verdict = 'wrong';
              if (typeof playWrongSound === 'function') playWrongSound();
            }
            submitted = true;
            draw();
          };
          el('btnListenSubmit')?.addEventListener('click', check);
          input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
        } else {
          el('btnListenNext')?.addEventListener('click', () => {
            idx++;
            playItem();
          });
        }
      }

      draw();
      setTimeout(() => speakWithRate(item.text, 0.9), 200);
    }

    playItem();
  }

  // ------------------------------------------------------------------
  // CONTROLLER
  // ------------------------------------------------------------------
  function startMiniGame(gameKey) {
    stopArcadeTimer();
    arcadeState.activeGame = gameKey;
    arcadeState.score = 0;
    updateArcadeHeader(gameKey);

    const modal = el('arcadeModal');
    if (modal) modal.classList.remove('hidden');

    if (gameKey === 'speed') runSpeedRound();
    else if (gameKey === 'memory') runMemoryGame('verbs');
    else if (gameKey === 'scramble') runScrambleGame();
    else if (gameKey === 'builder') runSentenceBuilder();
    else if (gameKey === 'listening') runListeningQuiz();
  }

  function closeArcadeModal() {
    stopArcadeTimer();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    el('arcadeModal')?.classList.add('hidden');
  }

  function initArcade() {
    document.querySelectorAll('.arcade-launch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof playClickSound === 'function') playClickSound();
        startMiniGame(btn.getAttribute('data-game'));
      });
    });

    el('btnCloseArcade')?.addEventListener('click', () => {
      if (typeof playClickSound === 'function') playClickSound();
      closeArcadeModal();
    });
  }

  window.startMiniGame = startMiniGame;
  initArcade();
})();
