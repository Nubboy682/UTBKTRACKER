// Daily Journal & Energy/Mood Check Component (Card History + Interactive Monthly Calendar View)
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;
  var useEffect = React.useEffect;

  UTBK.Journal = function Journal(props) {
    var userData = props.userData;
    var onSaveJournal = props.onSaveJournal;
    var onDeleteJournal = props.onDeleteJournal;
    var Icons = UTBK.Icons;

    var todayKey = UTBK.toDateKey();
    var selectedDateState = useState(todayKey);
    var selectedDate = selectedDateState[0];
    var setSelectedDate = selectedDateState[1];

    var viewModeState = useState('cards'); // 'cards' | 'calendar'
    var viewMode = viewModeState[0];
    var setViewMode = viewModeState[1];

    var initDateObj = UTBK.parseLocalDate(todayKey);
    var calYearState = useState(initDateObj.getFullYear());
    var calYear = calYearState[0];
    var setCalYear = calYearState[1];

    var calMonthState = useState(initDateObj.getMonth()); // 0..11
    var calMonth = calMonthState[0];
    var setCalMonth = calMonthState[1];

    var entriesMap = userData.journalEntries || {};
    var existingEntry = entriesMap[selectedDate] || null;

    var moodState = useState(existingEntry ? existingEntry.mood : 'Bersemangat');
    var mood = moodState[0];
    var setMood = moodState[1];

    var achState = useState(existingEntry ? existingEntry.achievement : '');
    var achievement = achState[0];
    var setAchievement = achState[1];

    var tomState = useState(existingEntry ? existingEntry.tomorrowTarget : '');
    var tomorrowTarget = tomState[0];
    var setTomorrowTarget = tomState[1];

    useEffect(function () {
      var ent = entriesMap[selectedDate];
      setMood(ent ? ent.mood : 'Bersemangat');
      setAchievement(ent ? (ent.achievement || '') : '');
      setTomorrowTarget(ent ? (ent.tomorrowTarget || '') : '');
    }, [selectedDate, userData.journalEntries]);

    var selectedMoodObj = UTBK.MOODS.find(function (m) { return m.id === mood; }) || UTBK.MOODS[0];
    var dayLog = (userData.dailyLogs && userData.dailyLogs[selectedDate]) || { totalDone: 0, focusMinutes: 0 };

    function handleSave(e) {
      e.preventDefault();
      onSaveJournal(selectedDate, {
        date: selectedDate,
        mood: mood,
        achievement: achievement.trim(),
        tomorrowTarget: tomorrowTarget.trim(),
        updatedAt: new Date().toISOString(),
      });
    }

    // Sorted list of journal entries for Card view
    var sortedEntries = Object.keys(entriesMap)
      .map(function (k) { return entriesMap[k]; })
      .filter(Boolean)
      .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

    // Calendar Grid Computation
    var monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var firstDayOfMonth = new Date(calYear, calMonth, 1).getDay(); // 0=Sun
    var daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    var calCells = [];
    for (var b = 0; b < firstDayOfMonth; b++) calCells.push(null);
    for (var d = 1; d <= daysInMonth; d++) {
      var dKey = calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      calCells.push({ day: d, dateKey: dKey, entry: entriesMap[dKey] || null });
    }

    function prevMonth() {
      if (calMonth === 0) {
        setCalMonth(11);
        setCalYear(calYear - 1);
      } else {
        setCalMonth(calMonth - 1);
      }
    }

    function nextMonth() {
      if (calMonth === 11) {
        setCalMonth(0);
        setCalYear(calYear + 1);
      } else {
        setCalMonth(calMonth + 1);
      }
    }

    return html`
      <div className="space-y-6 animate-page-enter">
        <!-- Header -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pink-50 dark:bg-pink-500/15 text-pink-700 dark:text-pink-300 text-xs font-bold mb-1.5">
              <${Icons.Heart} className="w-3.5 h-3.5" /> KESEHATAN MENTAL & REFLEKSI HARIAN
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Jurnal Harian & Energy Check
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Cek kondisimu sebelum belajar dan tulis refleksi singkat agar persiapan 120 hari tetap sehat & bebas burn out.
            </p>
          </div>

          <div className="p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 inline-grid grid-cols-2 shrink-0">
            <button
              onClick=${function () { setViewMode('cards'); }}
              className=${'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ' +
                (viewMode === 'cards' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400')}
            >
              Kartu Harian
            </button>
            <button
              onClick=${function () { setViewMode('calendar'); }}
              className=${'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ' +
                (viewMode === 'calendar' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400')}
            >
              Kalender
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- Left: Daily Energy Check & Reflection Form -->
          <form onSubmit=${handleSave} className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft space-y-5 h-fit">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  ${selectedDate === todayKey ? 'Jurnal Hari Ini' : 'Jurnal ' + UTBK.formatDateID(selectedDate)}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Statistik tanggal ini: <strong>${dayLog.totalDone || 0} soal</strong> • <strong>${dayLog.focusMinutes || 0} menit fokus</strong>
                </div>
              </div>
              <input
                type="date"
                value=${selectedDate}
                onInput=${function (e) { if (e.target.value) setSelectedDate(e.target.value); }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
              />
            </div>

            <!-- Mood / Energy Selector -->
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                Bagaimana Energi & Mood-mu Sebelum Belajar?
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                ${UTBK.MOODS.map(function (m) {
                  var picked = mood === m.id;
                  return html`
                    <button
                      key=${m.id}
                      type="button"
                      onClick=${function () { setMood(m.id); }}
                      className=${'p-3.5 rounded-2xl border text-left transition-all ' +
                        (picked
                          ? m.badgeClass + ' ring-2 ring-current shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700')}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">${m.emoji}</span>
                        <span className="text-sm font-bold">${m.label}</span>
                      </div>
                      <div className="text-[11px] opacity-80 mt-1">${m.desc}</div>
                    </button>
                  `;
                })}
              </div>

              <!-- Empathetic Advice Box -->
              <div className="mt-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-white">${selectedMoodObj.emoji} Saran Ritme Belajar:</strong> ${selectedMoodObj.advice}
              </div>
            </div>

            <!-- Short Reflection Inputs -->
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Pencapaian Hari Ini (1–2 kalimat singkat)
              </label>
              <textarea
                rows="3"
                value=${achievement}
                onInput=${function (e) { setAchievement(e.target.value); }}
                placeholder="contoh: Hari ini berhasil menuntaskan 8 soal PK fungsi komposisi dan memperbaiki 2 catatan Error Log!"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target / Fokus Besok (1–2 kalimat)
              </label>
              <textarea
                rows="2"
                value=${tomorrowTarget}
                onInput=${function (e) { setTomorrowTarget(e.target.value); }}
                placeholder="contoh: Besok pagi review 3 soal Mistake Vault dan drilling 10 soal LIP grafik."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              ${existingEntry ? 'Perbarui Jurnal Tanggal Ini' : 'Simpan Jurnal Harian'}
            </button>
          </form>

          <!-- Right: Journal History (Cards or Interactive Monthly Calendar) -->
          <div className="lg:col-span-6 space-y-4">
            ${viewMode === 'calendar' ? html`
              <div className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                    ${monthNames[calMonth]} ${calYear}
                  </h3>
                  <div className="flex items-center gap-1">
                    <button onClick=${prevMonth} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300">
                      <${Icons.ChevronLeft} className="w-4 h-4" />
                    </button>
                    <button onClick=${nextMonth} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300">
                      <${Icons.ChevronRight} className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400">
                  ${['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(function (dn) {
                    return html`<div key=${dn} className="py-1">${dn}</div>`;
                  })}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  ${calCells.map(function (cell, idx) {
                    if (!cell) return html`<div key=${'empty_' + idx} className="h-11"></div>`;
                    var isSel = cell.dateKey === selectedDate;
                    var isToday = cell.dateKey === todayKey;
                    var mObj = cell.entry && UTBK.MOODS.find(function (m) { return m.id === cell.entry.mood; });
                    return html`
                      <button
                        key=${cell.dateKey}
                        onClick=${function () { setSelectedDate(cell.dateKey); }}
                        className=${'h-11 rounded-xl border flex flex-col items-center justify-center transition-all relative ' +
                          (isSel
                            ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                            : isToday
                            ? 'bg-brand-50 dark:bg-brand-500/15 border-brand-300 dark:border-brand-500/40 text-brand-700 dark:text-brand-300'
                            : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-300')}
                      >
                        <span className="text-xs font-bold tabular-nums leading-none">${cell.day}</span>
                        ${mObj && html`
                          <span
                            className="w-2 h-2 rounded-full mt-1"
                            style=${{ backgroundColor: isSel ? '#ffffff' : mObj.dotColor }}
                            title=${mObj.label}
                          ></span>
                        `}
                      </button>
                    `;
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                  ${UTBK.MOODS.map(function (m) {
                    return html`
                      <span key=${m.id} className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style=${{ backgroundColor: m.dotColor }}></span>
                        ${m.label}
                      </span>
                    `;
                  })}
                </div>
              </div>
            ` : null}

            <!-- Journal Cards Feed -->
            <div className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Riwayat Jurnal (${sortedEntries.length} catatan)
                </h3>
              </div>

              ${!sortedEntries.length ? html`
                <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Belum ada catatan jurnal. Mulai dengan cek energimu hari ini & tulis 1 kalimat pencapaian kecil!
                </div>
              ` : html`
                <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                  ${sortedEntries.map(function (ent) {
                    var mObj = UTBK.MOODS.find(function (m) { return m.id === ent.mood; }) || UTBK.MOODS[0];
                    var logForDay = (userData.dailyLogs && userData.dailyLogs[ent.date]) || { totalDone: 0, focusMinutes: 0 };
                    return html`
                      <div
                        key=${ent.date}
                        onClick=${function () { setSelectedDate(ent.date); }}
                        className=${'p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ' +
                          (selectedDate === ent.date
                            ? 'bg-brand-50/50 dark:bg-brand-500/10 border-brand-300 dark:border-brand-500/40'
                            : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700')}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              ${UTBK.formatDateID(ent.date)}
                            </span>
                            <span className=${'px-2 py-0.5 rounded-full text-[11px] font-bold border ' + mObj.badgeClass}>
                              ${mObj.emoji} ${mObj.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400 tabular-nums">
                              ${logForDay.totalDone || 0} soal • ${logForDay.focusMinutes || 0} mnt
                            </span>
                            <button
                              type="button"
                              onClick=${function (e) { e.stopPropagation(); onDeleteJournal(ent.date); }}
                              className="p-1 text-slate-400 hover:text-rose-500"
                              title="Hapus jurnal"
                            >
                              <${Icons.Trash} className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        ${ent.achievement && html`
                          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">Pencapaian: </span>
                            ${ent.achievement}
                          </div>
                        `}
                        ${ent.tomorrowTarget && html`
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-bold text-brand-600 dark:text-brand-400">Target Besok: </span>
                            ${ent.tomorrowTarget}
                          </div>
                        `}
                      </div>
                    `;
                  })}
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  };
})(window.UTBK);
