/**
 * js/teacher.js — Teacher Dashboard Controller
 * Manages Overview, Students Table, Student Detail (General Analysis + Charts + PDF + Notes),
 * Classes Management, CSV Reports, and Settings.
 */
(function () {
  const USER_KEY = 'baamboozle_user';
  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch (_) {
    currentUser = null;
  }

  if (!currentUser || !currentUser.token || (currentUser.role !== 'teacher' && currentUser.role !== 'admin')) {
    window.location.replace('login.html');
    return;
  }

  const state = {
    view: 'overview',
    classId: '',
    period: 30,
    search: '',
    level: 'ALL',
    sort: 'score_desc',
    page: 1,
    pageSize: 10,
    classes: [],
    selectedStudentId: null,
    charts: {}
  };

  const $ = (id) => document.getElementById(id);

  function getTeacherLang() {
    return localStorage.getItem('teacher_lang') || 'en';
  }

  function tt(key) {
    const lang = getTeacherLang();
    const dict = (window.TRANSLATIONS && window.TRANSLATIONS[lang]) || {};
    return dict[key] !== undefined ? dict[key] : key;
  }

  function applyTeacherLang() {
    const lang = getTeacherLang();
    if (typeof setLanguage === 'function') setLanguage(lang);
    const search = $('teacherSearchInput');
    if (search) search.placeholder = tt('teacher.searchPh');
    const period = $('teacherPeriodSelect');
    if (period && period.options.length >= 3) {
      period.options[0].textContent = tt('teacher.days7');
      period.options[1].textContent = tt('teacher.days30');
      period.options[2].textContent = tt('teacher.days90');
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showError(msg) {
    const banner = $('teacherErrorBanner');
    const txt = $('teacherErrorText');
    if (banner && txt) {
      txt.textContent = msg;
      banner.classList.remove('hidden');
    }
  }

  async function apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}), Authorization: `Bearer ${currentUser.token}` };
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      localStorage.removeItem(USER_KEY);
      window.location.replace('login.html');
      throw new Error('Session expired');
    }
    if (res.status === 403) {
      window.location.replace('index.html');
      throw new Error('Access denied');
    }
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();
    if (!res.ok) throw new Error((data && data.error) || 'API Error');
    return data;
  }

  function destroyCharts() {
    Object.values(state.charts).forEach(ch => { if (ch && typeof ch.destroy === 'function') ch.destroy(); });
    state.charts = {};
  }

  function renderSkeleton() {
    const main = $('teacherMain');
    if (!main) return;
    main.innerHTML = `
      <div class="grid grid-cols-2 lg:grid-cols-6 gap-4 animate-pulse">
        ${Array(6).fill('<div class="h-24 rounded-2xl bg-white border border-slate-200 p-4"><div class="h-3 w-16 bg-slate-200 rounded mb-3"></div><div class="h-6 w-12 bg-slate-200 rounded"></div></div>').join('')}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
        <div class="h-64 rounded-2xl bg-white border border-slate-200"></div>
        <div class="h-64 rounded-2xl bg-white border border-slate-200"></div>
      </div>
    `;
  }

  function statusBadge(status) {
    if (status === 'active') return `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">${tt('teacher.statusOk')}</span>`;
    if (status === 'at_risk') return `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">${tt('teacher.statusHelp')}</span>`;
    return `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">${tt('teacher.statusCrit')}</span>`;
  }

  function buildSparklineSvg(points) {
    if (!points || points.length < 2) return '<span class="text-[10px] text-slate-400">—</span>';
    const w = 64, h = 22;
    const coords = points.map((v, i) => {
      const x = Math.round((i / (points.length - 1)) * (w - 4)) + 2;
      const y = Math.round(h - 2 - ((Math.max(0, Math.min(100, v)) / 100) * (h - 4)));
      return `${x},${y}`;
    }).join(' ');
    return `<svg width="${w}" height="${h}" class="inline-block"><polyline fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${coords}" /></svg>`;
  }

  function formatDate(d) {
    if (!d) return 'Jamais';
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  }

  function heatColor(val) {
    if (val === undefined || val === null) return 'bg-slate-100 text-slate-400';
    if (val >= 80) return 'bg-emerald-100 text-emerald-800';
    if (val >= 60) return 'bg-amber-100 text-amber-800';
    return 'bg-rose-100 text-rose-800';
  }

  // ------------------------------------------------------------------
  // VIEW 1: OVERVIEW (Matching reference 2-column layout)
  // ------------------------------------------------------------------
  async function renderOverview() {
    renderSkeleton();
    destroyCharts();
    try {
      const lang = getTeacherLang();
      const [data, studentsList] = await Promise.all([
        apiFetch(`/api/teacher/overview?classId=${encodeURIComponent(state.classId)}&period=${state.period}&lang=${lang}`),
        apiFetch(`/api/teacher/students?classId=${encodeURIComponent(state.classId)}&sort=accuracy_asc`)
      ]);
      const main = $('teacherMain');
      const k = data.kpis;
      const topPriority = studentsList.slice(0, 6);
      const weakTop4 = (data.topWeakSkills || []).slice(0, 4);

      main.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          <!-- LEFT COLUMN (8 cols): 4 KPIs + Student Monitoring Table -->
          <div class="lg:col-span-8 space-y-6">

            <!-- 4 KPI Cards -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
                <div class="flex items-center justify-between text-slate-400 mb-2">
                  <span class="text-xs font-bold text-slate-500">${tt('teacher.kpiStudents')}</span>
                  <i class="fa-solid fa-users text-sm text-blue-600"></i>
                </div>
                <p class="text-2xl sm:text-3xl font-black font-display text-slate-900">${k.totalStudents}</p>
                <p class="text-[11px] text-slate-400 font-medium mt-0.5">${tt('teacher.kpiStudentsSub')}</p>
              </div>

              <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
                <div class="flex items-center justify-between text-slate-400 mb-2">
                  <span class="text-xs font-bold text-slate-500">${tt('teacher.kpiActive')}</span>
                  <i class="fa-solid fa-globe text-sm text-blue-600"></i>
                </div>
                <p class="text-2xl sm:text-3xl font-black font-display text-slate-900">${k.activeStudents7d}</p>
                <p class="text-[11px] text-slate-400 font-medium mt-0.5">${k.totalAnswered} ${tt('teacher.kpiAnswers')}</p>
              </div>

              <div class="bg-rose-50/70 rounded-2xl p-4 sm:p-5 border border-rose-200/80 shadow-2xs">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-bold text-rose-700">${tt('teacher.kpiRisk')}</span>
                  <i class="fa-solid fa-triangle-exclamation text-sm text-rose-500"></i>
                </div>
                <p class="text-2xl sm:text-3xl font-black font-display text-rose-600">${k.atRiskCount}</p>
                <p class="text-[11px] text-rose-600/90 font-semibold mt-0.5">${tt('teacher.kpiRiskSub')}</p>
              </div>

              <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
                <div class="flex items-center justify-between text-slate-400 mb-2">
                  <span class="text-xs font-bold text-slate-500">${tt('teacher.kpiAcc')}</span>
                  <i class="fa-solid fa-arrow-trend-up text-sm text-blue-600"></i>
                </div>
                <p class="text-2xl sm:text-3xl font-black font-display text-slate-900">${k.avgAccuracy}%</p>
                <p class="text-[11px] text-slate-400 font-medium mt-0.5">${tt('teacher.kpiStreak')} ${k.avgStreak}d</p>
              </div>
            </div>

            <!-- Main Table -->
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs">
              <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 class="text-base sm:text-lg font-black font-display text-slate-900">${tt('teacher.tableTitle')}</h2>
                  <p class="text-xs text-slate-400 font-medium mt-0.5">${tt('teacher.tableSub')}</p>
                </div>
                <button id="btnOverviewSeeAll" class="px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 hover:text-blue-700 cursor-pointer inline-flex items-center gap-2 transition-all">
                  <i class="fa-solid fa-users text-xs text-blue-600"></i>
                  <span>${tt('teacher.seeAll')} (${studentsList.length})</span>
                </button>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                  <thead class="border-b border-slate-100 text-slate-400 font-bold text-[11px]">
                    <tr>
                      <th class="py-3 pr-3">${tt('teacher.colStudent')}</th>
                      <th class="py-3 px-2">${tt('teacher.colLevel')}</th>
                      <th class="py-3 px-2">${tt('teacher.colStatus')}</th>
                      <th class="py-3 px-2">${tt('teacher.colLast')}</th>
                      <th class="py-3 px-2">${tt('teacher.colAcc')}</th>
                      <th class="py-3 pl-2 text-right">${tt('teacher.colActions')}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${topPriority.map(s => `
                      <tr class="hover:bg-slate-50/80 transition-colors">
                        <td class="py-3.5 pr-3">
                          <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-black text-xs flex items-center justify-center flex-shrink-0">${escapeHtml(s.username.slice(0, 2).toUpperCase())}</div>
                            <div class="min-w-0">
                              <p class="font-bold text-slate-900 truncate">${escapeHtml(s.username)}</p>
                              <p class="text-[11px] text-slate-400 truncate">${s.total_score} XP</p>
                            </div>
                          </div>
                        </td>
                        <td class="py-3.5 px-2 font-bold text-slate-700">${s.level}</td>
                        <td class="py-3.5 px-2">${statusBadge(s.status)}</td>
                        <td class="py-3.5 px-2 text-slate-500 font-medium whitespace-nowrap">${formatDate(s.last_active_at)}</td>
                        <td class="py-3.5 px-2">
                          <div class="flex items-center gap-2">
                            <div class="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div class="h-full rounded-full ${s.accuracy >= 75 ? 'bg-emerald-500' : (s.accuracy >= 55 ? 'bg-blue-600' : 'bg-rose-500')}" style="width:${s.accuracy}%"></div>
                            </div>
                            <span class="font-mono font-bold text-slate-700">${s.accuracy}%</span>
                          </div>
                        </td>
                        <td class="py-3.5 pl-2 text-right">
                          <button class="open-student-link px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-slate-700 hover:text-blue-700 font-bold text-[11px] cursor-pointer transition-all" data-id="${s.id}">
                            ${tt('teacher.viewCard')}
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN (4 cols): Common Obstacles Analysis -->
          <div class="lg:col-span-4 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-2xs space-y-5">
            <div>
              <h3 class="text-base font-black font-display text-slate-900">${tt('teacher.obstacles')}</h3>
              <p class="text-xs text-slate-400 font-medium">${tt('teacher.obstaclesSub')}</p>
            </div>

            <div class="h-44 flex items-center justify-center">
              <canvas id="chartObstaclesDoughnut"></canvas>
            </div>

            <div class="space-y-3">
              ${weakTop4.length === 0 ? '<p class="text-xs text-slate-400">Aucune lacune détectée.</p>' : weakTop4.map((w, i) => `
                <div>
                  <div class="flex justify-between text-xs font-bold mb-1">
                    <span class="text-slate-700">${i + 1}. ${escapeHtml(w.label)}</span>
                    <span class="font-mono text-blue-700">${w.accuracy}%</span>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div class="h-full bg-blue-600 rounded-full" style="width:${w.accuracy}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>

            <!-- Priority Students -->
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <h4 class="text-xs font-black text-slate-800">${tt('teacher.priorityStu')}</h4>
              <div class="flex flex-wrap gap-1.5">
                ${(data.alerts || []).slice(0, 4).map(a => `
                  <button class="open-student-link px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-blue-300 text-[11px] font-bold text-slate-700 cursor-pointer" data-id="${a.studentId}">
                    ${escapeHtml(a.username)}
                  </button>
                `).join('') || '<span class="text-xs text-emerald-600 font-semibold">—</span>'}
              </div>
            </div>

            <!-- Suggested Recommendations -->
            <div class="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-2">
              <h4 class="text-xs font-black text-blue-900">${tt('teacher.recoTitle')}</h4>
              <ul class="text-xs text-slate-700 space-y-1.5 list-disc pl-4 font-medium">
                ${weakTop4[0] ? `<li><b>${escapeHtml(weakTop4[0].label)}</b> (${weakTop4[0].accuracy}%)</li>` : '<li>Keep up the current pace.</li>'}
                ${data.topMistakes[0] ? `<li>« ${escapeHtml(data.topMistakes[0].question_text.slice(0, 55))}... »</li>` : ''}
              </ul>
            </div>

            <!-- Interlanguage L1->L2 Research Breakdown -->
            <div class="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
              <h4 class="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <i class="fa-solid fa-microscope text-blue-600"></i>
                <span>${tt('teacher.interlang')}</span>
              </h4>
              ${(data.interlanguageStats || []).length === 0 ? '<p class="text-xs text-slate-400">Aucune donnée.</p>' : data.interlanguageStats.map(il => `
                <div>
                  <div class="flex justify-between text-[11px] font-bold mb-1">
                    <span class="text-slate-700">${escapeHtml(il.label)}</span>
                    <span class="font-mono text-blue-700">${il.pct}% (${il.count})</span>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div class="h-full bg-blue-600 rounded-full" style="width:${il.pct}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

        </div>
      `;

      main.querySelectorAll('.open-student-link').forEach(btn => {
        btn.addEventListener('click', () => openStudentDetail(btn.dataset.id));
      });
      $('btnOverviewSeeAll')?.addEventListener('click', () => setActiveView('students'));

      // Render Blue/Teal Doughnut Chart
      const ctxDoughnut = $('chartObstaclesDoughnut')?.getContext('2d');
      if (ctxDoughnut && window.Chart && weakTop4.length > 0) {
        state.charts.doughnut = new Chart(ctxDoughnut, {
          type: 'doughnut',
          data: {
            labels: weakTop4.map(w => w.label),
            datasets: [{
              data: weakTop4.map(w => Math.max(10, 100 - w.accuracy)),
              backgroundColor: ['#1E3A8A', '#2563EB', '#0284C7', '#06B6D4'],
              borderWidth: 2,
              borderColor: '#FFFFFF'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: { legend: { display: false } }
          }
        });
      }
    } catch (err) {
      showError(err.message);
    }
  }

  // ------------------------------------------------------------------
  // VIEW 2: STUDENTS LIST
  // ------------------------------------------------------------------
  async function renderStudentsList() {
    renderSkeleton();
    destroyCharts();
    try {
      const url = `/api/teacher/students?classId=${encodeURIComponent(state.classId)}&search=${encodeURIComponent(state.search)}&level=${encodeURIComponent(state.level)}&sort=${encodeURIComponent(state.sort)}`;
      const list = await apiFetch(url);
      const totalPages = Math.max(1, Math.ceil(list.length / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      const paged = list.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

      const main = $('teacherMain');
      main.innerHTML = `
        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-lg font-black font-display text-slate-900">Liste des étudiants (${list.length})</h2>
              <p class="text-xs text-slate-500">Cliquez sur un étudiant pour ouvrir sa fiche d'analyse détaillée.</p>
            </div>
            <div class="flex items-center gap-2">
              <select id="stuLevelFilter" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
                <option value="ALL" ${state.level === 'ALL' ? 'selected' : ''}>Tous niveaux</option>
                ${['A1', 'A2', 'B1', 'B2', 'C1'].map(l => `<option value="${l}" ${state.level === l ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
              <select id="stuSortSelect" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
                <option value="score_desc" ${state.sort === 'score_desc' ? 'selected' : ''}>Score décroissant</option>
                <option value="accuracy_desc" ${state.sort === 'accuracy_desc' ? 'selected' : ''}>Précision décroissante</option>
                <option value="accuracy_asc" ${state.sort === 'accuracy_asc' ? 'selected' : ''}>Précision croissante</option>
                <option value="recent" ${state.sort === 'recent' ? 'selected' : ''}>Activité récente</option>
                <option value="name_asc" ${state.sort === 'name_asc' ? 'selected' : ''}>Nom (A-Z)</option>
              </select>
            </div>
          </div>

          ${paged.length === 0 ? '<p class="text-sm text-slate-400 py-8 text-center">Aucun étudiant trouvé avec ces critères.</p>' : `
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <tr>
                    <th class="py-3 pr-4">Étudiant</th>
                    <th class="py-3 px-3">Niveau</th>
                    <th class="py-3 px-3">Progression</th>
                    <th class="py-3 px-3">Précision (7j)</th>
                    <th class="py-3 px-3">Score</th>
                    <th class="py-3 px-3">Dernière activité</th>
                    <th class="py-3 pl-3 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${paged.map(s => `
                    <tr class="hover:bg-slate-50 cursor-pointer student-row" data-id="${s.id}">
                      <td class="py-3 pr-4">
                        <div class="flex items-center gap-2.5">
                          <div class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 font-black flex items-center justify-center">${escapeHtml(s.username.slice(0, 2).toUpperCase())}</div>
                          <div>
                            <p class="font-black text-slate-900">${escapeHtml(s.username)}</p>
                            <p class="text-[11px] text-slate-400">${escapeHtml(s.email)}</p>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-3"><span class="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-black">${s.level}</span></td>
                      <td class="py-3 px-3 w-36">
                        <div class="flex items-center gap-2">
                          <div class="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full bg-indigo-600 rounded-full" style="width:${s.progressPct}%"></div></div>
                          <span class="font-mono font-bold text-slate-500">${s.progressPct}%</span>
                        </div>
                      </td>
                      <td class="py-3 px-3 whitespace-nowrap">
                        <span class="font-mono font-black text-slate-800 mr-2">${s.accuracy}%</span>
                        ${buildSparklineSvg(s.sparkline)}
                      </td>
                      <td class="py-3 px-3 font-mono font-bold text-slate-800">${s.total_score} XP</td>
                      <td class="py-3 px-3 text-slate-500 font-medium">${formatDate(s.last_active_at)}</td>
                      <td class="py-3 pl-3 text-right">${statusBadge(s.status)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div class="flex items-center justify-between pt-2 text-xs text-slate-500">
              <span>Page ${state.page} / ${totalPages}</span>
              <div class="flex gap-2">
                <button id="btnPagePrev" class="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40 cursor-pointer" ${state.page <= 1 ? 'disabled' : ''}>Précédent</button>
                <button id="btnPageNext" class="px-3 py-1.5 rounded-lg border border-slate-200 font-bold disabled:opacity-40 cursor-pointer" ${state.page >= totalPages ? 'disabled' : ''}>Suivant</button>
              </div>
            </div>
          `}
        </div>
      `;

      $('stuLevelFilter')?.addEventListener('change', (e) => { state.level = e.target.value; state.page = 1; renderStudentsList(); });
      $('stuSortSelect')?.addEventListener('change', (e) => { state.sort = e.target.value; state.page = 1; renderStudentsList(); });
      $('btnPagePrev')?.addEventListener('click', () => { state.page--; renderStudentsList(); });
      $('btnPageNext')?.addEventListener('click', () => { state.page++; renderStudentsList(); });
      main.querySelectorAll('.student-row').forEach(r => r.addEventListener('click', () => openStudentDetail(r.dataset.id)));
    } catch (err) {
      showError(err.message);
    }
  }

  // ------------------------------------------------------------------
  // VIEW 3: STUDENT DETAIL (GENERAL ANALYSIS + CHARTS + PDF + NOTES)
  // ------------------------------------------------------------------
  async function openStudentDetail(studentId) {
    state.selectedStudentId = studentId;
    renderSkeleton();
    destroyCharts();
    try {
      const data = await apiFetch(`/api/teacher/students/${studentId}`);
      const s = data.student;
      const a = data.analysis;
      const main = $('teacherMain');

      main.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-3 no-print">
          <button id="btnBackStudents" class="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer inline-flex items-center gap-2">
            <i class="fa-solid fa-arrow-left"></i> Retour aux étudiants
          </button>
          <button id="btnPrintStudentPdf" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-2">
            <i class="fa-solid fa-file-pdf"></i> Exporter la fiche en PDF
          </button>
        </div>

        <!-- Student Header -->
        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4 print-break-inside-avoid">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-indigo-600 text-white font-black text-xl flex items-center justify-center">${escapeHtml(s.username.slice(0, 2).toUpperCase())}</div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-xl font-black font-display text-slate-900">${escapeHtml(s.username)}</h2>
                <span class="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 font-black text-xs border border-indigo-200">Niveau ${s.estimatedLevel}</span>
              </div>
              <p class="text-xs text-slate-500">${escapeHtml(s.email)}</p>
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div><span class="text-[10px] font-bold text-slate-400 uppercase block">Score total</span><span class="text-base font-black text-slate-900">${s.total_score} XP</span></div>
            <div><span class="text-[10px] font-bold text-slate-400 uppercase block">Précision</span><span class="text-base font-black text-indigo-600">${s.overallAccuracy}%</span></div>
            <div><span class="text-[10px] font-bold text-slate-400 uppercase block">Temps actif</span><span class="text-base font-black text-slate-900">${s.totalTimeMinutes} min</span></div>
            <div><span class="text-[10px] font-bold text-slate-400 uppercase block">Jours actifs (30j)</span><span class="text-base font-black text-emerald-600">${s.activeDays}j</span></div>
          </div>
        </div>

        <!-- Automatic General Analysis -->
        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-3 print-break-inside-avoid">
          <h3 class="text-sm font-black text-slate-900 flex items-center gap-2"><i class="fa-solid fa-stethoscope text-indigo-600"></i> Analyse générale automatique</h3>
          <p class="text-sm font-semibold text-slate-700">${escapeHtml(a.summary)}</p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
              <span class="font-black text-emerald-800 block mb-1">Points forts (≥ 80%)</span>
              <p class="text-emerald-900 font-medium">${a.strengths.length > 0 ? a.strengths.map(escapeHtml).join(', ') : 'Pas encore de compétence ≥ 80%.'}</p>
            </div>
            <div class="p-3 rounded-xl bg-rose-50/70 border border-rose-200">
              <span class="font-black text-rose-800 block mb-1">Lacunes prioritaires (&lt; 60%, ≥ 5 rép.)</span>
              <p class="text-rose-900 font-medium">${a.weaknesses.length > 0 ? a.weaknesses.map(w => `${escapeHtml(w.label)} (${w.accuracy}%)`).join(', ') : 'Aucune lacune critique détectée.'}</p>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span class="font-black text-slate-800 block mb-1">Nature des fautes & Rythme</span>
              <p class="text-slate-600">${escapeHtml(a.errorNature)}</p>
              <p class="text-slate-600 mt-1">${escapeHtml(a.paceNote)}</p>
            </div>
            <div class="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200">
              <span class="font-black text-indigo-900 block mb-1">Régularité & Recommandations</span>
              <p class="text-indigo-900">${escapeHtml(a.regularityNote)}</p>
              <p class="text-indigo-900 mt-1">Niveau suggéré : <b>${data.recommendations.suggestedLevel}</b>${data.recommendations.themesToReview.length > 0 ? ' • Thèmes : ' + data.recommendations.themesToReview.map(t => escapeHtml(t.title)).join(', ') : ''}</p>
            </div>
          </div>
          ${(data.interlanguageProfile || []).length > 0 ? `
            <div class="pt-2 border-t border-slate-100">
              <span class="text-xs font-black text-slate-800 block mb-2"><i class="fa-solid fa-microscope text-blue-600 mr-1.5"></i>Profil d'Interlangue (Mécanismes cognitifs L1 → L2)</span>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                ${data.interlanguageProfile.map(il => `
                  <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                    <span class="font-bold text-slate-700">${escapeHtml(il.label)}</span>
                    <span class="font-mono font-black text-blue-700">${il.pct}% (${il.count})</span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Radar + Weekly Curve -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 print-break-inside-avoid">
          <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
            <h3 class="text-sm font-black text-slate-900 mb-3">Maîtrise par compétence</h3>
            <div class="h-64"><canvas id="chartStudentRadar"></canvas></div>
          </div>
          <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
            <h3 class="text-sm font-black text-slate-900 mb-3">Progression hebdomadaire (%)</h3>
            <div class="h-64"><canvas id="chartStudentWeekly"></canvas></div>
          </div>
        </div>

        <!-- Missed Questions + Teacher Notes -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
            <h3 class="text-sm font-black text-slate-900 mb-3">Questions les plus ratées</h3>
            <div class="space-y-3">
              ${data.missedQuestions.length === 0 ? '<p class="text-xs text-slate-400">Aucune erreur enregistrée.</p>' : data.missedQuestions.map(m => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div class="flex justify-between gap-2">
                    <span class="font-bold text-slate-900">${escapeHtml(m.question_text)}</span>
                    <span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold whitespace-nowrap">${m.miss_count}×</span>
                  </div>
                  <p class="text-rose-700">Donné : "${escapeHtml(m.last_user_answer || '—')}" • Attendu : <b class="text-emerald-700">"${escapeHtml(m.correct_answer)}"</b></p>
                  ${m.explanation ? `<p class="text-slate-500 italic">${escapeHtml(m.explanation)}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-4">
            <h3 class="text-sm font-black text-slate-900">Notes du professeur</h3>
            <div class="space-y-2 no-print">
              <textarea id="teacherNoteInput" rows="3" class="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium outline-none focus:border-indigo-500" placeholder="Ajouter une observation pédagogique..."></textarea>
              <button id="btnSaveTeacherNote" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase cursor-pointer">Enregistrer la note</button>
            </div>
            <div class="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
              ${data.notes.length === 0 ? '<p class="text-xs text-slate-400">Aucune note pour cet étudiant.</p>' : data.notes.map(n => `
                <div class="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 text-xs">
                  <p class="text-slate-800 font-medium">${escapeHtml(n.note)}</p>
                  <p class="text-[10px] text-slate-400 mt-1">${escapeHtml(n.teacher_name)} • ${formatDate(n.created_at)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      $('btnBackStudents')?.addEventListener('click', () => setActiveView('students'));
      $('btnPrintStudentPdf')?.addEventListener('click', () => window.print());
      $('btnSaveTeacherNote')?.addEventListener('click', async () => {
        const note = ($('teacherNoteInput')?.value || '').trim();
        if (!note) return;
        try {
          await apiFetch(`/api/teacher/students/${studentId}/notes`, { method: 'POST', body: JSON.stringify({ note }) });
          openStudentDetail(studentId);
        } catch (err) {
          showError(err.message);
        }
      });

      const ctxRadar = $('chartStudentRadar')?.getContext('2d');
      if (ctxRadar && window.Chart && data.skills.length > 0) {
        state.charts.radar = new Chart(ctxRadar, {
          type: 'radar',
          data: {
            labels: data.skills.map(sk => sk.label),
            datasets: [{ label: 'Précision (%)', data: data.skills.map(sk => sk.accuracy), borderColor: '#2563EB', backgroundColor: 'rgba(37,99,235,0.16)' }]
          },
          options: { responsive: true, maintainAspectRatio: false, scales: { r: { min: 0, max: 100 } } }
        });
      }

      const ctxWeekly = $('chartStudentWeekly')?.getContext('2d');
      if (ctxWeekly && window.Chart) {
        state.charts.weekly = new Chart(ctxWeekly, {
          type: 'line',
          data: {
            labels: data.weeklyProgression.map(w => w.week),
            datasets: [{ label: 'Précision (%)', data: data.weeklyProgression.map(w => w.accuracy), borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.1)', fill: true, tension: 0.3 }]
          },
          options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }
        });
      }
    } catch (err) {
      showError(err.message);
    }
  }

  // ------------------------------------------------------------------
  // VIEW 4: CLASSES
  // ------------------------------------------------------------------
  async function renderClasses() {
    renderSkeleton();
    destroyCharts();
    try {
      state.classes = await apiFetch('/api/teacher/classes');
      const main = $('teacherMain');
      main.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-4">
            <h3 class="text-sm font-black text-slate-900">Créer une nouvelle classe</h3>
            <div class="flex gap-2">
              <input id="newClassName" type="text" placeholder="Ex: Licence 2 — Groupe B" class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-indigo-500">
              <button id="btnCreateClass" class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">Créer</button>
            </div>
            <hr class="border-slate-100">
            <h3 class="text-sm font-black text-slate-900">Ajouter un étudiant à une classe</h3>
            <select id="addStuClassId" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
              ${state.classes.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}
            </select>
            <div class="flex gap-2">
              <input id="addStuIdentifier" type="text" placeholder="Email ou username étudiant" class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-indigo-500">
              <button id="btnAddStudentToClass" class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">Ajouter</button>
            </div>
            <p id="classActionMsg" class="text-xs font-semibold text-emerald-600 hidden"></p>
          </div>

          <div class="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-3">
            <h3 class="text-sm font-black text-slate-900">Mes classes (${state.classes.length})</h3>
            ${state.classes.map(c => `
              <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p class="text-sm font-black text-slate-900">${escapeHtml(c.name)}</p>
                  <p class="text-xs text-slate-500">${c.student_count} étudiant(s) inscrit(s)</p>
                </div>
                <button class="select-class-btn px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-indigo-600 hover:bg-indigo-50 cursor-pointer" data-id="${c.id}">Voir</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      $('btnCreateClass')?.addEventListener('click', async () => {
        const name = ($('newClassName')?.value || '').trim();
        if (!name) return;
        try {
          await apiFetch('/api/teacher/classes', { method: 'POST', body: JSON.stringify({ name }) });
          await loadClassesDropdown();
          renderClasses();
        } catch (err) { showError(err.message); }
      });

      $('btnAddStudentToClass')?.addEventListener('click', async () => {
        const cid = $('addStuClassId')?.value;
        const identifier = ($('addStuIdentifier')?.value || '').trim();
        if (!cid || !identifier) return;
        try {
          await apiFetch(`/api/teacher/classes/${cid}/students`, { method: 'POST', body: JSON.stringify({ identifier }) });
          await loadClassesDropdown();
          renderClasses();
        } catch (err) { showError(err.message); }
      });

      main.querySelectorAll('.select-class-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.classId = btn.dataset.id;
          if ($('teacherClassSelect')) $('teacherClassSelect').value = state.classId;
          setActiveView('students');
        });
      });
    } catch (err) {
      showError(err.message);
    }
  }

  // ------------------------------------------------------------------
  // VIEW 5 & 6: REPORTS & SETTINGS
  // ------------------------------------------------------------------
  function renderReports() {
    destroyCharts();
    $('teacherMain').innerHTML = `
      <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs max-w-xl space-y-4">
        <h2 class="text-lg font-black font-display text-slate-900">Export des rapports</h2>
        <p class="text-xs text-slate-500">Téléchargez la liste complète des étudiants (scores, précision, niveau CECRL estimé, dernière activité) au format CSV compatible Excel.</p>
        <button id="btnDownloadCsv" class="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold uppercase cursor-pointer inline-flex items-center gap-2">
          <i class="fa-solid fa-download"></i> Télécharger le rapport CSV
        </button>
      </div>
    `;
    $('btnDownloadCsv')?.addEventListener('click', async () => {
      try {
        const csv = await apiFetch(`/api/teacher/export?classId=${encodeURIComponent(state.classId)}&format=csv`);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'students_report.csv';
        a.click();
        URL.revokeObjectURL(url);
      } catch (err) { showError(err.message); }
    });
  }

  function renderSettings() {
    destroyCharts();
    $('teacherMain').innerHTML = `
      <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs max-w-xl space-y-4">
        <h2 class="text-lg font-black font-display text-slate-900">Paramètres du compte professeur</h2>
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
          <p><b>Utilisateur :</b> ${escapeHtml(currentUser.username)}</p>
          <p><b>Email :</b> ${escapeHtml(currentUser.email || '—')}</p>
          <p><b>Rôle :</b> ${escapeHtml(currentUser.role)}</p>
        </div>
        <a href="index.html" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
          <i class="fa-solid fa-graduation-cap"></i> Ouvrir l'interface étudiant
        </a>
      </div>
    `;
  }

  function setActiveView(view) {
    state.view = view;
    document.querySelectorAll('.teacher-nav-btn').forEach(btn => {
      const active = btn.dataset.view === view;
      btn.className = active
        ? 'teacher-nav-btn py-3 text-xs font-bold border-b-2 border-blue-600 text-blue-700 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer'
        : 'teacher-nav-btn py-3 text-xs font-semibold border-b-2 border-transparent text-slate-500 hover:text-slate-800 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer';
    });
    if (view === 'overview') renderOverview();
    else if (view === 'students') renderStudentsList();
    else if (view === 'classes') renderClasses();
    else if (view === 'reports') renderReports();
    else if (view === 'settings') renderSettings();
  }

  async function loadClassesDropdown() {
    try {
      state.classes = await apiFetch('/api/teacher/classes');
      const sel = $('teacherClassSelect');
      if (sel) {
        sel.innerHTML = `<option value="">${tt('teacher.allClasses')}</option>` +
          state.classes.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${c.student_count})</option>`).join('');
        sel.value = state.classId;
      }
    } catch (err) {
      showError(err.message);
    }
  }

  function init() {
    if ($('sidebarTeacherName')) $('sidebarTeacherName').textContent = currentUser.username;
    if ($('sidebarTeacherAvatar')) $('sidebarTeacherAvatar').textContent = currentUser.username.slice(0, 2).toUpperCase();

    document.querySelectorAll('.teacher-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $('teacherSidebar')?.classList.add('-translate-x-full');
        setActiveView(btn.dataset.view);
      });
    });

    $('btnOpenSidebar')?.addEventListener('click', () => $('teacherSidebar')?.classList.remove('-translate-x-full'));
    $('btnCloseSidebar')?.addEventListener('click', () => $('teacherSidebar')?.classList.add('-translate-x-full'));

    $('teacherClassSelect')?.addEventListener('change', (e) => { state.classId = e.target.value; setActiveView(state.view); });
    $('teacherPeriodSelect')?.addEventListener('change', (e) => { state.period = Number(e.target.value); setActiveView(state.view); });

    let searchTimer = null;
    $('teacherSearchInput')?.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = e.target.value.trim();
        state.page = 1;
        setActiveView('students');
      }, 250);
    });

    $('btnTeacherLang')?.addEventListener('click', () => {
      const cur = getTeacherLang();
      const next = cur === 'en' ? 'fr' : 'en';
      localStorage.setItem('teacher_lang', next);
      applyTeacherLang();
      loadClassesDropdown().then(() => setActiveView(state.view));
    });

    $('btnTeacherLogout')?.addEventListener('click', () => {
      localStorage.removeItem(USER_KEY);
      window.location.replace('login.html');
    });

    applyTeacherLang();
    loadClassesDropdown().then(() => setActiveView('overview'));
  }

  init();
})();
