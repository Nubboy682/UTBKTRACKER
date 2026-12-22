// Dashboard Component: Real-Time Countdown, PTN Wishlist, 120-Day Roadmap, Daily Target/Streak+RestDay, Adaptive Missions, 7-Subtest Readiness
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;
  var useEffect = React.useEffect;

  UTBK.Dashboard = function Dashboard(props) {
    var userData = props.userData;
    var streakInfo = props.streakInfo;
    var dueVaultItems = props.dueVaultItems;
    var onLogSubtestQuestions = props.onLogSubtestQuestions;
    var onToggleRestDay = props.onToggleRestDay;
    var onNavigate = props.onNavigate;
    var onJumpPractice = props.onJumpPractice;
    var onOpenSettings = props.onOpenSettings;
    var Icons = UTBK.Icons;

    var nowState = useState(Date.now());
    var nowMs = nowState[0];
    var setNowMs = nowState[1];

    var showFormulaState = useState(false);
    var showFormula = showFormulaState[0];
    var setShowFormula = showFormulaState[1];

    useEffect(function () {
      var timer = setInterval(function () {
        setNowMs(Date.now());
      }, 1000);
      return function () { clearInterval(timer); };
    }, []);

    var todayKey = UTBK.toDateKey();
    var todayLog = (userData.dailyLogs && userData.dailyLogs[todayKey]) || { bySubtest: {}, totalDone: 0, focusMinutes: 0 };
    var todayJournal = userData.journalEntries && userData.journalEntries[todayKey];
    var todayMoodObj = todayJournal && UTBK.MOODS.find(function (m) { return m.id === todayJournal.mood; });

    var startDate = (userData.settings && userData.settings.startDate) || UTBK.DEFAULT_START_DATE;
    var targetDate = (userData.settings && userData.settings.targetDate) || UTBK.DEFAULT_TARGET_DATE;
    var dailyTarget = (userData.settings && userData.settings.dailyTarget) || UTBK.DEFAULT_DAILY_TARGET;

    var countdown = UTBK.getCountdownStats(startDate, targetDate, nowMs);
    var adaptive = UTBK.calculateAdaptiveDistribution(userData.questionnaire, dailyTarget);
    var readinessList = UTBK.calculateSubtestReadiness(userData);
    var roadmapState = UTBK.getActiveRoadmapPhase(userData);

    var dailyPct = Math.min(100, Math.round(((todayLog.totalDone || 0) / dailyTarget) * 100));
    var latestTO = userData.tryouts && userData.tryouts.length ? userData.tryouts[userData.tryouts.length - 1] : null;
    var targetScore = Number((userData.wishlist && userData.wishlist.targetScore) || 700);
    var scoreGap = latestTO ? latestTO.average - targetScore : null;

    var hourNow = new Date(nowMs).getHours();
    var greeting = hourNow < 11 ? 'Selamat Pagi' : hourNow < 15 ? 'Selamat Siang' : hourNow < 19 ? 'Selamat Sore' : 'Selamat Malam';

    return html`
      <div className="space-y-6 animate-page-enter">
        <!-- Header Greeting Row -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              ${greeting}, ${userData.profile.nickname}! 👋
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              ${roadmapState.statusLabel} • ${UTBK.formatDateLongID(todayKey)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick=${function () { onNavigate('journal'); }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-brand-400 transition-colors shadow-xs"
            >
              ${todayMoodObj
                ? html`<span>${todayMoodObj.emoji} Energi: ${todayMoodObj.label}</span>`
                : html`<${Icons.Heart} className="w-3.5 h-3.5 text-rose-500" /><span>Cek Energi Hari Ini</span>`}
            </button>
            <button
              onClick=${function () { onNavigate('timer'); }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <${Icons.Clock} className="w-3.5 h-3.5" />
              <span>Fokus: ${todayLog.focusMinutes || 0} mnt</span>
            </button>
          </div>
        </div>

        <!-- Due Spaced Repetition Banner (if any Mistake Vault items are due H+3 or H+7) -->
        ${dueVaultItems.length > 0 && html`
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 shrink-0">
                <${Icons.Archive} className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-rose-900 dark:text-rose-200">
                  ${dueVaultItems.length} Soal di Mistake Vault Perlu Diulang Hari Ini!
                </div>
                <p className="text-xs text-rose-700 dark:text-rose-300/90 mt-0.5">
                  Pengulangan otomatis Spaced Repetition (H+3 / H+7) membantumu mengunci konsep agar tidak salah lagi saat Hari H.
                </p>
              </div>
            </div>
            <button
              onClick=${function () { onNavigate('vault'); }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 transition-colors"
            >
              Ulang Sekarang →
            </button>
          </div>
        `}

        <!-- Top Grid: Real-Time Countdown + PTN Wishlist Card -->
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <!-- Countdown UTBK Real-Time -->
          <div className="xl:col-span-7 relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 dark:from-[#111827] dark:via-indigo-950/70 dark:to-[#0f172a] border border-slate-800 text-white p-6 shadow-soft">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-indigo-200">
                <${Icons.Calendar} className="w-3.5 h-3.5" />
                <span>COUNTDOWN HARI H UTBK</span>
              </div>
              <button
                onClick=${onOpenSettings}
                className="text-xs text-indigo-300 hover:text-white underline underline-offset-2 transition-colors"
              >
                Ubah Tanggal
              </button>
            </div>

            <!-- Live DD : HH : MM : SS -->
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3 my-4">
              ${[
                { val: countdown.days, label: 'HARI' },
                { val: String(countdown.hours).padStart(2, '0'), label: 'JAM' },
                { val: String(countdown.minutes).padStart(2, '0'), label: 'MENIT' },
                { val: String(countdown.seconds).padStart(2, '0'), label: 'DETIK' },
              ].map(function (unit) {
                return html`
                  <div key=${unit.label} className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 py-3.5 px-2 text-center">
                    <div className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight tabular-nums leading-none">
                      ${unit.val}
                    </div>
                    <div className="text-[10px] font-semibold tracking-wider text-indigo-200 mt-1.5">
                      ${unit.label}
                    </div>
                  </div>
                `;
              })}
            </div>

            <!-- Timeline Progress Bar -->
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-indigo-200 mb-1.5">
                <span>Mulai: <strong className="text-white">${UTBK.formatDateID(startDate)}</strong></span>
                <span className="font-semibold text-white tabular-nums">
                  ${countdown.totalDays} Hari (${countdown.totalWeeks} mgg ${countdown.remWeekDays} hr)
                </span>
                <span>Hari H: <strong className="text-white">${UTBK.formatDateID(targetDate)}</strong></span>
              </div>
              <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 transition-all duration-700"
                  style=${{ width: Math.max(2, countdown.progressPct) + '%' }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-indigo-300 mt-1.5 tabular-nums">
                <span>Berjalan: ${countdown.elapsedDays} hari (${countdown.progressPct}%)</span>
                <span>Tersisa: ${countdown.remainingCalendarDays} hari menuju ujian</span>
              </div>
            </div>
          </div>

          <!-- Wishlist PTN & Jurusan Impian Card -->
          <div className="xl:col-span-5 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft flex flex-col justify-between bg-dot-grid">
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 text-xs font-bold">
                  <${Icons.Target} className="w-3.5 h-3.5" /> WISHLIST PTN IMPIAN
                </span>
                <button
                  onClick=${onOpenSettings}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/15 transition-colors"
                  title="Edit Wishlist PTN"
                >
                  <${Icons.Edit} className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4">
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white leading-snug">
                  ${userData.wishlist.ptn || 'Belum diatur'}
                </h2>
                <div className="text-sm sm:text-base font-semibold text-brand-600 dark:text-brand-400 mt-0.5">
                  ${userData.wishlist.major || 'Isi Jurusan Impianmu'}
                </div>
                ${userData.wishlist.motivation && html`
                  <p className="mt-2.5 text-xs italic text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                    "${userData.wishlist.motivation}"
                  </p>
                `}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Target Skor UTBK</div>
                <div className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums mt-0.5">
                  ${targetScore}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Tryout Terakhir</div>
                ${latestTO ? html`
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums">${latestTO.average}</span>
                    <span className=${'text-xs font-bold tabular-nums ' + (scoreGap >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400')}>
                      ${scoreGap >= 0 ? '+' + scoreGap : scoreGap}
                    </span>
                  </div>
                ` : html`
                  <button
                    onClick=${function () { onNavigate('tryout'); }}
                    className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline mt-2 inline-block"
                  >
                    + Catat TO Pertama
                  </button>
                `}
              </div>
            </div>
          </div>
        </div>

        <!-- Daily Goal (30 soal) + Streak & Rest Day Card -->
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- Daily Target Progress -->
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  <${Icons.Zap} className="w-5 h-5 text-amber-500" />
                  <span>Target Soal Harian</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Otomatis terisi saat menyelesaikan Latihan Soal AI atau checklist misi di bawah.
                </p>
              </div>
              <div className="text-right tabular-nums">
                <span className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">${todayLog.totalDone || 0}</span>
                <span className="text-sm font-medium text-slate-400"> / ${dailyTarget} soal</span>
              </div>
            </div>

            <div className="mt-4">
              <div className="h-3.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden p-0.5">
                <div
                  className=${'h-full rounded-full transition-all duration-500 ' +
                    (dailyPct >= 100
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-gradient-to-r from-brand-500 to-violet-500')}
                  style=${{ width: dailyPct + '%' }}
                ></div>
              </div>
              <div className="flex items-center justify-between mt-2 text-xs">
                <span className=${'font-semibold ' + (dailyPct >= 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400')}>
                  ${dailyPct >= 100
                    ? '🎉 Target harian tercapai! Pertahankan ritmemu!'
                    : 'Sisa ' + Math.max(0, dailyTarget - (todayLog.totalDone || 0)) + ' soal lagi untuk tuntas hari ini.'}
                </span>
                <span className="font-bold text-slate-700 dark:text-slate-300 tabular-nums">${dailyPct}%</span>
              </div>
            </div>
          </div>

          <!-- Streak Harian + Rest Day / Pause Streak -->
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className=${'w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ' +
                  (streakInfo.isRestToday
                    ? 'bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400'
                    : 'bg-amber-100 dark:bg-amber-500/20 text-amber-500')}>
                  <${streakInfo.isRestToday ? Icons.Coffee : Icons.Flame} className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Streak Harian</div>
                  <div className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums leading-tight">
                    ${streakInfo.count} Hari
                  </div>
                </div>
              </div>
              <span className=${'px-2.5 py-1 rounded-full text-[11px] font-semibold ' +
                (streakInfo.isRestToday
                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                  : streakInfo.isActiveToday
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300')}>
                ${streakInfo.isRestToday ? 'Mode Rest Day' : streakInfo.isActiveToday ? 'Aktif Hari Ini' : 'Belum Aktif'}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                ${streakInfo.isRestToday
                  ? 'Streak aman dijeda hari ini. Istirahatlah agar terhindar dari burn out!'
                  : streakInfo.restUsedThisWeek
                  ? 'Jatah Rest Day minggu ini sudah dipakai (' + UTBK.formatDateID(streakInfo.restDateThisWeek, false) + ').'
                  : 'Butuh rehat? Rest Day menjaga streak aman (maks. 1x/minggu).'}
              </div>
              <button
                onClick=${onToggleRestDay}
                disabled=${!streakInfo.isRestToday && streakInfo.restUsedThisWeek}
                className=${'px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ' +
                  (streakInfo.isRestToday
                    ? 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 hover:bg-sky-200'
                    : streakInfo.restUsedThisWeek
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-500/15 text-slate-700 dark:text-slate-200 hover:text-sky-700')}
              >
                ${streakInfo.isRestToday ? 'Batalkan Rest' : 'Rest Day'}
              </button>
            </div>
          </div>
        </div>

        <!-- Automatic 120-Day Study Phase Roadmap -->
        <div className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                Roadmap Fase Belajar Otomatis (120 Hari)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fase otomatis bergerak mengikuti progres perjalananmu dari Fase Fundamental menuju Hari H.
              </p>
            </div>
            ${!userData.fundamental.completed && html`
              <button
                onClick=${function () { onNavigate('fundamental'); }}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shrink-0 transition-colors"
              >
                ${userData.fundamental.startedAt ? 'Lanjut Fase Fundamental →' : 'Mulai Fase Fundamental →'}
              </button>
            `}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            ${UTBK.ROADMAP_PHASES.map(function (phase, idx) {
              var isActive = roadmapState.activeId === phase.id;
              var isDone = (phase.id === 'fundamental' && userData.fundamental.completed) ||
                (userData.fundamental.completed && roadmapState.currentDay > phase.endDay);
              return html`
                <div
                  key=${phase.id}
                  onClick=${function () { if (phase.id === 'fundamental') onNavigate('fundamental'); else if (phase.id === 'drilling') onNavigate('tryout'); }}
                  className=${'p-4 rounded-2xl border transition-all cursor-pointer ' +
                    (isActive
                      ? 'bg-brand-50/70 dark:bg-brand-500/15 border-brand-400 dark:border-brand-500/60 shadow-xs'
                      : isDone
                      ? 'bg-emerald-50/60 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700')}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Fase ${idx + 1} • ${phase.rangeLabel}
                    </span>
                    <span className=${'px-2 py-0.5 rounded-full text-[10px] font-bold ' +
                      (isDone
                        ? 'bg-emerald-500 text-white'
                        : isActive
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400')}>
                      ${isDone ? 'Tuntas' : isActive ? 'Aktif' : 'Berikutnya'}
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm text-slate-900 dark:text-white leading-snug">
                    ${phase.title}
                  </div>
                  <div className="text-[11px] text-brand-600 dark:text-brand-400 font-medium mt-0.5">
                    ${phase.subLabel}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    ${phase.desc}
                  </p>
                </div>
              `;
            })}
          </div>
        </div>

        <!-- Bottom 2-Column Section: Adaptive Daily Missions & 7-Subtest Readiness Bars -->
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <!-- Adaptive Daily Reminder & Prioritized Daily Mission Checklist -->
          <div className="xl:col-span-7 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                  Misi Harian Adaptif (${adaptive.totalTarget} Soal)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Diurutkan dari prioritas tertinggi (pemahaman terendah) sesuai Kuesioner Jujurmu.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick=${function () { setShowFormula(!showFormula); }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  ${showFormula ? 'Tutup Rumus' : 'Info Pembobotan'}
                </button>
                <button
                  onClick=${onOpenSettings}
                  className="px-2.5 py-1.5 rounded-lg bg-brand-50 dark:bg-brand-500/15 text-[11px] font-semibold text-brand-700 dark:text-brand-300 hover:bg-brand-100 transition-colors"
                >
                  Update Skor
                </button>
              </div>
            </div>

            ${showFormula && html`
              <div className="mb-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <div className="font-bold text-slate-800 dark:text-white">Transparansi Algoritma Pembobotan Proporsional:</div>
                <div>• Rumus bobot: <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">bobot = 6 − skor_pemahaman</code> (skor 1 = bobot 5, skor 5 = bobot 1).</div>
                <div>• Total bobot saat ini: <strong className="tabular-nums">${adaptive.totalWeight}</strong> → Porsi = <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">(bobot / ${adaptive.totalWeight}) × ${adaptive.totalTarget}</code>, sisa pembulatan dialokasikan ke subtes terlemah sehingga total selalu tepat <strong>${adaptive.totalTarget} soal</strong>.</div>
              </div>
            `}

            <div className="space-y-2.5">
              ${adaptive.prioritized.map(function (item) {
                var done = (todayLog.bySubtest && todayLog.bySubtest[item.code]) || 0;
                var completed = done >= item.quota;
                var sub = UTBK.SUBTEST_MAP[item.code];
                var pct = Math.min(100, Math.round((done / item.quota) * 100));

                return html`
                  <div
                    key=${item.code}
                    className=${'p-3.5 rounded-2xl border transition-all ' +
                      (completed
                        ? 'bg-emerald-50/60 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                        : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800')}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          onClick=${function () {
                            if (!completed) {
                              onLogSubtestQuestions(item.code, item.quota - done);
                            }
                          }}
                          title=${completed ? 'Misi subtes selesai!' : 'Tandai selesai semua porsi hari ini'}
                          className=${'mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ' +
                            (completed
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-brand-500')}
                        >
                          ${completed && html`<${Icons.Check} className="w-3.5 h-3.5" />`}
                        </button>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className=${'px-2 py-0.5 rounded-md text-[11px] font-bold border ' + sub.bgLight + ' ' + sub.bgDark}>
                              ${item.code}
                            </span>
                            <span className=${'text-sm font-semibold truncate ' + (completed ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white')}>
                              ${item.name}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className=${'font-semibold ' +
                              (item.score <= 2 ? 'text-rose-600 dark:text-rose-400' : item.score === 3 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400')}>
                              ${item.meta.badge}
                            </span>
                            <span>•</span>
                            <span>${item.meta.reminder}</span>
                            <span>•</span>
                            <span>Skor ${item.score}/5 (Bobot ${item.weight})</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        <span className="text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200 mr-1">
                          ${done}/${item.quota}
                        </span>
                        <button
                          onClick=${function () { onLogSubtestQuestions(item.code, 1); }}
                          className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-brand-400 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
                          title="Tambah 1 soal selesai"
                        >
                          +1
                        </button>
                        <button
                          onClick=${function () { onJumpPractice(item.code); }}
                          className="px-2.5 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
                        >
                          Latihan
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                      <div
                        className=${'h-full rounded-full transition-all duration-300 ' + (completed ? 'bg-emerald-500' : 'bg-brand-500')}
                        style=${{ width: pct + '%' }}
                      ></div>
                    </div>
                  </div>
                `;
              })}
            </div>
          </div>

          <!-- Visual Subtest Readiness Indicator (7 Official Subtests: Red/Yellow/Green) -->
          <div className="xl:col-span-5 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                    Kesiapan 7 Subtes
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Gabungan pemahaman awal, volume latihan & skor Tryout.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                ${readinessList.map(function (r) {
                  var barClass = r.tier === 'red'
                    ? 'bg-rose-500'
                    : r.tier === 'yellow'
                    ? 'bg-amber-400'
                    : 'bg-emerald-500';
                  var pillClass = r.tier === 'red'
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    : r.tier === 'yellow'
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';

                  return html`
                    <div key=${r.code}>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-bold text-slate-900 dark:text-white w-9 shrink-0">${r.code}</span>
                          <span className="text-xs text-slate-600 dark:text-slate-300 truncate">${r.name}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className=${'px-2 py-0.5 rounded-md text-[10px] font-bold ' + pillClass}>
                            ${r.tierLabel}
                          </span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums w-9 text-right">
                            ${r.readiness}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className=${'h-full rounded-full transition-all duration-500 ' + barClass}
                          style=${{ width: r.readiness + '%' }}
                        ></div>
                      </div>
                    </div>
                  `;
                })}
              </div>
            </div>

            <!-- Legend -->
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> ${'<'}45% Perlu Fokus</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> 45–74% Berkembang</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> ≥75% Siap Tempur</span>
            </div>
          </div>
        </div>
      </div>
    `;
  };
})(window.UTBK);
