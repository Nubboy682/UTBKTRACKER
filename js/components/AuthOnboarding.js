// Authentication (Register/Login) & 2-Step Onboarding (PTN Wishlist + Honest 7-Subtest Questionnaire)
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;

  UTBK.AuthScreen = function AuthScreen(props) {
    var onAuthSuccess = props.onAuthSuccess;
    var theme = props.theme;
    var onToggleTheme = props.onToggleTheme;
    var Icons = UTBK.Icons;

    var modeState = useState('register'); // 'login' | 'register'
    var mode = modeState[0];
    var setMode = modeState[1];

    var idState = useState('');
    var identifier = idState[0];
    var setIdentifier = idState[1];

    var nickState = useState('');
    var nickname = nickState[0];
    var setNickname = nickState[1];

    var passState = useState('');
    var password = passState[0];
    var setPassword = passState[1];

    var showPassState = useState(false);
    var showPass = showPassState[0];
    var setShowPass = showPassState[1];

    var errState = useState('');
    var errorMsg = errState[0];
    var setErrorMsg = errState[1];

    var loadingState = useState(false);
    var loading = loadingState[0];
    var setLoading = loadingState[1];

    var cloudOn = UTBK.Cloud.enabled();
    var existingUsers = cloudOn ? [] : UTBK.Storage.getUsers();

    function finishCloud(user, data, isNew) {
      UTBK.Storage.saveUserData(user.id, data);
      UTBK.Storage.setSession(user);
      setLoading(false);
      onAuthSuccess(user, UTBK.Storage.loadUserData(user.id, user), isNew);
    }

    function handleCloudSubmit() {
      var cleanId = identifier.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanId)) { setErrorMsg('Masukkan alamat email yang valid (contoh: raka@gmail.com).'); return; }
      if (password.length < 6) { setErrorMsg('Password minimal 6 karakter.'); return; }
      if (mode === 'register' && nickname.trim().length < 2) { setErrorMsg('Nama panggilan minimal 2 karakter.'); return; }
      setLoading(true);
      if (mode === 'register') {
        UTBK.Cloud.signUp(cleanId, nickname.trim(), password).then(function (r) {
          if (!r.ok) { setLoading(false); setErrorMsg(r.error); return; }
          var user = { id: r.userId, identifier: cleanId, nickname: nickname.trim(), createdAt: new Date().toISOString() };
          var data = UTBK.createDefaultUserData(user);
          UTBK.Storage.saveUserData(user.id, data);
          UTBK.Cloud.pushData(UTBK.Storage.loadUserData(user.id, user));
          finishCloud(user, data, true);
        });
      } else {
        UTBK.Cloud.signIn(cleanId, password).then(function (r) {
          if (!r.ok) { setLoading(false); setErrorMsg(r.error); return; }
          var user = { id: r.userId, identifier: r.identifier || cleanId, nickname: r.nickname || cleanId, createdAt: new Date().toISOString() };
          UTBK.Cloud.fetchData().then(function (remote) {
            var data = remote && remote.ok && remote.data ? remote.data : UTBK.createDefaultUserData(user);
            if (!(remote && remote.ok && remote.data)) UTBK.Cloud.pushData(data);
            finishCloud(user, data, false);
          });
        });
      }
    }

    function handleSubmit(e) {
      e.preventDefault();
      setErrorMsg('');
      if (cloudOn) { handleCloudSubmit(); return; }
      if (mode === 'register') {
        var res = UTBK.Storage.register(identifier, nickname, password);
        if (!res.ok) {
          setErrorMsg(res.error);
          return;
        }
        onAuthSuccess(res.user, res.data, true);
      } else {
        var resLogin = UTBK.Storage.login(identifier, password);
        if (!resLogin.ok) {
          setErrorMsg(resLogin.error);
          return;
        }
        onAuthSuccess(resLogin.user, resLogin.data, false);
      }
    }

    return html`
      <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#0B0F19]">
        <!-- Top theme toggle -->
        <button
          onClick=${onToggleTheme}
          className="fixed top-4 right-4 z-20 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-sm hover:scale-105 transition-transform"
        >
          <${theme === 'dark' ? Icons.Sun : Icons.Moon} className="w-4 h-4" />
          <span>${theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <!-- Left Branding Hero Panel -->
        <div className="lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-brand-600 via-indigo-600 to-violet-700 text-white p-8 sm:p-12 flex flex-col justify-between">
          <div className="absolute inset-0 opacity-15" style=${{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '22px 22px' }}></div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 mb-8">
              <${Icons.GraduationCap} className="w-5 h-5" />
              <span className="font-display font-bold text-sm tracking-wide">UTBK TRACKER • 2026–2027</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-tight tracking-tight max-w-lg">
              120 Hari Terarah Menuju PTN Impianmu.
            </h1>
            <p className="mt-4 text-indigo-100 text-sm sm:text-base max-w-md leading-relaxed">
              Platform jurnal & pelacak persiapan UTBK adaptif untuk siswa kelas 12 SMA — mulai dari Fase Fundamental 7 hari, target 30 soal adaptif, Latihan Soal AI, Tryout Tracker, hingga Mistake Vault Spaced Repetition.
            </p>
          </div>

          <div className="relative z-10 mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <div className="text-xl font-display font-bold">120 Hari</div>
              <div className="text-xs text-indigo-100 mt-0.5">21 Des 2026 – 20 Apr 2027</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <div className="text-xl font-display font-bold">7 Subtes</div>
              <div className="text-xs text-indigo-100 mt-0.5">PU, PPU, PBM, PK, LIP, LBE, PM</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <div className="text-xl font-display font-bold">Adaptif</div>
              <div className="text-xs text-indigo-100 mt-0.5">Porsi 30 soal/hari otomatis</div>
            </div>
          </div>
        </div>

        <!-- Right Form Panel -->
        <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md animate-page-enter">
            <!-- Mode Switch Tabs -->
            <div className="p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 grid grid-cols-2 mb-6">
              <button
                type="button"
                onClick=${function () { setMode('register'); setErrorMsg(''); }}
                className=${'py-2.5 rounded-xl text-sm font-semibold transition-all ' +
                  (mode === 'register'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white')}
              >
                Daftar Akun Baru
              </button>
              <button
                type="button"
                onClick=${function () { setMode('login'); setErrorMsg(''); }}
                className=${'py-2.5 rounded-xl text-sm font-semibold transition-all ' +
                  (mode === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white')}
              >
                Masuk (Login)
              </button>
            </div>

            <div className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft">
              <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                ${mode === 'register' ? 'Mulai Perjalananmu' : 'Selamat Datang Kembali!'}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                ${mode === 'register'
                  ? 'Buat akun untuk menyimpan progres, grafik TO, dan jurnal secara persisten di perangkatmu.'
                  : 'Masuk untuk melanjutkan target harian dan menjaga streak belajarmu.'}
              </p>

              ${errorMsg && html`
                <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs sm:text-sm text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <${Icons.AlertTriangle} className="w-4 h-4 shrink-0" />
                  <span>${errorMsg}</span>
                </div>
              `}

              <form onSubmit=${handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    ${cloudOn ? 'Email' : 'Username atau Email'}
                  </label>
                  <input
                    type=${cloudOn ? 'email' : 'text'}
                    required
                    value=${identifier}
                    onInput=${function (e) { setIdentifier(e.target.value); }}
                    placeholder=${cloudOn ? 'contoh: raka@gmail.com' : 'contoh: raka.utbk atau raka@email.com'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition-all"
                  />
                </div>

                ${mode === 'register' && html`
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nama Panggilan (tampil di Dashboard)
                    </label>
                    <input
                      type="text"
                      required
                      value=${nickname}
                      onInput=${function (e) { setNickname(e.target.value); }}
                      placeholder="contoh: Raka, Nadia, Videl"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition-all"
                    />
                  </div>
                `}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type=${showPass ? 'text' : 'password'}
                      required
                      value=${password}
                      onInput=${function (e) { setPassword(e.target.value); }}
                      placeholder=${cloudOn ? 'Minimal 6 karakter' : 'Minimal 4 karakter'}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick=${function () { setShowPass(!showPass); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      aria-label="Tampilkan/Sembunyikan password"
                    >
                      <${showPass ? Icons.EyeOff : Icons.Eye} className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled=${loading}
                  className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 active:scale-[0.99] text-white font-semibold text-sm shadow-sm shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <span>${loading ? 'Memproses...' : mode === 'register' ? 'Daftar & Mulai Onboarding' : 'Masuk ke Dashboard'}</span>
                  <${Icons.ChevronRight} className="w-4 h-4" />
                </button>
              </form>

              ${existingUsers.length > 0 && mode === 'login' && html`
                <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] font-medium text-slate-400 mb-2">Akun tersimpan di browser ini:</div>
                  <div className="flex flex-wrap gap-1.5">
                    ${existingUsers.map(function (u) {
                      return html`
                        <button
                          key=${u.id}
                          type="button"
                          onClick=${function () { setIdentifier(u.identifier); }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-500/20 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
                        >
                          ${u.nickname} (${u.identifier})
                        </button>
                      `;
                    })}
                  </div>
                </div>
              `}

              <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                <${Icons.ShieldCheck} className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>${cloudOn ? 'Akunmu tersimpan di cloud: bisa login dari device mana pun, progres tersinkron otomatis.' : 'Mode lokal: data tersimpan di browser ini saja (aktifkan cloud lewat SETUP_CLOUD.md untuk login lintas device).'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // 2-Step Onboarding Flow (Wishlist PTN + Honest 7-Subtest Questionnaire)
  UTBK.OnboardingScreen = function OnboardingScreen(props) {
    var userData = props.userData;
    var onComplete = props.onComplete;
    var theme = props.theme;
    var onToggleTheme = props.onToggleTheme;
    var Icons = UTBK.Icons;

    var stepState = useState(1);
    var step = stepState[0];
    var setStep = stepState[1];

    var ptnState = useState((userData.wishlist && userData.wishlist.ptn) || '');
    var ptn = ptnState[0];
    var setPtn = ptnState[1];

    var majorState = useState((userData.wishlist && userData.wishlist.major) || '');
    var major = majorState[0];
    var setMajor = majorState[1];

    var scoreState = useState((userData.wishlist && userData.wishlist.targetScore) || 700);
    var targetScore = scoreState[0];
    var setTargetScore = scoreState[1];

    var motivState = useState((userData.wishlist && userData.wishlist.motivation) || '');
    var motivation = motivState[0];
    var setMotivation = motivState[1];

    var dailyState = useState((userData.settings && userData.settings.dailyTarget) || 30);
    var dailyTarget = dailyState[0];
    var setDailyTarget = dailyState[1];

    var qState = useState(Object.assign({ PU: 3, PPU: 3, PBM: 3, PK: 3, LIP: 3, LBE: 3, PM: 3 }, userData.questionnaire || {}));
    var scores = qState[0];
    var setScores = qState[1];

    var errState = useState('');
    var errMsg = errState[0];
    var setErrMsg = errState[1];

    var previewDist = UTBK.calculateAdaptiveDistribution(scores, dailyTarget);

    function handleNextStep(e) {
      e.preventDefault();
      if (!ptn.trim() || !major.trim()) {
        setErrMsg('Isi nama PTN dan Jurusan impianmu terlebih dahulu ya!');
        return;
      }
      setErrMsg('');
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleFinish() {
      onComplete({
        wishlist: {
          ptn: ptn.trim(),
          major: major.trim(),
          targetScore: Math.max(300, Math.min(1000, Number(targetScore) || 700)),
          motivation: motivation.trim(),
        },
        questionnaire: scores,
        dailyTarget: Math.max(7, Math.min(120, Number(dailyTarget) || 30)),
      });
    }

    return html`
      <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] py-8 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto animate-page-enter">
          <!-- Top Bar -->
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white">
                <${Icons.GraduationCap} className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 dark:text-white leading-tight">
                  Halo, ${userData.profile.nickname}!
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Langkah ${step} dari 2 • Pengaturan Awal UTBK Tracker
                </div>
              </div>
            </div>
            <button
              onClick=${onToggleTheme}
              className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            >
              <${theme === 'dark' ? Icons.Sun : Icons.Moon} className="w-4 h-4" />
            </button>
          </div>

          <!-- Progress Stepper -->
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className=${'p-3 rounded-2xl border flex items-center gap-3 ' +
              (step === 1 ? 'bg-white dark:bg-[#111827] border-brand-400 dark:border-brand-500 shadow-sm' : 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30')}>
              <div className=${'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ' +
                (step === 1 ? 'bg-brand-600 text-white' : 'bg-emerald-500 text-white')}>
                ${step === 1 ? '1' : html`<${Icons.Check} className="w-4 h-4" />`}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">Wishlist PTN & Target</div>
            </div>
            <div className=${'p-3 rounded-2xl border flex items-center gap-3 ' +
              (step === 2 ? 'bg-white dark:bg-[#111827] border-brand-400 dark:border-brand-500 shadow-sm' : 'bg-slate-100/80 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-70')}>
              <div className=${'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ' +
                (step === 2 ? 'bg-brand-600 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300')}>
                2
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">Kuesioner Jujur 7 Subtes</div>
            </div>
          </div>

          ${step === 1 ? html`
            <form onSubmit=${handleNextStep} className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 text-xs font-semibold mb-2">
                  <${Icons.Target} className="w-3.5 h-3.5" /> Impian & Motivasi
                </span>
                <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                  Tentukan Wishlist PTN & Jurusan Impianmu
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Target ini akan muncul di Dashboard dan menjadi garis patokan pada grafik Tryout-mu. Kamu bisa mengubahnya kapan saja.
                </p>
              </div>

              ${errMsg && html`
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300">
                  ${errMsg}
                </div>
              `}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    PTN Impian *
                  </label>
                  <input
                    type="text"
                    value=${ptn}
                    onInput=${function (e) { setPtn(e.target.value); }}
                    placeholder="Ketik nama PTN impianmu (contoh: Universitas Indonesia)"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    ${UTBK.PTN_SUGGESTIONS.slice(0, 6).map(function (sug) {
                      return html`
                        <button
                          key=${sug}
                          type="button"
                          onClick=${function () { setPtn(sug); }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-500/20 text-[11px] font-medium text-slate-600 dark:text-slate-300 transition-colors"
                        >
                          + ${sug}
                        </button>
                      `;
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Jurusan / Program Studi Impian *
                  </label>
                  <input
                    type="text"
                    value=${major}
                    onInput=${function (e) { setMajor(e.target.value); }}
                    placeholder="contoh: Ilmu Komputer, Pendidikan Dokter, Teknik Industri, Akuntansi"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Skor UTBK</label>
                      <span className="font-display font-bold text-lg text-brand-600 dark:text-brand-400 tabular-nums">${targetScore}</span>
                    </div>
                    <input
                      type="range"
                      min="450"
                      max="900"
                      step="5"
                      value=${targetScore}
                      onInput=${function (e) { setTargetScore(Number(e.target.value)); }}
                      className="w-full accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span>450</span>
                      <span>700 (Kompetitif)</span>
                      <span>900</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Soal / Hari</label>
                      <span className="font-display font-bold text-lg text-emerald-600 dark:text-emerald-400 tabular-nums">${dailyTarget} soal</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="60"
                      step="5"
                      value=${dailyTarget}
                      onInput=${function (e) { setDailyTarget(Number(e.target.value)); }}
                      className="w-full accent-emerald-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span>15</span>
                      <span>30 (Rekomendasi)</span>
                      <span>60</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Pesan Motivasi untuk Dirimu Sendiri (Opsional)
                  </label>
                  <input
                    type="text"
                    value=${motivation}
                    onInput=${function (e) { setMotivation(e.target.value); }}
                    placeholder="contoh: 120 hari konsisten demi jaket kuning & bikin orang tua bangga!"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm flex items-center gap-2 transition-all"
                >
                  <span>Lanjut ke Kuesioner Subtes</span>
                  <${Icons.ChevronRight} className="w-4 h-4" />
                </button>
              </div>
            </form>
          ` : html`
            <div className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                  Kuesioner Pemahaman Awal (7 Subtes Resmi)
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Nilai tingkat pemahamanmu saat ini pada skala 1 (Sangat Kurang Paham) hingga 5 (Sangat Paham).
                </p>
              </div>

              <!-- Mandatory Prominent Honesty Callout -->
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border-2 border-amber-300 dark:border-amber-500/40 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-200/70 dark:bg-amber-500/25 text-amber-800 dark:text-amber-300 shrink-0">
                  <${Icons.AlertTriangle} className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-amber-900 dark:text-amber-200">
                    PENTING: Jawab Sejujur Mungkin!
                  </div>
                  <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300/90 mt-0.5 leading-relaxed">
                    Jawab sejujur mungkin tanpa melebih-lebihkan — sistem akan membagi porsi <strong>${dailyTarget} soal & pengingat harianmu</strong> berdasarkan jawaban ini. Subtes yang lemah otomatis mendapat porsi latihan paling banyak agar skormu naik cepat!
                  </p>
                </div>
              </div>

              <!-- 7 Subtests Rating Cards -->
              <div className="space-y-3">
                ${UTBK.SUBTESTS.map(function (sub) {
                  var val = scores[sub.code] || 3;
                  var meta = UTBK.UNDERSTANDING_LABELS[val];
                  var distItem = previewDist.byCode[sub.code];
                  return html`
                    <div key=${sub.code} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className=${'px-2 py-0.5 rounded-md text-xs font-bold border ' + sub.bgLight + ' ' + sub.bgDark}>
                              ${sub.code}
                            </span>
                            <span className="font-semibold text-sm text-slate-900 dark:text-white">${sub.name}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${sub.description}</p>
                        </div>
                        <div className="text-left sm:text-right shrink-0">
                          <div className="text-xs font-bold text-brand-600 dark:text-brand-400 tabular-nums">
                            Porsi: ${distItem.quota} soal/hari
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">${meta.label}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-2">
                        ${[1, 2, 3, 4, 5].map(function (n) {
                          var selected = val === n;
                          var activeColor = n <= 2
                            ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                            : n === 3
                            ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                            : 'bg-emerald-500 text-white border-emerald-500 shadow-sm';
                          return html`
                            <button
                              key=${n}
                              type="button"
                              onClick=${function () {
                                var next = Object.assign({}, scores);
                                next[sub.code] = n;
                                setScores(next);
                              }}
                              className=${'py-2 px-1 rounded-xl border text-center transition-all ' +
                                (selected
                                  ? activeColor
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-400')}
                            >
                              <div className="text-sm font-bold leading-none">${n}</div>
                              <div className=${'text-[10px] mt-1 leading-tight hidden sm:block ' + (selected ? 'text-white/90' : 'text-slate-400')}>
                                ${n === 1 ? 'Sangat Kurang' : n === 2 ? 'Kurang' : n === 3 ? 'Cukup' : n === 4 ? 'Paham' : 'Sangat Paham'}
                              </div>
                            </button>
                          `;
                        })}
                      </div>
                    </div>
                  `;
                })}
              </div>

              <!-- Live Adaptive Formula Transparency Preview -->
              <div className="p-4 rounded-2xl bg-brand-50/70 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/30">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                    Pratinjau Pembagian Adaptif (${previewDist.totalTarget} Soal/Hari)
                  </span>
                  <span className="text-[11px] font-medium text-brand-600 dark:text-brand-400">
                    Rumus: bobot = 6 − skor
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  ${previewDist.prioritized.map(function (it) {
                    return html`
                      <div key=${it.code} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-brand-200/70 dark:border-slate-700 text-xs flex items-center gap-2">
                        <span className="font-bold text-slate-800 dark:text-white">${it.code}</span>
                        <span className="text-slate-400">•</span>
                        <span className="font-bold text-brand-600 dark:text-brand-400 tabular-nums">${it.quota} soal</span>
                        <span className="text-[10px] text-slate-500">(skor ${it.score})</span>
                      </div>
                    `;
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick=${function () { setStep(1); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
                >
                  <${Icons.ChevronLeft} className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="button"
                  onClick=${handleFinish}
                  className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm shadow-brand-500/25 flex items-center gap-2 transition-all"
                >
                  <span>Simpan & Buka Dashboard</span>
                  <${Icons.Sparkles} className="w-4 h-4" />
                </button>
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  };
})(window.UTBK);
