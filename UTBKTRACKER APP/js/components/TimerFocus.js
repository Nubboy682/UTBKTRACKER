// Time Management Module: Per-Question/Per-Subtest Stopwatch (detik/soal) + Pomodoro Focus Mode (25/5 & 50/10)
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;
  var useEffect = React.useEffect;

  UTBK.TimerFocus = function TimerFocus(props) {
    var userData = props.userData;
    var onSaveStopwatchSession = props.onSaveStopwatchSession;
    var onAddFocusMinutes = props.onAddFocusMinutes;
    var onShowToast = props.onShowToast;
    var Icons = UTBK.Icons;

    var tabState = useState('pomodoro'); // 'pomodoro' | 'stopwatch'
    var mode = tabState[0];
    var setMode = tabState[1];

    // ==================== POMODORO STATE ====================
    var presetState = useState('25_5'); // '25_5' | '50_10'
    var preset = presetState[0];
    var setPreset = presetState[1];

    var phaseState = useState('focus'); // 'focus' | 'break'
    var pomoPhase = phaseState[0];
    var setPomoPhase = phaseState[1];

    var pomoSubState = useState('PU');
    var pomoSubtest = pomoSubState[0];
    var setPomoSubtest = pomoSubState[1];

    var pomoSecState = useState(25 * 60);
    var pomoLeft = pomoSecState[0];
    var setPomoLeft = pomoSecState[1];

    var pomoRunState = useState(false);
    var pomoRunning = pomoRunState[0];
    var setPomoRunning = pomoRunState[1];

    var pomoElapsedFocusState = useState(0); // tracks elapsed seconds in current focus cycle for optional early save
    var pomoFocusElapsed = pomoElapsedFocusState[0];
    var setPomoFocusElapsed = pomoElapsedFocusState[1];

    var soundState = useState(true);
    var soundOn = soundState[0];
    var setSoundOn = soundState[1];

    // ==================== STOPWATCH (PER-SOAL & PER-SUBTES) STATE ====================
    var swSubState = useState('PK');
    var swSubtest = swSubState[0];
    var setSwSubtest = swSubState[1];

    var swRunState = useState(false);
    var swRunning = swRunState[0];
    var setSwRunning = swRunState[1];

    var swTotalState = useState(0);
    var swTotalSec = swTotalState[0];
    var setSwTotalSec = swTotalState[1];

    var swCurQState = useState(0);
    var swCurQSec = swCurQState[0];
    var setSwCurQSec = swCurQState[1];

    var swLapsState = useState([]); // array of seconds per question
    var swLaps = swLapsState[0];
    var setSwLaps = swLapsState[1];

    var creditTargetState = useState(true);
    var creditToDaily = creditTargetState[0];
    var setCreditToDaily = creditTargetState[1];

    function getPresetDurations(p) {
      return p === '50_10' ? { focus: 50 * 60, brk: 10 * 60, focusMin: 50, breakMin: 10 } : { focus: 25 * 60, brk: 5 * 60, focusMin: 25, breakMin: 5 };
    }

    var dur = getPresetDurations(preset);
    var totalPhaseSec = pomoPhase === 'focus' ? dur.focus : dur.brk;

    // Pomodoro Interval
    useEffect(function () {
      if (!pomoRunning) return;
      var t = setInterval(function () {
        setPomoLeft(function (prev) {
          if (prev <= 1) {
            setPomoRunning(false);
            UTBK.playChime(!soundOn);
            if (pomoPhase === 'focus') {
              onAddFocusMinutes(dur.focusMin, pomoSubtest);
              setPomoFocusElapsed(0);
              setPomoPhase('break');
              onShowToast('Sesi Fokus ' + dur.focusMin + ' menit selesai! +' + dur.focusMin + ' menit ditambahkan ke statistik harian.', 'success', 'Pomodoro Tuntas!');
              return dur.brk;
            } else {
              setPomoPhase('focus');
              onShowToast('Waktu istirahat selesai! Siap lanjut sesi fokus berikutnya?', 'info', 'Istirahat Selesai');
              return dur.focus;
            }
          }
          return prev - 1;
        });
        if (pomoPhase === 'focus') {
          setPomoFocusElapsed(function (e) { return e + 1; });
        }
      }, 1000);
      return function () { clearInterval(t); };
    }, [pomoRunning, pomoPhase, preset, soundOn, pomoSubtest]);

    // Stopwatch Interval
    useEffect(function () {
      if (!swRunning) return;
      var t = setInterval(function () {
        setSwTotalSec(function (s) { return s + 1; });
        setSwCurQSec(function (s) { return s + 1; });
      }, 1000);
      return function () { clearInterval(t); };
    }, [swRunning]);

    function switchPreset(nextPreset) {
      setPomoRunning(false);
      setPreset(nextPreset);
      setPomoPhase('focus');
      setPomoFocusElapsed(0);
      setPomoLeft(getPresetDurations(nextPreset).focus);
    }

    function switchPomoPhase(nextPhase) {
      setPomoRunning(false);
      setPomoPhase(nextPhase);
      setPomoFocusElapsed(0);
      setPomoLeft(nextPhase === 'focus' ? dur.focus : dur.brk);
    }

    function handleSavePartialFocus() {
      var mins = Math.max(1, Math.round(pomoFocusElapsed / 60));
      onAddFocusMinutes(mins, pomoSubtest);
      setPomoRunning(false);
      setPomoFocusElapsed(0);
      setPomoLeft(dur.focus);
      onShowToast('+' + mins + ' menit durasi belajar dicatat ke statistik harian!', 'success');
    }

    function handleNextQuestionLap() {
      if (swCurQSec === 0 && !swRunning) return;
      var recorded = Math.max(1, swCurQSec);
      setSwLaps(swLaps.concat([recorded]));
      setSwCurQSec(0);
    }

    function handleSaveStopwatch() {
      var finalLaps = swLaps.slice();
      if (swCurQSec >= 2) {
        finalLaps.push(swCurQSec);
      }
      if (!finalLaps.length) {
        onShowToast('Catat minimal 1 soal dulu dengan tombol "Soal Berikutnya (Lap)".', 'warning');
        return;
      }
      var totalS = finalLaps.reduce(function (a, b) { return a + b; }, 0);
      var avgS = Math.round(totalS / finalLaps.length);
      onSaveStopwatchSession({
        id: UTBK.uid('sw'),
        date: UTBK.toDateKey(),
        type: 'stopwatch',
        subtest: swSubtest,
        totalSeconds: totalS,
        questionCount: finalLaps.length,
        avgSecPerQ: avgS,
        laps: finalLaps,
        creditToDaily: creditToDaily,
      });
      setSwRunning(false);
      setSwTotalSec(0);
      setSwCurQSec(0);
      setSwLaps([]);
    }

    function formatMMSS(sec) {
      var h = Math.floor(sec / 3600);
      var m = Math.floor((sec % 3600) / 60);
      var s = sec % 60;
      if (h > 0) return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    var todayKey = UTBK.toDateKey();
    var todayLog = (userData.dailyLogs && userData.dailyLogs[todayKey]) || { focusMinutes: 0, totalDone: 0 };
    var swSubMeta = UTBK.SUBTEST_MAP[swSubtest] || UTBK.SUBTESTS[0];
    var swAvgSec = swLaps.length ? Math.round(swLaps.reduce(function (a, b) { return a + b; }, 0) / swLaps.length) : 0;
    var recentSessions = (userData.timerSessions || []).slice(0, 8);

    // SVG circular progress math for Pomodoro
    var radius = 92;
    var circumference = 2 * Math.PI * radius;
    var progressRatio = (totalPhaseSec - pomoLeft) / Math.max(1, totalPhaseSec);
    var dashOffset = circumference * (1 - progressRatio);

    return html`
      <div className="space-y-6 animate-page-enter">
        <!-- Header & Mode Switch -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Timer & Mode Fokus
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Latih kecepatan pengerjaan (detik/soal) dan kumpulkan durasi belajar lewat Pomodoro.
            </p>
          </div>

          <div className="p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 inline-grid grid-cols-2 shrink-0">
            <button
              onClick=${function () { setMode('pomodoro'); }}
              className=${'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ' +
                (mode === 'pomodoro' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400')}
            >
              Mode Pomodoro
            </button>
            <button
              onClick=${function () { setMode('stopwatch'); }}
              className=${'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ' +
                (mode === 'stopwatch' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400')}
            >
              Stopwatch Soal
            </button>
          </div>
        </div>

        <!-- Today's Focus Stats Strip -->
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="text-xs text-slate-500 dark:text-slate-400">Durasi Belajar Hari Ini</div>
            <div className="font-display font-extrabold text-2xl text-brand-600 dark:text-brand-400 tabular-nums mt-0.5">
              ${todayLog.focusMinutes || 0} <span className="text-sm font-semibold text-slate-400">menit</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="text-xs text-slate-500 dark:text-slate-400">Soal Selesai Hari Ini</div>
            <div className="font-display font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              ${todayLog.totalDone || 0} <span className="text-sm font-semibold text-slate-400">soal</span>
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Sesi Tercatat</div>
            <div className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums mt-0.5">
              ${(userData.timerSessions || []).length} <span className="text-sm font-semibold text-slate-400">sesi</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- Main Interactive Timer Card -->
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft">
            ${mode === 'pomodoro' ? html`
              <div className="space-y-6">
                <!-- Preset & Sound Row -->
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick=${function () { switchPreset('25_5'); }}
                      className=${'px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ' +
                        (preset === '25_5'
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300')}
                    >
                      25 / 5 Menit
                    </button>
                    <button
                      onClick=${function () { switchPreset('50_10'); }}
                      className=${'px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ' +
                        (preset === '50_10'
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300')}
                    >
                      50 / 10 Menit (Deep)
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value=${pomoSubtest}
                      onChange=${function (e) { setPomoSubtest(e.target.value); }}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      ${UTBK.SUBTESTS.map(function (s) {
                        return html`<option key=${s.code} value=${s.code}>Fokus: ${s.code}</option>`;
                      })}
                    </select>
                    <button
                      onClick=${function () { setSoundOn(!soundOn); }}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      title=${soundOn ? 'Matikan suara bel' : 'Nyalakan suara bel'}
                    >
                      <${soundOn ? Icons.Volume2 : Icons.VolumeX} className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <!-- Phase Pill Switch -->
                <div className="flex justify-center gap-2">
                  <button
                    onClick=${function () { switchPomoPhase('focus'); }}
                    className=${'px-4 py-1.5 rounded-full text-xs font-bold transition-colors ' +
                      (pomoPhase === 'focus'
                        ? 'bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300'
                        : 'text-slate-400 hover:text-slate-600')}
                  >
                    Fokus Belajar (${dur.focusMin}m)
                  </button>
                  <button
                    onClick=${function () { switchPomoPhase('break'); }}
                    className=${'px-4 py-1.5 rounded-full text-xs font-bold transition-colors ' +
                      (pomoPhase === 'break'
                        ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-400 hover:text-slate-600')}
                  >
                    Istirahat (${dur.breakMin}m)
                  </button>
                </div>

                <!-- Circular Timer Ring -->
                <div className="relative flex items-center justify-center py-2">
                  <svg width="220" height="220" viewBox="0 0 220 220" className="-rotate-90">
                    <circle
                      cx="110"
                      cy="110"
                      r=${radius}
                      fill="none"
                      strokeWidth="10"
                      className="stroke-slate-100 dark:stroke-slate-800"
                    />
                    <circle
                      cx="110"
                      cy="110"
                      r=${radius}
                      fill="none"
                      strokeWidth="10"
                      strokeLinecap="round"
                      stroke=${pomoPhase === 'focus' ? '#6366f1' : '#10b981'}
                      strokeDasharray=${circumference}
                      strokeDashoffset=${dashOffset}
                      style=${{ transition: 'stroke-dashoffset 0.5s linear' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="font-display font-extrabold text-5xl text-slate-900 dark:text-white tabular-nums tracking-tight">
                      ${formatMMSS(pomoLeft)}
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-1.5">
                      ${pomoPhase === 'focus' ? 'Fokus • ' + pomoSubtest : 'Istirahat Sejenak'}
                    </div>
                  </div>
                </div>

                <!-- Controls -->
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick=${function () { setPomoRunning(!pomoRunning); }}
                    className=${'px-7 py-3.5 rounded-2xl text-white font-display font-bold text-sm shadow-sm flex items-center gap-2 transition-all ' +
                      (pomoRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-brand-600 hover:bg-brand-700')}
                  >
                    <${pomoRunning ? Icons.Pause : Icons.Play} className="w-4 h-4 fill-current" />
                    <span>${pomoRunning ? 'Jeda' : 'Mulai Fokus'}</span>
                  </button>
                  <button
                    onClick=${function () {
                      setPomoRunning(false);
                      setPomoFocusElapsed(0);
                      setPomoLeft(pomoPhase === 'focus' ? dur.focus : dur.brk);
                    }}
                    className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                    title="Reset Timer"
                  >
                    <${Icons.RotateCcw} className="w-4 h-4" />
                  </button>
                  ${pomoPhase === 'focus' && pomoFocusElapsed >= 30 && html`
                    <button
                      onClick=${handleSavePartialFocus}
                      className="px-4 py-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 transition-colors"
                    >
                      Catat ${Math.max(1, Math.round(pomoFocusElapsed / 60))} mnt ke Jurnal
                    </button>
                  `}
                </div>
              </div>
            ` : html`
              <!-- ==================== STOPWATCH PER-SOAL & PER-SUBTES ==================== -->
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Subtes Latihan</label>
                    <select
                      value=${swSubtest}
                      onChange=${function (e) { setSwSubtest(e.target.value); }}
                      className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white"
                    >
                      ${UTBK.SUBTESTS.map(function (s) {
                        return html`<option key=${s.code} value=${s.code}>${s.code} — ${s.name}</option>`;
                      })}
                    </select>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Target Ideal UTBK (${swSubMeta.code})</div>
                    <div className="text-sm font-bold text-brand-600 dark:text-brand-400 tabular-nums">
                      ≤ ${swSubMeta.targetSecPerQ} detik / soal
                    </div>
                  </div>
                </div>

                <!-- Dual Live Readout: Total Subtest Time + Current Question Time -->
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-5 rounded-2xl bg-slate-900 text-white text-center">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">Total Waktu Subtes</div>
                    <div className="font-display font-extrabold text-4xl tabular-nums mt-1">${formatMMSS(swTotalSec)}</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Soal ke-${swLaps.length + 1} Berjalan
                    </div>
                    <div className=${'font-display font-extrabold text-4xl tabular-nums mt-1 ' +
                      (swCurQSec > swSubMeta.targetSecPerQ ? 'text-rose-500' : 'text-slate-900 dark:text-white')}>
                      ${formatMMSS(swCurQSec)}
                    </div>
                  </div>
                </div>

                <!-- Live Speed Average Readout -->
                <div className="p-4 rounded-2xl bg-brand-50/70 dark:bg-brand-500/10 border border-brand-200/70 dark:border-brand-500/30 flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-semibold text-brand-900 dark:text-brand-200">
                    Rata-rata Kecepatan (${swLaps.length} soal tercatat):
                  </span>
                  <span className=${'font-display font-extrabold text-lg tabular-nums ' +
                    (!swAvgSec ? 'text-slate-400' : swAvgSec <= swSubMeta.targetSecPerQ ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400')}>
                    ${swAvgSec ? swAvgSec + ' dtk/soal' : '—'}
                  </span>
                </div>

                <!-- Stopwatch Controls -->
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    onClick=${function () { setSwRunning(!swRunning); }}
                    className=${'px-6 py-3 rounded-2xl text-white font-display font-bold text-sm flex items-center gap-2 transition-all ' +
                      (swRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-brand-600 hover:bg-brand-700')}
                  >
                    <${swRunning ? Icons.Pause : Icons.Play} className="w-4 h-4 fill-current" />
                    <span>${swRunning ? 'Jeda' : swTotalSec > 0 ? 'Lanjut' : 'Mulai Stopwatch'}</span>
                  </button>

                  <button
                    onClick=${handleNextQuestionLap}
                    disabled=${!swRunning && swCurQSec === 0}
                    className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-sm transition-colors"
                  >
                    Soal Berikutnya (Lap)
                  </button>

                  <button
                    onClick=${function () {
                      setSwRunning(false);
                      setSwTotalSec(0);
                      setSwCurQSec(0);
                      setSwLaps([]);
                    }}
                    className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                    title="Reset Stopwatch"
                  >
                    <${Icons.RotateCcw} className="w-4 h-4" />
                  </button>
                </div>

                <!-- Lap Chips -->
                ${swLaps.length > 0 && html`
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">Rincian Waktu per Soal:</div>
                    <div className="flex flex-wrap gap-1.5">
                      ${swLaps.map(function (sec, idx) {
                        var fast = sec <= swSubMeta.targetSecPerQ;
                        return html`
                          <span
                            key=${idx}
                            className=${'px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums border ' +
                              (fast
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30')}
                          >
                            #${idx + 1}: ${sec} dtk
                          </span>
                        `;
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked=${creditToDaily}
                          onChange=${function (e) { setCreditToDaily(e.target.checked); }}
                          className="rounded accent-indigo-600"
                        />
                        <span>Tambahkan ke progres Target 30 Soal Harian (${swSubtest})</span>
                      </label>
                      <button
                        onClick=${handleSaveStopwatch}
                        className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90"
                      >
                        Simpan Sesi Stopwatch
                      </button>
                    </div>
                  </div>
                `}
              </div>
            `}
          </div>

          <!-- Session History Sidebar -->
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-1">
              Riwayat Sesi Timer & Fokus
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Durasi Pomodoro otomatis terakumulasi ke statistik harian Jurnalmu.
            </p>

            ${!recentSessions.length ? html`
              <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                Belum ada sesi tercatat. Mulai 1 sesi Pomodoro atau Stopwatch soal untuk melacak kecepatanmu!
              </div>
            ` : html`
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                ${recentSessions.map(function (sess) {
                  var isPomo = sess.type === 'pomodoro';
                  return html`
                    <div key=${sess.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className=${'px-2 py-0.5 rounded-md text-[10px] font-bold ' +
                            (isPomo
                              ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300')}>
                            ${isPomo ? 'Pomodoro' : 'Stopwatch'}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white">${sess.subtest}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          ${UTBK.formatDateID(sess.date, false)} • ${isPomo
                            ? Math.round(sess.totalSeconds / 60) + ' menit fokus'
                            : sess.questionCount + ' soal (' + formatMMSS(sess.totalSeconds) + ')'}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        ${isPomo ? html`
                          <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                            +${Math.round(sess.totalSeconds / 60)} mnt
                          </span>
                        ` : html`
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            ${sess.avgSecPerQ} dtk/soal
                          </span>
                        `}
                      </div>
                    </div>
                  `;
                })}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  };
})(window.UTBK);
