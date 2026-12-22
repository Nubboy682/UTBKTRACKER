// Fase Fundamental (7-Day Gate) — YouTube Playlist Video Checklist & Inline Player
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;
  var useEffect = React.useEffect;

  UTBK.Fundamental = function Fundamental(props) {
    var userData = props.userData;
    var onStartFundamental = props.onStartFundamental;
    var onToggleItem = props.onToggleItem;
    var onConfirmUnlock = props.onConfirmUnlock;
    var onNavigate = props.onNavigate;
    var Icons = UTBK.Icons;

    var playlists = UTBK.FUNDAMENTAL_PLAYLISTS || [];
    var allVideos = UTBK.FUNDAMENTAL_ITEMS || [];

    var nowState = useState(Date.now());
    var nowMs = nowState[0];
    var setNowMs = nowState[1];

    var activePlState = useState(playlists[0] ? playlists[0].id : 'matematika');
    var activePlaylistId = activePlState[0];
    var setActivePlaylistId = activePlState[1];

    var statusFilterState = useState('ALL'); // 'ALL' | 'TODO' | 'DONE'
    var statusFilter = statusFilterState[0];
    var setStatusFilter = statusFilterState[1];

    var searchState = useState('');
    var searchQuery = searchState[0];
    var setSearchQuery = searchState[1];

    var playingState = useState(null); // item.id currently playing inline
    var playingItemId = playingState[0];
    var setPlayingItemId = playingState[1];

    var confirmModalState = useState(false);
    var showConfirmModal = confirmModalState[0];
    var setShowConfirmModal = confirmModalState[1];

    var fundamental = userData.fundamental || { startedAt: null, completed: false, checkedIds: [] };
    var startedAt = fundamental.startedAt;
    var completed = Boolean(fundamental.completed);

    // Filter checkedIds strictly to valid current YouTube video IDs
    var validIdSet = {};
    allVideos.forEach(function (v) { validIdSet[v.id] = true; });
    var checkedIds = (fundamental.checkedIds || []).filter(function (id) { return Boolean(validIdSet[id]); });
    var checkedSet = {};
    checkedIds.forEach(function (id) { checkedSet[id] = true; });

    useEffect(function () {
      if (!startedAt || completed) return;
      var t = setInterval(function () {
        setNowMs(Date.now());
      }, 1000);
      return function () { clearInterval(t); };
    }, [startedAt, completed]);

    var totalItems = allVideos.length;
    var doneCount = checkedIds.length;
    var progressPct = totalItems ? Math.round((doneCount / totalItems) * 100) : 0;

    // 7-day countdown strictly from startedAt
    var SEVEN_DAYS_MS = UTBK.FUNDAMENTAL_DAYS * 24 * 60 * 60 * 1000;
    var endMs = startedAt ? new Date(startedAt).getTime() + SEVEN_DAYS_MS : 0;
    var remMs = startedAt ? Math.max(0, endMs - nowMs) : SEVEN_DAYS_MS;
    var isExpired = Boolean(startedAt && remMs <= 0);
    var remDays = Math.floor(remMs / (1000 * 60 * 60 * 24));
    var remHours = Math.floor((remMs / (1000 * 60 * 60)) % 24);
    var remMins = Math.floor((remMs / (1000 * 60)) % 60);
    var remSecs = Math.floor((remMs / 1000) % 60);

    var activePlaylist = playlists.find(function (p) { return p.id === activePlaylistId; }) || playlists[0];
    var playlistVideos = allVideos.filter(function (v) { return v.playlistId === activePlaylistId; });
    var playlistDoneCount = playlistVideos.filter(function (v) { return Boolean(checkedSet[v.id]); }).length;
    var playlistPct = playlistVideos.length ? Math.round((playlistDoneCount / playlistVideos.length) * 100) : 0;

    var nextUnwatched = playlistVideos.find(function (v) { return !checkedSet[v.id]; }) || null;

    var visibleVideos = playlistVideos.filter(function (v) {
      var isDone = Boolean(checkedSet[v.id]);
      if (statusFilter === 'TODO' && isDone) return false;
      if (statusFilter === 'DONE' && !isDone) return false;
      if (searchQuery.trim()) {
        var q = searchQuery.trim().toLowerCase();
        var hay = (v.title + ' langkah ' + v.order).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    function handleCheckAndNext(item) {
      if (!startedAt) onStartFundamental();
      if (!checkedSet[item.id]) {
        onToggleItem(item.id);
      }
      // Advance inline player to the next unwatched video in this playlist
      var idx = playlistVideos.findIndex(function (v) { return v.id === item.id; });
      var nextVid = null;
      for (var i = idx + 1; i < playlistVideos.length; i++) {
        if (!checkedSet[playlistVideos[i].id]) {
          nextVid = playlistVideos[i];
          break;
        }
      }
      setPlayingItemId(nextVid ? nextVid.id : null);
    }

    function getAccentClasses(color) {
      if (color === 'pink') {
        return {
          bar: 'bg-pink-500',
          badge: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30',
          ring: 'border-pink-400 dark:border-pink-500 bg-pink-50/50 dark:bg-pink-500/10',
        };
      }
      if (color === 'indigo') {
        return {
          bar: 'bg-indigo-500',
          badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
          ring: 'border-indigo-400 dark:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10',
        };
      }
      return {
        bar: 'bg-amber-500',
        badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
        ring: 'border-amber-400 dark:border-amber-500 bg-amber-50/50 dark:bg-amber-500/10',
      };
    }

    return html`
      <div className="space-y-6 animate-page-enter">
        <!-- Page Header -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-bold mb-1.5">
              <${Icons.PlayCircle} className="w-3.5 h-3.5" /> GATE 7 HARI • CHECKLIST PLAYLIST YOUTUBE
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Fase Fundamental
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Tonton 3 playlist YouTube SNBT Alternatifa (Matematika, Bahasa Indonesia, & Penalaran Matematika) lalu checklist tiap video yang sudah selesai ditonton.
            </p>
          </div>
          ${completed && html`
            <button
              onClick=${function () { onNavigate('practice'); }}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm flex items-center gap-2 shrink-0 transition-colors"
            >
              <${Icons.Sparkles} className="w-4 h-4" />
              <span>Buka Latihan Soal AI Penuh</span>
            </button>
          `}
        </div>

        <!-- Gate State Banner: Not Started vs Active 7-Day Countdown vs Completed -->
        ${!startedAt ? html`
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-brand-600 to-violet-700 text-white p-6 sm:p-8 shadow-soft">
            <div className="absolute inset-0 opacity-15" style=${{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold mb-4">
                <${Icons.Clock} className="w-3.5 h-3.5" /> TIMER 7 HARI BELUM BERJALAN
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                Tonton & Checklist ${totalItems} Video Fundamental dalam 7 Hari!
              </h2>
              <p className="text-sm sm:text-base text-indigo-100 mt-2.5 leading-relaxed">
                Batas waktu <strong>7 hari Fase Fundamental baru mulai berjalan</strong> tepat saat kamu menekan tombol di bawah. Kamu bisa menonton langsung di dalam aplikasi atau buka di YouTube, lalu centang video yang sudah selesai ditonton untuk membuka akses penuh <strong>Fase Intensif / Drilling AI</strong>!
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick=${onStartFundamental}
                  className="px-6 py-3.5 rounded-2xl bg-white text-brand-700 hover:bg-indigo-50 font-display font-bold text-sm sm:text-base shadow-lg hover:scale-[1.02] active:scale-[0.99] transition-all flex items-center gap-2"
                >
                  <${Icons.Play} className="w-4 h-4 fill-current" />
                  <span>Mulai Perjalanan UTBK</span>
                </button>
                <span className="text-xs text-indigo-200">
                  * 3 Playlist YouTube siap ditonton • Progres tersimpan otomatis
                </span>
              </div>
            </div>
          </div>
        ` : completed ? html`
          <div className="rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <${Icons.Award} className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-100">FASE FUNDAMENTAL TUNTAS ✓</div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl mt-0.5">
                  Akses Fase Intensif / Drilling Sudah Terbuka Penuh!
                </h2>
                <p className="text-xs sm:text-sm text-emerald-50 mt-1">
                  Progres video ditonton: ${doneCount} / ${totalItems} video (${progressPct}%). Kamu tetap bisa lanjut menonton & checklist video lainnya kapan saja.
                </p>
              </div>
            </div>
            <button
              onClick=${function () { onNavigate('practice'); }}
              className="px-5 py-2.5 rounded-xl bg-white text-emerald-700 font-bold text-sm hover:bg-emerald-50 shrink-0 transition-colors"
            >
              Mulai Drilling AI →
            </button>
          </div>
        ` : html`
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <!-- 7-Day Live Countdown -->
            <div className="lg:col-span-6 rounded-3xl bg-slate-900 dark:bg-[#111827] border border-slate-800 text-white p-6 shadow-soft">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 uppercase tracking-wider">
                  <${Icons.Clock} className="w-4 h-4" /> Countdown Khusus 7 Hari
                </span>
                <span className="text-[11px] text-slate-400">
                  Dimulai: ${UTBK.formatDateID(UTBK.toDateKey(startedAt))}
                </span>
              </div>

              ${isExpired ? html`
                <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-400/40 mt-2">
                  <div className="font-bold text-amber-200 text-sm">Waktu 7 Hari Fase Fundamental Telah Berakhir!</div>
                  <p className="text-xs text-amber-100/90 mt-1">
                    Kamu sudah melewati masa 7 hari. Konfirmasi sekarang untuk membuka akses penuh ke Fase Intensif / Drilling.
                  </p>
                  <button
                    onClick=${function () { setShowConfirmModal(true); }}
                    className="mt-3 px-4 py-2 rounded-xl bg-amber-400 text-slate-900 font-bold text-xs hover:bg-amber-300 transition-colors"
                  >
                    Konfirmasi & Buka Fase Intensif →
                  </button>
                </div>
              ` : html`
                <div className="grid grid-cols-4 gap-2.5 mt-3">
                  ${[
                    { val: remDays, label: 'HARI' },
                    { val: String(remHours).padStart(2, '0'), label: 'JAM' },
                    { val: String(remMins).padStart(2, '0'), label: 'MENIT' },
                    { val: String(remSecs).padStart(2, '0'), label: 'DETIK' },
                  ].map(function (u) {
                    return html`
                      <div key=${u.label} className="rounded-2xl bg-white/10 border border-white/10 py-3 text-center">
                        <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums">${u.val}</div>
                        <div className="text-[10px] font-semibold text-slate-300 mt-1">${u.label}</div>
                      </div>
                    `;
                  })}
                </div>
              `}
            </div>

            <!-- Overall Video Progress -->
            <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display font-bold text-base text-slate-900 dark:text-white">
                    Total Progres Nonton (3 Playlist)
                  </div>
                  <div className="font-display font-extrabold text-2xl text-brand-600 dark:text-brand-400 tabular-nums">
                    ${progressPct}%
                  </div>
                </div>
                <div className="mt-3 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-brand-500 to-emerald-500 transition-all duration-500"
                    style=${{ width: progressPct + '%' }}
                  ></div>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  <strong>${doneCount} dari ${totalItems} video</strong> selesai ditonton. Target santai: ~17 video pendek per hari selama 7 hari!
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  Akses Fase Intensif terbuka otomatis saat 100% atau setelah konfirmasi.
                </span>
                ${!completed && html`
                  <button
                    onClick=${function () { setShowConfirmModal(true); }}
                    className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline shrink-0"
                  >
                    Konfirmasi Buka Fase Intensif
                  </button>
                `}
              </div>
            </div>
          </div>
        `}

        <!-- 3 Official YouTube Playlist Selector Cards -->
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${playlists.map(function (pl, idx) {
            var vids = allVideos.filter(function (v) { return v.playlistId === pl.id; });
            var plDone = vids.filter(function (v) { return Boolean(checkedSet[v.id]); }).length;
            var pct = vids.length ? Math.round((plDone / vids.length) * 100) : 0;
            var isSelected = pl.id === activePlaylistId;
            var accent = getAccentClasses(pl.color);

            return html`
              <div
                key=${pl.id}
                onClick=${function () {
                  setActivePlaylistId(pl.id);
                  setPlayingItemId(null);
                  setSearchQuery('');
                }}
                className=${'p-5 rounded-3xl border cursor-pointer transition-all flex flex-col justify-between gap-3 ' +
                  (isSelected
                    ? accent.ring + ' shadow-sm ring-1 ring-current/10'
                    : 'bg-white dark:bg-[#111827] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700')}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className=${'px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ' + accent.badge}>
                      Playlist #${idx + 1} • ${vids.length} Video
                    </span>
                    <a
                      href=${pl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick=${function (e) { e.stopPropagation(); }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-500/20 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors shrink-0"
                      title="Buka playlist lengkap di YouTube"
                    >
                      <span>YouTube</span>
                      <${Icons.ExternalLink} className="w-3 h-3" />
                    </a>
                  </div>

                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mt-2.5 leading-snug">
                    ${pl.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    ${pl.desc}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                      ${plDone} / ${vids.length} selesai
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">${pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className=${'h-full rounded-full transition-all duration-500 ' + (pct === 100 ? 'bg-emerald-500' : accent.bar)}
                      style=${{ width: pct + '%' }}
                    ></div>
                  </div>
                </div>
              </div>
            `;
          })}
        </div>

        <!-- Active Playlist Checklist Panel -->
        ${activePlaylist && html`
          <div className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-soft space-y-5">
            <!-- Active Playlist Header + Continue CTA -->
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white">
                    ${activePlaylist.title}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                    ${playlistDoneCount}/${playlistVideos.length} (${playlistPct}%)
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Channel: <strong>${activePlaylist.channel}</strong> • Klik judul/tombol untuk menonton di sini atau buka langsung di YouTube.
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                ${nextUnwatched && html`
                  <button
                    onClick=${function () {
                      if (!startedAt) onStartFundamental();
                      setStatusFilter('ALL');
                      setSearchQuery('');
                      setPlayingItemId(nextUnwatched.id);
                    }}
                    className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <${Icons.Play} className="w-3.5 h-3.5 fill-current" />
                    <span>Lanjut Video #${String(nextUnwatched.order).padStart(2, '0')}</span>
                  </button>
                `}
                <a
                  href=${activePlaylist.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Buka Playlist YouTube</span>
                  <${Icons.ExternalLink} className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <!-- Search & Status Filter Strip -->
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                ${[
                  { id: 'ALL', label: 'Semua (' + playlistVideos.length + ')' },
                  { id: 'TODO', label: 'Belum Ditonton (' + (playlistVideos.length - playlistDoneCount) + ')' },
                  { id: 'DONE', label: 'Sudah Ditonton (' + playlistDoneCount + ')' },
                ].map(function (tb) {
                  return html`
                    <button
                      key=${tb.id}
                      onClick=${function () { setStatusFilter(tb.id); }}
                      className=${'px-3 py-1.5 rounded-xl text-xs font-bold transition-all ' +
                        (statusFilter === tb.id
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700')}
                    >
                      ${tb.label}
                    </button>
                  `;
                })}
              </div>

              <div className="relative w-full sm:w-64">
                <${Icons.Search} className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value=${searchQuery}
                  onInput=${function (e) { setSearchQuery(e.target.value); }}
                  placeholder="Cari judul video..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
              </div>
            </div>

            <!-- Video Checklist Rows -->
            ${!visibleVideos.length ? html`
              <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                ${statusFilter === 'TODO' && playlistDoneCount === playlistVideos.length
                  ? '🎉 Semua video di playlist ini sudah selesai ditonton!'
                  : 'Tidak ada video yang cocok dengan pencarian atau filter ini.'}
              </div>
            ` : html`
              <div className="space-y-2.5">
                ${visibleVideos.map(function (vid) {
                  var isChecked = Boolean(checkedSet[vid.id]);
                  var isPlaying = playingItemId === vid.id;
                  var embedUrl = 'https://www.youtube.com/embed/' + vid.videoId + '?list=' + vid.ytListId + '&rel=0';

                  return html`
                    <div
                      key=${vid.id}
                      className=${'rounded-2xl border transition-all overflow-hidden ' +
                        (isPlaying
                          ? 'bg-brand-50/40 dark:bg-brand-500/10 border-brand-400 dark:border-brand-500/60 shadow-xs'
                          : isChecked
                          ? 'bg-emerald-50/50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700')}
                    >
                      <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          <!-- Checklist Button -->
                          <button
                            onClick=${function () {
                              if (!startedAt) onStartFundamental();
                              onToggleItem(vid.id);
                            }}
                            title=${isChecked ? 'Batalkan tanda selesai' : 'Tandai selesai ditonton'}
                            className=${'mt-0.5 sm:mt-0 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ' +
                              (isChecked
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-brand-500')}
                            aria-label=${'Checklist ' + vid.title}
                          >
                            ${isChecked && html`<${Icons.Check} className="w-3.5 h-3.5" />`}
                          </button>

                          <!-- Episode Number -->
                          <span className=${'px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums shrink-0 ' +
                            (isChecked
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                              : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300')}>
                            #${String(vid.order).padStart(2, '0')}
                          </span>

                          <!-- Video Title & Duration -->
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick=${function () { setPlayingItemId(isPlaying ? null : vid.id); }}
                              className=${'text-left text-sm font-semibold leading-snug hover:text-brand-600 dark:hover:text-brand-400 transition-colors ' +
                                (isChecked ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white')}
                            >
                              ${vid.title}
                            </button>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                              ${vid.duration && html`
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <${Icons.Clock} className="w-3 h-3" /> ${vid.duration}
                                </span>
                              `}
                              ${isChecked && html`<span className="text-emerald-600 dark:text-emerald-400 font-semibold">• Selesai ditonton</span>`}
                            </div>
                          </div>
                        </div>

                        <!-- Action Buttons: Inline Player + Direct YouTube Link -->
                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick=${function () { setPlayingItemId(isPlaying ? null : vid.id); }}
                            className=${'px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ' +
                              (isPlaying
                                ? 'bg-brand-600 text-white'
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-400')}
                          >
                            <${Icons.PlayCircle} className="w-3.5 h-3.5" />
                            <span>${isPlaying ? 'Tutup Video' : 'Tonton di Sini'}</span>
                          </button>

                          <a
                            href=${vid.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                            title="Buka video ini di YouTube"
                          >
                            <span>YouTube</span>
                            <${Icons.ExternalLink} className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      <!-- Expandable Inline YouTube Embed Player -->
                      ${isPlaying && html`
                        <div className="px-4 pb-4 space-y-3 border-t border-brand-200/70 dark:border-brand-500/20 pt-3 bg-white/70 dark:bg-slate-950/40">
                          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 shadow-md">
                            <iframe
                              src=${embedUrl}
                              title=${vid.title}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                            ></iframe>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Sudah paham & selesai menonton video ini? Klik tombol di kanan untuk checklist!
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick=${function () { handleCheckAndNext(vid); }}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                              >
                                <${Icons.CheckCircle} className="w-4 h-4" />
                                <span>${isChecked ? 'Lanjut Video Berikutnya →' : 'Selesai Nonton & Lanjut →'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      `}
                    </div>
                  `;
                })}
              </div>
            `}
          </div>
        `}

        <!-- Confirmation Modal to Unlock Intensive Phase -->
        ${showConfirmModal && html`
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick=${function () { setShowConfirmModal(false); }}></div>
            <div className="relative w-full max-w-md bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl animate-modal-pop">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Konfirmasi Buka Fase Intensif?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Dengan mengonfirmasi, akses penuh ke <strong>Latihan Soal AI (HOTS & Drilling)</strong> akan langsung terbuka. Tenang, daftar 3 playlist YouTube Fundamental dan checklist videomu tetap bisa kamu tonton & lanjutkan kapan saja!
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  onClick=${function () { setShowConfirmModal(false); }}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  onClick=${function () {
                    setShowConfirmModal(false);
                    onConfirmUnlock();
                  }}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  Ya, Buka Fase Intensif!
                </button>
              </div>
            </div>
          </div>
        `}
      </div>
    `;
  };
})(window.UTBK);
