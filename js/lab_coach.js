/**
 * lab_coach.js — Advanced Lab & Placement Module
 *   1. SpeechRecognition pronunciation verification inside #speakingModal
 *   2. Free Sentence Coach modal (#coachModal -> POST /api/coach)
 *   3. Initial CECRL Placement Test (#placementModal -> A1..C1 diagnostic)
 */
(function () {
  const PLACEMENT_QUESTIONS = [
    { level: 'A1', q: 'Complete: "She ___ a doctor in London."', opts: ['am', 'are', 'is', 'be'], a: 'is' },
    { level: 'A1', q: 'Choose the right form: "They ___ got two cats."', opts: ['has', 'have', 'is', 'are'], a: 'have' },
    { level: 'A2', q: 'Past simple: "Yesterday, we ___ a great movie."', opts: ['watch', 'watched', 'watching', 'have watched'], a: 'watched' },
    { level: 'A2', q: 'Choose: "I have lived in this city ___ five years."', opts: ['since', 'for', 'during', 'from'], a: 'for' },
    { level: 'B1', q: 'First conditional: "If it rains tomorrow, we ___ at home."', opts: ['stay', 'stayed', 'will stay', 'would stay'], a: 'will stay' },
    { level: 'B1', q: 'Modal: "You look exhausted. You ___ get some rest."', opts: ['should', 'must to', 'can to', 'ought'], a: 'should' },
    { level: 'B2', q: 'Second conditional: "If I ___ more time, I would learn Japanese."', opts: ['have', 'had', 'will have', 'would have'], a: 'had' },
    { level: 'B2', q: 'False friend: "He gave me some very useful ___."', opts: ['advices', 'advice', 'an advice', 'advise'], a: 'advice' },
    { level: 'C1', q: 'Inversion: "Not only ___ the exam, she also won a scholarship."', opts: ['she passed', 'did she pass', 'passed she', 'was she pass'], a: 'did she pass' },
    { level: 'C1', q: 'Idiom: "The team will have to bite the ___ and cut costs."', opts: ['cake', 'bullet', 'apple', 'stone'], a: 'bullet' }
  ];

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ------------------------------------------------------------------
  // 1. SPEECH RECOGNITION IN SPEAKING PRACTICE LAB
  // ------------------------------------------------------------------
  function setupPronunciationChecker() {
    const btnRecord = el('btnRecordSpeech');
    const resultBox = el('speechResultBox');
    const scoreBadge = el('speechScoreBadge');
    const statusHint = el('speechStatusHint');
    const wordDiff = el('speechWordDiff');
    const transcriptEl = el('speechTranscriptText');
    const recordLabel = el('recordSpeechLabel');
    const recordIcon = el('recordSpeechIcon');

    if (!btnRecord) return;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    function resetSpeechBox() {
      resultBox?.classList.add('hidden');
    }

    el('btnNextSpeaking')?.addEventListener('click', resetSpeechBox);
    el('btnPrevSpeaking')?.addEventListener('click', resetSpeechBox);

    btnRecord.addEventListener('click', () => {
      if (typeof playClickSound === 'function') playClickSound();

      if (!SpeechRec) {
        resultBox?.classList.remove('hidden');
        if (scoreBadge) {
          scoreBadge.textContent = 'Non supporté';
          scoreBadge.className = 'font-black uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800';
        }
        if (statusHint) statusHint.textContent = 'Utilisez Chrome ou Edge pour la reconnaissance vocale.';
        if (wordDiff) wordDiff.innerHTML = '';
        if (transcriptEl) transcriptEl.textContent = '';
        return;
      }

      const targetPhrase = (el('speakingPhraseText')?.textContent || '').replace(/^"|"$/g, '').trim();
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      btnRecord.disabled = true;
      btnRecord.classList.add('bg-rose-600', 'hover:bg-rose-700');
      btnRecord.classList.remove('bg-indigo-600', 'hover:bg-indigo-700');
      if (recordIcon) recordIcon.className = 'fa-solid fa-wave-square animate-pulse text-sm';
      if (recordLabel) recordLabel.textContent = 'Parlez maintenant...';

      function restoreButton() {
        btnRecord.disabled = false;
        btnRecord.classList.remove('bg-rose-600', 'hover:bg-rose-700');
        btnRecord.classList.add('bg-indigo-600', 'hover:bg-indigo-700');
        if (recordIcon) recordIcon.className = 'fa-solid fa-microphone text-sm';
        if (recordLabel) recordLabel.textContent = (typeof t === 'function' ? t('speak.verify') : 'Vérifier ma voix');
      }

      recognition.onresult = (event) => {
        const spoken = event.results[0][0].transcript || '';
        const cleanFn = typeof cleanString === 'function' ? cleanString : (s => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim());
        const targetWords = cleanFn(targetPhrase).split(/\s+/).filter(Boolean);
        const spokenWords = cleanFn(spoken).split(/\s+/).filter(Boolean);

        let hits = 0;
        const chipsHtml = targetWords.map(w => {
          const matched = spokenWords.includes(w);
          if (matched) hits++;
          return `<span class="px-2 py-0.5 rounded-lg font-bold text-xs ${matched ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-rose-100 text-rose-700 border border-rose-200'}">${escapeHtml(w)}</span>`;
        }).join('');

        const accuracy = targetWords.length > 0 ? Math.round((hits / targetWords.length) * 100) : 0;

        resultBox?.classList.remove('hidden');
        if (wordDiff) wordDiff.innerHTML = chipsHtml;
        if (transcriptEl) transcriptEl.textContent = `Entendu : "${spoken}"`;

        if (scoreBadge) {
          scoreBadge.textContent = `${accuracy}%`;
          scoreBadge.className = accuracy >= 80
            ? 'font-black uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800'
            : (accuracy >= 50
              ? 'font-black uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800'
              : 'font-black uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-800');
        }

        if (statusHint) {
          statusHint.textContent = accuracy >= 80 ? 'Excellente prononciation !' : (accuracy >= 50 ? 'Bien, répétez les mots en rouge.' : 'Essayez de parler un peu plus lentement.');
        }

        if (accuracy >= 80 && typeof playSuccessSound === 'function') playSuccessSound();
        else if (accuracy >= 50 && typeof playCloseSound === 'function') playCloseSound();
        restoreButton();
      };

      recognition.onerror = (err) => {
        resultBox?.classList.remove('hidden');
        if (scoreBadge) {
          scoreBadge.textContent = 'Micro';
          scoreBadge.className = 'font-black uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-800';
        }
        if (statusHint) statusHint.textContent = err.error === 'not-allowed' ? 'Autorisez l\'accès au microphone.' : 'Aucune voix détectée, réessayez.';
        if (wordDiff) wordDiff.innerHTML = '';
        if (transcriptEl) transcriptEl.textContent = '';
        restoreButton();
      };

      recognition.onend = restoreButton;
      recognition.start();
    });
  }

  // ------------------------------------------------------------------
  // 2. FREE SENTENCE COACH (/api/coach)
  // ------------------------------------------------------------------
  function setupSentenceCoach() {
    const modal = el('coachModal');
    const input = el('coachInput');
    const resultArea = el('coachResultArea');

    el('btnOpenCoach')?.addEventListener('click', () => {
      if (typeof playClickSound === 'function') playClickSound();
      modal?.classList.remove('hidden');
      input?.focus();
    });

    el('btnCloseCoach')?.addEventListener('click', () => {
      if (typeof playClickSound === 'function') playClickSound();
      modal?.classList.add('hidden');
    });

    document.querySelectorAll('.coach-sample-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (input) input.value = btn.getAttribute('data-sample') || '';
        input?.focus();
      });
    });

    el('btnAnalyzeSentence')?.addEventListener('click', async () => {
      const text = (input?.value || '').trim();
      if (!text || !resultArea) return;

      if (typeof playClickSound === 'function') playClickSound();
      resultArea.classList.remove('hidden');
      resultArea.innerHTML = '<p class="text-xs text-slate-400 font-semibold py-2"><i class="fa-solid fa-spinner fa-spin mr-1.5 text-indigo-600"></i>Analyse de votre phrase...</p>';

      try {
        const res = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Coach error');

        const lang = localStorage.getItem('app_lang') || 'fr';
        const issuesHtml = (data.issues || []).map(issue => {
          const msg = lang === 'en' ? (issue.explanation_en || issue.explanation_fr) : (issue.explanation_fr || issue.explanation_en);
          return `
            <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-black text-slate-900">${escapeHtml(issue.rule)}</span>
                <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-amber-200 text-amber-800">${escapeHtml(issue.type || 'grammar')}</span>
              </div>
              <p class="text-slate-600 font-medium">${escapeHtml(msg)}</p>
            </div>
          `;
        }).join('');

        resultArea.innerHTML = `
          <div class="p-4 rounded-2xl ${data.isPerfect ? 'bg-emerald-50 border border-emerald-200' : 'bg-indigo-50/70 border border-indigo-200'} space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-black uppercase tracking-wider ${data.isPerfect ? 'text-emerald-700' : 'text-indigo-700'}">
                ${data.isPerfect ? 'Phrase naturelle et correcte' : 'Version corrigée proposée'}
              </span>
              <button id="btnCoachSpeak" class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer hover:bg-slate-50">
                <i class="fa-solid fa-volume-high mr-1"></i>Écouter
              </button>
            </div>
            <p class="text-sm font-black text-slate-900">"${escapeHtml(data.corrected)}"</p>
          </div>
          ${issuesHtml}
        `;

        el('btnCoachSpeak')?.addEventListener('click', () => {
          if (typeof speakText === 'function') speakText(data.corrected);
        });

        if (data.isPerfect && typeof playSuccessSound === 'function') playSuccessSound();
      } catch (err) {
        resultArea.innerHTML = `<p class="text-xs font-bold text-rose-600 p-3 rounded-xl bg-rose-50 border border-rose-200">${escapeHtml(err.message)}</p>`;
      }
    });
  }

  // ------------------------------------------------------------------
  // 3. INITIAL CECRL PLACEMENT TEST
  // ------------------------------------------------------------------
  function setupPlacementTest() {
    const modal = el('placementModal');
    const body = el('placementBody');

    function startPlacement() {
      let idx = 0;
      const results = [];

      function computeLevel() {
        const correctByLevel = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
        results.forEach(r => { if (r.ok) correctByLevel[r.level]++; });
        const totalOk = results.filter(r => r.ok).length;

        let recommended = 'A1';
        if (totalOk >= 9 && correctByLevel.C1 >= 1) recommended = 'C1';
        else if (totalOk >= 7 && correctByLevel.B2 >= 1) recommended = 'B2';
        else if (totalOk >= 5 && correctByLevel.B1 >= 1) recommended = 'B1';
        else if (totalOk >= 3) recommended = 'A2';

        return { recommended, totalOk, correctByLevel };
      }

      function draw() {
        if (!body) return;
        if (idx >= PLACEMENT_QUESTIONS.length) {
          const { recommended, totalOk } = computeLevel();
          localStorage.setItem('app_cefr_level', recommended);
          if (typeof playVictoryFanfare === 'function') playVictoryFanfare();
          if (totalOk >= 6 && typeof fireConfetti === 'function') fireConfetti();

          body.innerHTML = `
            <div class="text-center py-5 space-y-4">
              <div class="w-16 h-16 rounded-3xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center text-2xl font-black mx-auto">
                ${recommended}
              </div>
              <div>
                <h4 class="text-xl font-black text-slate-900">Niveau recommandé : ${recommended}</h4>
                <p class="text-xs text-slate-500 font-medium mt-1">Score au diagnostic : ${totalOk} / ${PLACEMENT_QUESTIONS.length}</p>
              </div>
              <p class="text-xs text-slate-600 max-w-md mx-auto">
                Vous pouvez filtrer automatiquement le tableau de bord sur les leçons adaptées à votre niveau <b>${recommended}</b>.
              </p>
              <div class="flex items-center justify-center gap-3 pt-2">
                <button id="btnApplyPlacement" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold uppercase cursor-pointer shadow-sm">
                  Appliquer le niveau ${recommended}
                </button>
                <button id="btnRetakePlacement" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase cursor-pointer">
                  Recommencer
                </button>
              </div>
            </div>
          `;

          el('btnApplyPlacement')?.addEventListener('click', () => {
            if (typeof setLevelFilter === 'function') {
              const filterTarget = recommended === 'C1' ? 'B2' : recommended;
              setLevelFilter(filterTarget);
            }
            const levelBadge = el('dashLevelBadge');
            if (levelBadge) levelBadge.textContent = `${recommended} • RECOMMANDÉ`;
            modal?.classList.add('hidden');
            el('themesGrid')?.scrollIntoView({ behavior: 'smooth' });
          });

          el('btnRetakePlacement')?.addEventListener('click', startPlacement);
          return;
        }

        const item = PLACEMENT_QUESTIONS[idx];
        const pct = Math.round(((idx + 1) / PLACEMENT_QUESTIONS.length) * 100);

        body.innerHTML = `
          <div class="space-y-4 py-2">
            <div class="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Question ${idx + 1} / ${PLACEMENT_QUESTIONS.length}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">Palier ${item.level}</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div class="h-full bg-indigo-600 transition-all" style="width: ${pct}%"></div>
            </div>
            <p class="text-base font-black text-slate-900 pt-1">${escapeHtml(item.q)}</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${item.opts.map(opt => `
                <button class="place-opt-btn text-left p-3.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 font-bold text-sm text-slate-800 transition-all cursor-pointer">
                  ${escapeHtml(opt)}
                </button>
              `).join('')}
            </div>
          </div>
        `;

        body.querySelectorAll('.place-opt-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            if (typeof playClickSound === 'function') playClickSound();
            const ok = btn.textContent.trim() === item.a;
            results.push({ level: item.level, ok });
            idx++;
            draw();
          });
        });
      }

      draw();
    }

    el('btnOpenPlacement')?.addEventListener('click', () => {
      if (typeof playClickSound === 'function') playClickSound();
      startPlacement();
      modal?.classList.remove('hidden');
    });

    el('btnClosePlacement')?.addEventListener('click', () => {
      if (typeof playClickSound === 'function') playClickSound();
      modal?.classList.add('hidden');
    });
  }

  setupPronunciationChecker();
  setupSentenceCoach();
  setupPlacementTest();
})();
