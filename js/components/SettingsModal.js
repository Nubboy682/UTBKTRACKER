// Profile, Wishlist PTN, Schedule Dates, Re-Assess 7-Subtest Questionnaire & JSON Backup Modal
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;

  UTBK.SettingsModal = function SettingsModal(props) {
    var userData = props.userData;
    var onClose = props.onClose;
    var onSaveSettings = props.onSaveSettings;
    var onImportBackup = props.onImportBackup;
    var onShowToast = props.onShowToast;
    var onDeleteAccount = props.onDeleteAccount;
    var Icons = UTBK.Icons;

    var delStepState = useState(0); // 0 = tertutup, 1 = konfirmasi akhir
    var delStep = delStepState[0];
    var setDelStep = delStepState[1];
    var delPassState = useState('');
    var delPass = delPassState[0];
    var setDelPass = delPassState[1];
    var delTextState = useState('');
    var delText = delTextState[0];
    var setDelText = delTextState[1];
    var delErrState = useState('');
    var delErr = delErrState[0];
    var setDelErr = delErrState[1];
    var delBusyState = useState(false);
    var delBusy = delBusyState[0];
    var setDelBusy = delBusyState[1];

    function submitDelete() {
      setDelErr('');
      setDelBusy(true);
      onDeleteAccount(delPass).then(function (r) {
        setDelBusy(false);
        if (r && !r.ok) setDelErr(r.error || 'Gagal menghapus akun.');
      });
    }

    var tabState = useState('profile'); // 'profile' | 'questionnaire' | 'backup'
    var tab = tabState[0];
    var setTab = tabState[1];

    var nickState = useState(userData.profile.nickname || '');
    var nickname = nickState[0];
    var setNickname = nickState[1];

    var ptnState = useState((userData.wishlist && userData.wishlist.ptn) || '');
    var ptn = ptnState[0];
    var setPtn = ptnState[1];

    var majorState = useState((userData.wishlist && userData.wishlist.major) || '');
    var major = majorState[0];
    var setMajor = majorState[1];

    var scoreState = useState((userData.wishlist && userData.wishlist.targetScore) || 700);
    var targetScore = scoreState[0];
    var setTargetScore = scoreState[1];

    var motState = useState((userData.wishlist && userData.wishlist.motivation) || '');
    var motivation = motState[0];
    var setMotivation = motState[1];

    var startState = useState((userData.settings && userData.settings.startDate) || UTBK.DEFAULT_START_DATE);
    var startDate = startState[0];
    var setStartDate = startState[1];

    var targetDateState = useState((userData.settings && userData.settings.targetDate) || UTBK.DEFAULT_TARGET_DATE);
    var targetDate = targetDateState[0];
    var setTargetDate = targetDateState[1];

    var dailyState = useState((userData.settings && userData.settings.dailyTarget) || UTBK.DEFAULT_DAILY_TARGET);
    var dailyTarget = dailyState[0];
    var setDailyTarget = dailyState[1];

    var qState = useState(Object.assign({ PU: 3, PPU: 3, PBM: 3, PK: 3, LIP: 3, LBE: 3, PM: 3 }, userData.questionnaire || {}));
    var scores = qState[0];
    var setScores = qState[1];

    var previewDist = UTBK.calculateAdaptiveDistribution(scores, dailyTarget);

    function handleSaveAll() {
      onSaveSettings({
        nickname: nickname.trim() || userData.profile.nickname,
        wishlist: {
          ptn: ptn.trim(),
          major: major.trim(),
          targetScore: Math.max(300, Math.min(1000, Number(targetScore) || 700)),
          motivation: motivation.trim(),
        },
        settings: {
          startDate: startDate || UTBK.DEFAULT_START_DATE,
          targetDate: targetDate || UTBK.DEFAULT_TARGET_DATE,
          dailyTarget: Math.max(7, Math.min(120, Number(dailyTarget) || 30)),
        },
        questionnaire: scores,
      });
      onClose();
    }

    function handleImportFile(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        onImportBackup(ev.target.result);
      };
      reader.readAsText(file);
    }

    return html`
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick=${onClose}></div>
        <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl animate-modal-pop overflow-hidden">
          <!-- Modal Header -->
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">Profil & Pengaturan</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Kelola Wishlist PTN, jadwal 120 hari, kuesioner adaptif, dan backup JSON.</p>
            </div>
            <button onClick=${onClose} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white">
              <${Icons.X} className="w-4 h-4" />
            </button>
          </div>

          <!-- Modal Tabs -->
          <div className="px-6 pt-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex gap-2 overflow-x-auto no-scrollbar">
            ${[
              { id: 'profile', label: 'Wishlist & Jadwal' },
              { id: 'questionnaire', label: 'Update Kuesioner (1–5)' },
              { id: 'backup', label: 'Ekspor / Impor JSON' },
              { id: 'danger', label: 'Hapus Akun' },
            ].map(function (t) {
              return html`
                <button
                  key=${t.id}
                  onClick=${function () { setTab(t.id); }}
                  className=${'px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ' +
                    (tab === t.id
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700')}
                >
                  ${t.label}
                </button>
              `;
            })}
          </div>

          <!-- Modal Body -->
          <div className="p-6 overflow-y-auto flex-1 space-y-5">
            ${tab === 'profile' && html`
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Panggilan</label>
                    <input
                      type="text"
                      value=${nickname}
                      onInput=${function (e) { setNickname(e.target.value); }}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Soal Harian (default 30)</label>
                    <input
                      type="number"
                      min="7"
                      max="120"
                      value=${dailyTarget}
                      onInput=${function (e) { setDailyTarget(Number(e.target.value)); }}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">PTN Impian</label>
                    <input
                      type="text"
                      value=${ptn}
                      onInput=${function (e) { setPtn(e.target.value); }}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Jurusan Impian</label>
                    <input
                      type="text"
                      value=${major}
                      onInput=${function (e) { setMajor(e.target.value); }}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Skor UTBK</label>
                    <input
                      type="number"
                      min="300"
                      max="1000"
                      value=${targetScore}
                      onInput=${function (e) { setTargetScore(Number(e.target.value)); }}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pesan Motivasi</label>
                    <input
                      type="text"
                      value=${motivation}
                      onInput=${function (e) { setMotivation(e.target.value); }}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white">Jadwal Countdown UTBK</span>
                    <button
                      type="button"
                      onClick=${function () {
                        setStartDate(UTBK.DEFAULT_START_DATE);
                        setTargetDate(UTBK.DEFAULT_TARGET_DATE);
                      }}
                      className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      Reset Default (21 Des 2026 – 20 Apr 2027)
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tanggal Mulai Perjalanan</label>
                      <input
                        type="date"
                        value=${startDate}
                        onInput=${function (e) { setStartDate(e.target.value); }}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tanggal Target Hari H UTBK</label>
                      <input
                        type="date"
                        value=${targetDate}
                        onInput=${function (e) { setTargetDate(e.target.value); }}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            `}

            ${tab === 'questionnaire' && html`
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300">
                  <strong>Perbarui secara jujur</strong> saat kemampuanmu meningkat — sistem otomatis menghitung ulang distribusi <strong>${dailyTarget} soal/hari</strong> dengan rumus <code className="font-mono">bobot = 6 − skor</code>.
                </div>

                <div className="space-y-2.5">
                  ${UTBK.SUBTESTS.map(function (sub) {
                    var val = scores[sub.code] || 3;
                    var dist = previewDist.byCode[sub.code];
                    return html`
                      <div key=${sub.code} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            ${sub.code} — ${sub.name}
                          </div>
                          <div className="text-[11px] text-brand-600 dark:text-brand-400 font-semibold">
                            Target baru: ${dist.quota} soal/hari • ${dist.meta.reminder}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          ${[1, 2, 3, 4, 5].map(function (n) {
                            var sel = val === n;
                            return html`
                              <button
                                key=${n}
                                type="button"
                                onClick=${function () {
                                  var next = Object.assign({}, scores);
                                  next[sub.code] = n;
                                  setScores(next);
                                }}
                                className=${'w-8 h-8 rounded-lg text-xs font-bold border transition-all ' +
                                  (sel
                                    ? 'bg-brand-600 text-white border-brand-600'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300')}
                              >
                                ${n}
                              </button>
                            `;
                          })}
                        </div>
                      </div>
                    `;
                  })}
                </div>
              </div>
            `}

            ${tab === 'danger' && html`
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30">
                  <div className="font-display font-bold text-sm text-rose-800 dark:text-rose-200">Zona Berbahaya: Hapus Akun Permanen</div>
                  <p className="text-xs text-rose-700 dark:text-rose-300 mt-1 leading-relaxed">
                    Seluruh data (checklist Fundamental, Tryout, Error Log, Mistake Vault, Jurnal, streak) akan dihapus selamanya dan tidak bisa dipulihkan. Unduh backup JSON dulu jika masih ingin menyimpannya.
                  </p>
                </div>
                ${delStep === 0 ? html`
                  <button type="button" onClick=${function () { setDelStep(1); }}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-2">
                    <${Icons.Trash} className="w-4 h-4" /><span>Hapus Akun Saya</span>
                  </button>
                ` : html`
                  <div className="p-4 rounded-2xl border-2 border-rose-300 dark:border-rose-500/50 space-y-3">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">Yakin ingin menghapus akun? Tindakan ini tidak bisa dibatalkan.</div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Masukkan password untuk verifikasi</label>
                      <input type="password" value=${delPass} onInput=${function (e) { setDelPass(e.target.value); }}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Ketik <strong>HAPUS</strong> untuk konfirmasi</label>
                      <input type="text" value=${delText} onInput=${function (e) { setDelText(e.target.value); }}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
                    </div>
                    ${delErr && html`<div className="text-xs font-medium text-rose-600 dark:text-rose-400">${delErr}</div>`}
                    <div className="flex gap-2">
                      <button type="button" onClick=${function () { setDelStep(0); setDelPass(''); setDelText(''); setDelErr(''); }}
                        className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300">Batal</button>
                      <button type="button" onClick=${submitDelete}
                        disabled=${delBusy || !delPass || delText.trim() !== 'HAPUS'}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-semibold">
                        ${delBusy ? 'Menghapus...' : 'Ya, Hapus Akun Permanen'}
                      </button>
                    </div>
                  </div>
                `}
              </div>
            `}

            ${tab === 'backup' && html`
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    Ekspor Backup Data (JSON)
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Simpan seluruh riwayat Tryout, Error Log, Mistake Vault (beserta screenshot), Jurnal, dan progresmu ke file <code className="font-mono">.json</code> agar aman saat pindah perangkat atau membersihkan cache browser.
                  </p>
                  <button
                    type="button"
                    onClick=${function () {
                      UTBK.Storage.exportJSON(userData);
                      onShowToast('File backup JSON berhasil diunduh!', 'success', 'Backup Berhasil');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <${Icons.Download} className="w-4 h-4" />
                    <span>Unduh Backup JSON</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    Impor / Pulihkan Data dari Backup JSON
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Pilih file backup <code className="font-mono">.json</code> dari UTBK Tracker untuk memulihkan seluruh data ke akun ini.
                  </p>
                  <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-brand-400 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 transition-colors">
                    <${Icons.Upload} className="w-4 h-4 text-brand-500" />
                    <span>Pilih File Backup (.json)</span>
                    <input type="file" accept=".json,application/json" onChange=${handleImportFile} className="hidden" />
                  </label>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                  <${Icons.ShieldCheck} className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Struktur data terpisah per koleksi (<code className="font-mono">profile, wishlist, questionnaire, dailyLogs, tryouts, errorLogs, mistakeVault, timerSessions, journalEntries</code>) sehingga siap dimigrasikan ke Supabase atau Firebase kapan saja.</span>
                </div>
              </div>
            `}
          </div>

          <!-- Modal Footer -->
          <div className="px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50/70 dark:bg-slate-900/50">
            <button
              type="button"
              onClick=${onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Tutup
            </button>
            ${tab !== 'backup' && tab !== 'danger' && html`
              <button
                type="button"
                onClick=${handleSaveAll}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold shadow-xs"
              >
                Simpan Perubahan
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  };
})(window.UTBK);
