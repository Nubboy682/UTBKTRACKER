// Tryout (TO) Tracker & Error Log Component
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;

  UTBK.TryoutErrorLog = function TryoutErrorLog(props) {
    var userData = props.userData;
    var onAddTryout = props.onAddTryout;
    var onDeleteTryout = props.onDeleteTryout;
    var onLoadSampleData = props.onLoadSampleData;
    var onClearSampleData = props.onClearSampleData;
    var onAddErrorLog = props.onAddErrorLog;
    var onToggleErrorResolved = props.onToggleErrorResolved;
    var onDeleteErrorLog = props.onDeleteErrorLog;
    var onSendErrorToVault = props.onSendErrorToVault;
    var Icons = UTBK.Icons;

    var subTabState = useState('tryout'); // 'tryout' | 'errorlog'
    var subTab = subTabState[0];
    var setSubTab = subTabState[1];

    var chartMetricState = useState('AVERAGE');
    var chartMetric = chartMetricState[0];
    var setChartMetric = chartMetricState[1];

    // Tryout Form state
    var formOpenState = useState(false);
    var showTOForm = formOpenState[0];
    var setShowTOForm = formOpenState[1];

    var dateState = useState(UTBK.toDateKey());
    var toDate = dateState[0];
    var setToDate = dateState[1];

    var platState = useState('Pahamify');
    var toPlatform = platState[0];
    var setToPlatform = platState[1];

    var scoresState = useState({ PU: '', PPU: '', PBM: '', PK: '', LIP: '', LBE: '', PM: '' });
    var toScores = scoresState[0];
    var setToScores = scoresState[1];

    // Error Log Form & Filter state
    var errSubState = useState('PM');
    var errSubtest = errSubState[0];
    var setErrSubtest = errSubState[1];

    var errDateState = useState(UTBK.toDateKey());
    var errDate = errDateState[0];
    var setErrDate = errDateState[1];

    var errSourceState = useState('');
    var errSource = errSourceState[0];
    var setErrSource = errSourceState[1];

    var errTopicState = useState('');
    var errTopic = errTopicState[0];
    var setErrTopic = errTopicState[1];

    var errTagsState = useState(['Salah Konsep']);
    var errTags = errTagsState[0];
    var setErrTags = errTagsState[1];

    var errNotesState = useState('');
    var errNotes = errNotesState[0];
    var setErrNotes = errNotesState[1];

    var filterSubState = useState('ALL');
    var filterSub = filterSubState[0];
    var setFilterSub = filterSubState[1];

    var filterTagState = useState('ALL');
    var filterTag = filterTagState[0];
    var setFilterTag = filterTagState[1];

    var tryouts = (userData.tryouts || []).slice().sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date));
    });
    var errorLogs = userData.errorLogs || [];
    var hasSample = tryouts.some(function (t) { return t.isSample; }) || errorLogs.some(function (e) { return e.isSample; });
    var targetScore = Number((userData.wishlist && userData.wishlist.targetScore) || 700);
    var wishlistLabel = (userData.wishlist && userData.wishlist.ptn) ? userData.wishlist.ptn : 'Target PTN';

    // Compute live average in TO form
    var numericScores = UTBK.SUBTESTS.map(function (s) {
      var n = Number(toScores[s.code]);
      return isNaN(n) || toScores[s.code] === '' ? null : n;
    }).filter(function (v) { return v !== null; });
    var liveAvg = numericScores.length === 7
      ? Math.round(numericScores.reduce(function (a, b) { return a + b; }, 0) / 7)
      : null;

    function handleSaveTO(e) {
      e.preventDefault();
      var parsed = {};
      var sum = 0;
      for (var i = 0; i < UTBK.SUBTESTS.length; i++) {
        var code = UTBK.SUBTESTS[i].code;
        var val = Math.max(0, Math.min(1000, Math.round(Number(toScores[code]) || 0)));
        parsed[code] = val;
        sum += val;
      }
      var avg = Math.round(sum / UTBK.SUBTESTS.length);
      onAddTryout({
        id: UTBK.uid('to'),
        date: toDate || UTBK.toDateKey(),
        platform: toPlatform.trim() || 'Tryout Mandiri',
        scores: parsed,
        average: avg,
        isSample: false,
      });
      setToScores({ PU: '', PPU: '', PBM: '', PK: '', LIP: '', LBE: '', PM: '' });
      setShowTOForm(false);
    }

    function toggleErrTag(tagId) {
      if (errTags.indexOf(tagId) !== -1) {
        if (errTags.length > 1) {
          setErrTags(errTags.filter(function (t) { return t !== tagId; }));
        }
      } else {
        setErrTags(errTags.concat([tagId]));
      }
    }

    function handleSaveErrorLog(e) {
      e.preventDefault();
      if (!errTopic.trim()) return;
      onAddErrorLog({
        id: UTBK.uid('err'),
        date: errDate || UTBK.toDateKey(),
        subtest: errSubtest,
        source: errSource.trim() || 'Latihan / Tryout',
        topic: errTopic.trim(),
        tags: errTags.slice(),
        notes: errNotes.trim(),
        resolved: false,
        isSample: false,
      });
      setErrTopic('');
      setErrNotes('');
      setErrSource('');
    }

    // Error tag analytics
    var tagCounts = {};
    UTBK.ERROR_TAGS.forEach(function (t) { tagCounts[t.id] = 0; });
    errorLogs.forEach(function (log) {
      (log.tags || []).forEach(function (tg) {
        if (tagCounts[tg] !== undefined) tagCounts[tg]++;
      });
    });
    var dominantTagObj = UTBK.ERROR_TAGS.slice().sort(function (a, b) {
      return (tagCounts[b.id] || 0) - (tagCounts[a.id] || 0);
    })[0];

    var filteredErrors = errorLogs.filter(function (log) {
      var okSub = filterSub === 'ALL' || log.subtest === filterSub;
      var okTag = filterTag === 'ALL' || (log.tags && log.tags.indexOf(filterTag) !== -1);
      return okSub && okTag;
    });

    var latestTO = tryouts.length ? tryouts[tryouts.length - 1] : null;
    var bestTO = tryouts.length
      ? tryouts.reduce(function (best, cur) { return cur.average > best.average ? cur : best; }, tryouts[0])
      : null;

    return html`
      <div className="space-y-6 animate-page-enter">
        <!-- Header + Sub-Tab Switch -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Tryout Tracker & Error Log
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Pantau tren skor 7 subtes (termasuk LIP) dibanding Target PTN & bedah pola kesalahanmu.
            </p>
          </div>

          <div className="p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 inline-grid grid-cols-2 shrink-0">
            <button
              onClick=${function () { setSubTab('tryout'); }}
              className=${'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ' +
                (subTab === 'tryout' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400')}
            >
              Skor Tryout (${tryouts.length})
            </button>
            <button
              onClick=${function () { setSubTab('errorlog'); }}
              className=${'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ' +
                (subTab === 'errorlog' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400')}
            >
              Error Log (${errorLogs.length})
            </button>
          </div>
        </div>

        ${subTab === 'tryout' ? html`
          <div className="space-y-6">
            <!-- Action Strip -->
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick=${function () { setShowTOForm(!showTOForm); }}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
                >
                  <${showTOForm ? Icons.X : Icons.Plus} className="w-4 h-4" />
                  <span>${showTOForm ? 'Tutup Form Input' : 'Catat Hasil Tryout'}</span>
                </button>
                ${!hasSample ? html`
                  <button
                    onClick=${onLoadSampleData}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:border-brand-400 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    Muat Data Contoh
                  </button>
                ` : html`
                  <button
                    onClick=${onClearSampleData}
                    className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition-colors"
                  >
                    Hapus Data Contoh
                  </button>
                `}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Garis Target PTN: <strong className="text-emerald-600 dark:text-emerald-400 tabular-nums">${targetScore}</strong> (${wishlistLabel})
              </div>
            </div>

            <!-- Add Tryout Form -->
            ${showTOForm && html`
              <form onSubmit=${handleSaveTO} className="rounded-3xl bg-white dark:bg-[#111827] border-2 border-brand-200 dark:border-brand-500/40 p-6 shadow-soft space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                    Input Hasil Tryout Baru (7 Subtes Resmi)
                  </h3>
                  ${liveAvg !== null && html`
                    <span className="px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 text-xs font-bold tabular-nums">
                      Rata-rata Total: ${liveAvg}
                    </span>
                  `}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tanggal Tryout</label>
                    <input
                      type="date"
                      required
                      value=${toDate}
                      onInput=${function (e) { setToDate(e.target.value); }}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Nama Platform / Bimbel</label>
                    <input
                      type="text"
                      required
                      value=${toPlatform}
                      onInput=${function (e) { setToPlatform(e.target.value); }}
                      placeholder="Pahamify, Ruangguru, Cerebrum..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      ${UTBK.TO_PLATFORMS.slice(0, 6).map(function (pl) {
                        return html`
                          <button
                            key=${pl}
                            type="button"
                            onClick=${function () { setToPlatform(pl); }}
                            className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                          >
                            ${pl}
                          </button>
                        `;
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Skor per Subtes (Skala 0 – 1000)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                    ${UTBK.SUBTESTS.map(function (sub) {
                      return html`
                        <div key=${sub.code} className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <label className="block text-xs font-bold text-slate-800 dark:text-white mb-0.5">${sub.code}</label>
                          <div className="text-[10px] text-slate-400 truncate mb-1.5" title=${sub.name}>${sub.shortName}</div>
                          <input
                            type="number"
                            min="0"
                            max="1000"
                            required
                            placeholder="650"
                            value=${toScores[sub.code]}
                            onInput=${function (e) {
                              var next = Object.assign({}, toScores);
                              next[sub.code] = e.target.value;
                              setToScores(next);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                          />
                        </div>
                      `;
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick=${function () { setShowTOForm(false); }}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold"
                  >
                    Simpan Skor Tryout
                  </button>
                </div>
              </form>
            `}

            ${!tryouts.length ? html`
              <!-- Empty State -->
              <div className="rounded-3xl bg-white dark:bg-[#111827] border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
                  <${Icons.TrendingUp} className="w-7 h-7" />
                </div>
                <div className="max-w-md mx-auto">
                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                    Belum Ada Data Tryout Tercatat
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Mulai catat hasil Tryout pertamamu dari platform mana pun, atau klik <strong>"Muat Data Contoh"</strong> untuk melihat grafik tren skor interaktif secara langsung.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                  <button
                    onClick=${function () { setShowTOForm(true); }}
                    className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
                  >
                    + Catat Tryout Pertama
                  </button>
                  <button
                    onClick=${onLoadSampleData}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold"
                  >
                    Muat Data Contoh
                  </button>
                </div>
              </div>
            ` : html`
              <div className="space-y-6">
                <!-- KPI Cards -->
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Total Tryout</div>
                    <div className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums mt-1">${tryouts.length}x</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Skor TO Terbaru</div>
                    <div className="font-display font-extrabold text-2xl text-brand-600 dark:text-brand-400 tabular-nums mt-1">${latestTO.average}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Skor Tertinggi</div>
                    <div className="font-display font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">${bestTO.average}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Jarak ke Target (${targetScore})</div>
                    <div className=${'font-display font-extrabold text-2xl tabular-nums mt-1 ' + (latestTO.average >= targetScore ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400')}>
                      ${latestTO.average - targetScore >= 0 ? '+' + (latestTO.average - targetScore) : (latestTO.average - targetScore)}
                    </div>
                  </div>
                </div>

                <!-- Interactive Line Chart Card -->
                <div className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-soft space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                        Grafik Tren Skor Tryout Interaktif
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Klik atau arahkan kursor ke titik data untuk melihat rincian semua 7 subtes.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick=${function () { setChartMetric('AVERAGE'); }}
                        className=${'px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ' +
                          (chartMetric === 'AVERAGE' ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300')}
                      >
                        Rata-rata
                      </button>
                      ${UTBK.SUBTESTS.map(function (s) {
                        return html`
                          <button
                            key=${s.code}
                            onClick=${function () { setChartMetric(s.code); }}
                            className=${'px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ' +
                              (chartMetric === s.code ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300')}
                          >
                            ${s.code}
                          </button>
                        `;
                      })}
                    </div>
                  </div>

                  <${UTBK.TryoutChart}
                    tryouts=${tryouts}
                    targetScore=${targetScore}
                    wishlistLabel=${wishlistLabel}
                    metric=${chartMetric}
                  />
                </div>

                <!-- Tryout History Table -->
                <div className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-soft">
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-4">
                    Riwayat Skor Tryout (7 Subtes)
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                          <th className="py-2.5 pr-3">Tanggal</th>
                          <th className="py-2.5 px-2">Platform</th>
                          ${UTBK.SUBTESTS.map(function (s) {
                            return html`<th key=${s.code} className="py-2.5 px-2 text-center">${s.code}</th>`;
                          })}
                          <th className="py-2.5 px-2 text-center">Rata-rata</th>
                          <th className="py-2.5 pl-2 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                        ${tryouts.slice().reverse().map(function (to) {
                          return html`
                            <tr key=${to.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                              <td className="py-3 pr-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                ${UTBK.formatDateID(to.date)}
                              </td>
                              <td className="py-3 px-2 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                                ${to.platform}
                                ${to.isSample && html`<span className="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-bold text-slate-400">CONTOH</span>`}
                              </td>
                              ${UTBK.SUBTESTS.map(function (s) {
                                var v = to.scores ? to.scores[s.code] : 0;
                                return html`
                                  <td key=${s.code} className="py-3 px-2 text-center tabular-nums text-slate-600 dark:text-slate-300">
                                    ${v}
                                  </td>
                                `;
                              })}
                              <td className="py-3 px-2 text-center">
                                <span className=${'px-2.5 py-1 rounded-lg font-bold tabular-nums ' +
                                  (to.average >= targetScore
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                    : 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300')}>
                                  ${to.average}
                                </span>
                              </td>
                              <td className="py-3 pl-2 text-right">
                                <button
                                  onClick=${function () { onDeleteTryout(to.id); }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                                  title="Hapus data TO"
                                >
                                  <${Icons.Trash} className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          `;
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            `}
          </div>
        ` : html`
          <!-- ==================== ERROR LOG TAB ==================== -->
          <div className="space-y-6">
            <!-- Error Cause Breakdown Strip -->
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              ${UTBK.ERROR_TAGS.map(function (t) {
                var cnt = tagCounts[t.id] || 0;
                var isAct = filterTag === t.id;
                return html`
                  <button
                    key=${t.id}
                    onClick=${function () { setFilterTag(isAct ? 'ALL' : t.id); }}
                    className=${'p-4 rounded-2xl border text-left transition-all ' +
                      (isAct
                        ? 'bg-brand-50 dark:bg-brand-500/15 border-brand-400 shadow-xs'
                        : 'bg-white dark:bg-[#111827] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700')}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">${t.label}</span>
                      <span className="w-2.5 h-2.5 rounded-full" style=${{ backgroundColor: t.dotColor }}></span>
                    </div>
                    <div className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums mt-1">
                      ${cnt}
                    </div>
                  </button>
                `;
              })}
            </div>

            ${errorLogs.length > 0 && dominantTagObj && tagCounts[dominantTagObj.id] > 0 && html`
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 flex items-start gap-3">
                <${Icons.Info} className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-indigo-900 dark:text-indigo-200">
                  <strong>Pola Kesalahan Terbesarmu: ${dominantTagObj.label} (${tagCounts[dominantTagObj.id]} catatan).</strong> ${dominantTagObj.tip}
                </div>
              </div>
            `}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <!-- Add Error Log Form -->
              <form onSubmit=${handleSaveErrorLog} className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft space-y-4 h-fit">
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Catat Error Log Baru
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Subtes</label>
                    <select
                      value=${errSubtest}
                      onChange=${function (e) { setErrSubtest(e.target.value); }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
                    >
                      ${UTBK.SUBTESTS.map(function (s) {
                        return html`<option key=${s.code} value=${s.code}>${s.code} — ${s.shortName}</option>`;
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal</label>
                    <input
                      type="date"
                      value=${errDate}
                      onInput=${function (e) { setErrDate(e.target.value); }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Sumber TO / Latihan</label>
                  <input
                    type="text"
                    value=${errSource}
                    onInput=${function (e) { setErrSource(e.target.value); }}
                    placeholder="contoh: TO Pahamify #3 / Latihan AI"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Topik / Soal yang Salah *</label>
                  <input
                    type="text"
                    required
                    value=${errTopic}
                    onInput=${function (e) { setErrTopic(e.target.value); }}
                    placeholder="contoh: Pertidaksamaan pecahan & syarat penyebut"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Tag Penyebab Kesalahan (bisa pilih lebih dari satu)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    ${UTBK.ERROR_TAGS.map(function (t) {
                      var picked = errTags.indexOf(t.id) !== -1;
                      return html`
                        <button
                          key=${t.id}
                          type="button"
                          onClick=${function () { toggleErrTag(t.id); }}
                          className=${'px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ' +
                            (picked
                              ? t.colorClass + ' ring-1 ring-current'
                              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500')}
                        >
                          ${t.label}
                        </button>
                      `;
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Catatan Perbaikan / Rumus Penting
                  </label>
                  <textarea
                    rows="3"
                    value=${errNotes}
                    onInput=${function (e) { setErrNotes(e.target.value); }}
                    placeholder="Tulis rumus cepat, pola jebakan, atau langkah perbaikan agar tidak terulang..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
                >
                  Simpan ke Error Log
                </button>
              </form>

              <!-- Error Log List -->
              <div className="lg:col-span-7 space-y-4">
                <!-- Filter Pills -->
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick=${function () { setFilterSub('ALL'); }}
                    className=${'px-3 py-1.5 rounded-xl text-xs font-bold ' +
                      (filterSub === 'ALL' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')}
                  >
                    Semua Subtes
                  </button>
                  ${UTBK.SUBTESTS.map(function (s) {
                    return html`
                      <button
                        key=${s.code}
                        onClick=${function () { setFilterSub(s.code); }}
                        className=${'px-2.5 py-1.5 rounded-xl text-xs font-bold ' +
                          (filterSub === s.code ? 'bg-brand-600 text-white' : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')}
                      >
                        ${s.code}
                      </button>
                    `;
                  })}
                  ${filterTag !== 'ALL' && html`
                    <button
                      onClick=${function () { setFilterTag('ALL'); }}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
                    >
                      Reset Tag ×
                    </button>
                  `}
                </div>

                ${!filteredErrors.length ? html`
                  <div className="p-8 rounded-3xl bg-white dark:bg-[#111827] border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
                    Belum ada catatan Error Log untuk filter ini. Catat setiap kesalahan Tryout agar menjadi senjata terkuatmu!
                  </div>
                ` : html`
                  <div className="space-y-3">
                    ${filteredErrors.map(function (log) {
                      var subMeta = UTBK.SUBTEST_MAP[log.subtest] || UTBK.SUBTESTS[0];
                      return html`
                        <div
                          key=${log.id}
                          className=${'p-4 sm:p-5 rounded-3xl border bg-white dark:bg-[#111827] shadow-xs space-y-2.5 transition-all ' +
                            (log.resolved ? 'border-emerald-200 dark:border-emerald-500/30 opacity-80' : 'border-slate-200/80 dark:border-slate-800')}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className=${'px-2 py-0.5 rounded-md text-xs font-bold border ' + subMeta.bgLight + ' ' + subMeta.bgDark}>
                                ${log.subtest}
                              </span>
                              ${(log.tags || []).map(function (tg) {
                                var tgObj = UTBK.ERROR_TAGS.find(function (x) { return x.id === tg; });
                                return html`
                                  <span key=${tg} className=${'px-2 py-0.5 rounded-md text-[11px] font-bold border ' + (tgObj ? tgObj.colorClass : '')}>
                                    [${tg}]
                                  </span>
                                `;
                              })}
                              <span className="text-[11px] text-slate-400">
                                ${UTBK.formatDateID(log.date, false)} • ${log.source}
                              </span>
                            </div>
                            <button
                              onClick=${function () { onDeleteErrorLog(log.id); }}
                              className="p-1 text-slate-400 hover:text-rose-500"
                              title="Hapus Error Log"
                            >
                              <${Icons.Trash} className="w-4 h-4" />
                            </button>
                          </div>

                          <div className=${'text-sm font-bold ' + (log.resolved ? 'line-through text-slate-500' : 'text-slate-900 dark:text-white')}>
                            ${log.topic}
                          </div>

                          ${log.notes && html`
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                              <span className="font-bold text-brand-600 dark:text-brand-400">Perbaikan / Rumus: </span>
                              ${log.notes}
                            </div>
                          `}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <button
                              onClick=${function () { onToggleErrorResolved(log.id); }}
                              className=${'px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ' +
                                (log.resolved
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50')}
                            >
                              <${Icons.Check} className="w-3.5 h-3.5" />
                              <span>${log.resolved ? 'Sudah Diperbaiki ✓' : 'Tandai Selesai Diperbaiki'}</span>
                            </button>

                            <button
                              onClick=${function () { onSendErrorToVault(log); }}
                              className="px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 hover:bg-brand-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                            >
                              <${Icons.Archive} className="w-3.5 h-3.5" />
                              <span>+ Kirim ke Mistake Vault</span>
                            </button>
                          </div>
                        </div>
                      `;
                    })}
                  </div>
                `}
              </div>
            </div>
          </div>
        `}
      </div>
    `;
  };
})(window.UTBK);
