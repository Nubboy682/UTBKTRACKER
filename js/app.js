// Root UTBK Tracker Application Component
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;
  var useCallback = React.useCallback;

  function App() {
    // Load theme
    var themeState = useState(UTBK.Storage.getTheme());
    var theme = themeState[0];
    var setTheme = themeState[1];

    // Load active session & user data
    var initialSession = UTBK.Storage.getSession();
    var initialData = initialSession ? UTBK.Storage.loadUserData(initialSession.userId) : null;

    var sessionState = useState(initialSession);
    var session = sessionState[0];
    var setSession = sessionState[1];

    var dataState = useState(initialData);
    var userData = dataState[0];
    var setUserData = dataState[1];

    var tabState = useState('dashboard');
    var activeTab = tabState[0];
    var setActiveTab = tabState[1];

    var practiceJumpState = useState(null);
    var jumpSubtest = practiceJumpState[0];
    var setJumpSubtest = practiceJumpState[1];

    var settingsOpenState = useState(false);
    var settingsOpen = settingsOpenState[0];
    var setSettingsOpen = settingsOpenState[1];

    var toastsState = useState([]);
    var toasts = toastsState[0];
    var setToasts = toastsState[1];

    var showToast = useCallback(function (message, type, title) {
      var id = UTBK.uid('toast');
      setToasts(function (prev) {
        return prev.concat([{ id: id, message: message, type: type || 'success', title: title || '' }]).slice(-3);
      });
      setTimeout(function () {
        setToasts(function (prev) {
          return prev.filter(function (t) { return t.id !== id; });
        });
      }, 4200);
    }, []);

    function dismissToast(id) {
      setToasts(function (prev) { return prev.filter(function (t) { return t.id !== id; }); });
    }

    function toggleTheme() {
      var next = theme === 'dark' ? 'light' : 'dark';
      UTBK.Storage.setTheme(next);
      setTheme(next);
    }

    // Cloud sync (debounced) — aktif hanya jika Supabase dikonfigurasi
    var pushTimerRef = React.useRef(null);
    function scheduleCloudPush(data) {
      if (!UTBK.Cloud.enabled() || !UTBK.Cloud.getSession()) return;
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = setTimeout(function () { UTBK.Cloud.pushData(data); }, 1500);
    }

    // Tarik data terbaru dari cloud saat aplikasi dibuka (termasuk redirect konfirmasi email)
    React.useEffect(function () {
      if (!UTBK.Cloud.enabled()) return;
      UTBK.Cloud.consumeUrlSession().then(function (urlSess) {
        if (urlSess) {
          var u = { id: urlSess.userId, identifier: urlSess.identifier, nickname: urlSess.nickname || urlSess.identifier, createdAt: new Date().toISOString() };
          UTBK.Cloud.fetchData().then(function (rem) {
            var d = rem && rem.ok && rem.data ? rem.data : UTBK.createDefaultUserData(u);
            if (!(rem && rem.ok && rem.data)) UTBK.Cloud.pushData(d);
            UTBK.Storage.saveUserData(u.id, d);
            UTBK.Storage.setSession(u);
            setSession({ userId: u.id, identifier: u.identifier, nickname: u.nickname });
            setUserData(UTBK.Storage.loadUserData(u.id, u));
            showToast('Email terkonfirmasi! Selamat datang, ' + u.nickname + '!', 'success');
          });
          return;
        }
        if (!session || !UTBK.Cloud.getSession()) return;
        UTBK.Cloud.fetchData().then(function (r) {
          if (!r.ok || !r.data) return;
          setUserData(function (prev) {
            if (!prev || (r.data._updatedAt || 0) <= (prev._updatedAt || 0)) return prev;
            UTBK.Storage.saveUserData(session.userId, r.data);
            return UTBK.Storage.loadUserData(session.userId, prev.profile);
          });
        });
      });
    }, []);

    // Persist helper
    function updateUserData(updater) {
      setUserData(function (prev) {
        if (!prev) return prev;
        var next = typeof updater === 'function' ? updater(prev) : updater;
        var saveRes = UTBK.Storage.saveUserData(next.userId, next);
        if (!saveRes.ok) {
          showToast(saveRes.error, 'error', 'Gagal Menyimpan');
          return prev;
        }
        scheduleCloudPush(next);
        return next;
      });
    }

    // Auth Handlers
    function handleAuthSuccess(user, data, isNewUser) {
      setSession({ userId: user.id, identifier: user.identifier, nickname: user.nickname });
      setUserData(data);
      setActiveTab('dashboard');
      showToast(
        isNewUser ? 'Akun berhasil dibuat! Yuk lengkapi Wishlist PTN & Kuesioner Jujur.' : 'Selamat datang kembali, ' + user.nickname + '!',
        'success'
      );
    }

    function finishLogout(msg) {
      UTBK.Storage.logout();
      setSession(null);
      setUserData(null);
      setSettingsOpen(false);
      showToast(msg, 'info');
    }

    function handleLogout() {
      if (!UTBK.Cloud.enabled() || !userData) {
        finishLogout('Berhasil keluar. Semua progresmu tetap tersimpan aman.');
        return;
      }
      clearTimeout(pushTimerRef.current);
      var uid = userData.userId;
      UTBK.Cloud.pushData(userData).then(function (r) {
        if (r.ok) {
          UTBK.Cloud.signOut();
          UTBK.Storage.clearLocalData(uid);
          finishLogout('Berhasil keluar. Progresmu aman di cloud, login dari device mana pun.');
        } else {
          showToast('Gagal menyinkronkan ke cloud (cek koneksi). Logout dibatalkan agar progres tidak hilang.', 'error', 'Sinkronisasi Gagal');
        }
      });
    }

    function handleDeleteAccount(password) {
      var uid = userData.userId;
      if (UTBK.Cloud.enabled()) {
        return UTBK.Cloud.signIn(userData.profile.identifier, password).then(function (r) {
          if (!r.ok) return { ok: false, error: 'Password salah.' };
          return UTBK.Cloud.deleteAccount().then(function (d) {
            if (!d.ok) return d;
            UTBK.Storage.clearLocalData(uid);
            finishLogout('Akunmu telah dihapus permanen.');
            return { ok: true };
          });
        });
      }
      if (!UTBK.Storage.verifyPassword(uid, password)) {
        return Promise.resolve({ ok: false, error: 'Password salah.' });
      }
      UTBK.Storage.deleteAccountLocal(uid);
      finishLogout('Akunmu telah dihapus permanen.');
      return Promise.resolve({ ok: true });
    }

    function handleCompleteOnboarding(payload) {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          onboardingCompleted: true,
          wishlist: payload.wishlist,
          questionnaire: payload.questionnaire,
          settings: Object.assign({}, prev.settings, {
            dailyTarget: payload.dailyTarget,
          }),
        });
      });
      UTBK.fireConfetti({ count: 80 });
      showToast('Target PTN & pembagian 30 soal adaptif siap dipakai!', 'success', 'Onboarding Selesai!');
    }

    // Daily questions logging helper (triggers confetti when hitting daily target!)
    function handleLogSubtestQuestions(subtestCode, delta) {
      if (!delta || delta <= 0) return;
      var todayKey = UTBK.toDateKey();
      var shouldCelebrate = false;

      updateUserData(function (prev) {
        var dailyTarget = (prev.settings && prev.settings.dailyTarget) || UTBK.DEFAULT_DAILY_TARGET;
        var prevLogs = prev.dailyLogs || {};
        var today = prevLogs[todayKey] || { bySubtest: {}, totalDone: 0, focusMinutes: 0 };
        var nextBySub = Object.assign({}, today.bySubtest);
        nextBySub[subtestCode] = (nextBySub[subtestCode] || 0) + delta;
        var nextTotal = (today.totalDone || 0) + delta;

        var nextStreak = Object.assign({}, prev.streak);
        if (nextTotal >= dailyTarget && nextStreak.dailyCelebratedDate !== todayKey) {
          nextStreak.dailyCelebratedDate = todayKey;
          shouldCelebrate = true;
        }

        var nextDailyLogs = Object.assign({}, prevLogs);
        nextDailyLogs[todayKey] = Object.assign({}, today, {
          bySubtest: nextBySub,
          totalDone: nextTotal,
        });

        return Object.assign({}, prev, {
          dailyLogs: nextDailyLogs,
          streak: nextStreak,
        });
      });

      if (shouldCelebrate) {
        UTBK.fireConfetti({ count: 110 });
        showToast('Target harianmu tercapai hari ini! Streak makin menyala! 🔥', 'success', 'Target Harian Tuntas!');
      } else {
        showToast('+' + delta + ' soal ' + subtestCode + ' tercatat pada target harian.', 'success');
      }
    }

    // Rest Day Toggle (max 1x per ISO week)
    function handleToggleRestDay() {
      var todayKey = UTBK.toDateKey();
      var wk = UTBK.getWeekKey(todayKey);

      updateUserData(function (prev) {
        var restMap = Object.assign({}, (prev.streak && prev.streak.restDaysUsed) || {});
        if (restMap[wk] === todayKey) {
          delete restMap[wk];
          showToast('Mode Rest Day hari ini dibatalkan.', 'info');
        } else if (restMap[wk]) {
          showToast('Jatah Rest Day minggu ini (1x/minggu) sudah digunakan.', 'warning');
          return prev;
        } else {
          restMap[wk] = todayKey;
          showToast('Mode Rest Day aktif! Streak-mu dijeda aman hari ini. Selamat beristirahat!', 'info', 'Rest Day Aktif');
        }
        return Object.assign({}, prev, {
          streak: Object.assign({}, prev.streak, { restDaysUsed: restMap }),
        });
      });
    }

    // Fundamental Gate Handlers
    function handleStartFundamental() {
      updateUserData(function (prev) {
        if (prev.fundamental && prev.fundamental.startedAt) return prev;
        return Object.assign({}, prev, {
          fundamental: Object.assign({}, prev.fundamental, {
            startedAt: new Date().toISOString(),
          }),
        });
      });
      showToast('Timer 7 Hari Fase Fundamental resmi dimulai! Semangat menuntaskan pondasi!', 'success', 'Perjalanan Dimulai!');
    }

    function handleToggleFundamentalItem(itemId) {
      var justCompletedAll = false;
      var completedPlaylistTitle = null;

      updateUserData(function (prev) {
        var validIdMap = {};
        UTBK.FUNDAMENTAL_ITEMS.forEach(function (it) { validIdMap[it.id] = it; });

        var f = prev.fundamental || { startedAt: new Date().toISOString(), completed: false, checkedIds: [] };
        var current = (f.checkedIds || []).filter(function (x) { return Boolean(validIdMap[x]); });
        var exists = current.indexOf(itemId) !== -1;
        var nextChecked = exists
          ? current.filter(function (x) { return x !== itemId; })
          : current.concat([itemId]);

        var toggledItem = validIdMap[itemId];
        if (!exists && toggledItem && UTBK.FUNDAMENTAL_PLAYLISTS) {
          var plItems = UTBK.FUNDAMENTAL_ITEMS.filter(function (i) { return i.playlistId === toggledItem.playlistId; });
          var plDoneNow = plItems.every(function (i) { return nextChecked.indexOf(i.id) !== -1; });
          if (plDoneNow) {
            var plObj = UTBK.FUNDAMENTAL_PLAYLISTS.find(function (p) { return p.id === toggledItem.playlistId; });
            if (plObj) completedPlaylistTitle = plObj.title;
          }
        }

        var isAllDone = nextChecked.length >= UTBK.FUNDAMENTAL_ITEMS.length;
        if (isAllDone && !f.completed) {
          justCompletedAll = true;
        }

        return Object.assign({}, prev, {
          fundamental: Object.assign({}, f, {
            startedAt: f.startedAt || new Date().toISOString(),
            checkedIds: nextChecked,
            completed: f.completed || isAllDone,
            completedAt: isAllDone && !f.completedAt ? new Date().toISOString() : f.completedAt,
          }),
        });
      });

      if (justCompletedAll) {
        UTBK.fireConfetti({ count: 140 });
        showToast('Selamat! Seluruh 3 playlist Fase Fundamental selesai ditonton. Akses penuh Fase Intensif & Drilling AI terbuka!', 'success', '🎉 Fase Fundamental Tuntas!');
      } else if (completedPlaylistTitle) {
        UTBK.fireConfetti({ count: 80 });
        showToast('Playlist "' + completedPlaylistTitle + '" 100% selesai ditonton! Keren banget!', 'success', 'Playlist Tuntas ✓');
      }
    }

    function handleConfirmUnlockFundamental() {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          fundamental: Object.assign({}, prev.fundamental, {
            startedAt: (prev.fundamental && prev.fundamental.startedAt) || new Date().toISOString(),
            completed: true,
            completedAt: new Date().toISOString(),
          }),
        });
      });
      UTBK.fireConfetti({ count: 120 });
      showToast('Fase Intensif & Latihan Soal AI Penuh kini terbuka!', 'success', 'Akses Penuh Terbuka!');
    }

    // AI Practice Completion Handler
    function handleCompletePractice(result) {
      var todayKey = UTBK.toDateKey();
      var shouldCelebrate = false;

      updateUserData(function (prev) {
        var dailyTarget = (prev.settings && prev.settings.dailyTarget) || UTBK.DEFAULT_DAILY_TARGET;
        var prevLogs = prev.dailyLogs || {};
        var today = prevLogs[todayKey] || { bySubtest: {}, totalDone: 0, focusMinutes: 0 };
        var nextBySub = Object.assign({}, today.bySubtest);

        Object.keys(result.subtestStats || {}).forEach(function (code) {
          nextBySub[code] = (nextBySub[code] || 0) + (result.subtestStats[code].total || 0);
        });

        var nextTotal = (today.totalDone || 0) + (result.total || 0);
        var nextStreak = Object.assign({}, prev.streak);
        if (nextTotal >= dailyTarget && nextStreak.dailyCelebratedDate !== todayKey) {
          nextStreak.dailyCelebratedDate = todayKey;
          shouldCelebrate = true;
        }

        var nextDailyLogs = Object.assign({}, prevLogs);
        nextDailyLogs[todayKey] = Object.assign({}, today, {
          bySubtest: nextBySub,
          totalDone: nextTotal,
        });

        var historyEntry = Object.assign({ id: UTBK.uid('pr'), date: todayKey }, result);
        return Object.assign({}, prev, {
          dailyLogs: nextDailyLogs,
          streak: nextStreak,
          practiceHistory: [historyEntry].concat(prev.practiceHistory || []).slice(0, 50),
        });
      });

      if (shouldCelebrate) {
        UTBK.fireConfetti({ count: 110 });
        showToast('Sesi selesai & Target Harian tercapai! Keren banget! 🔥', 'success', 'Target Harian Tuntas!');
      } else {
        showToast('Hasil latihan disimpan! +' + result.total + ' soal masuk ke Target Harian.', 'success');
      }
    }

    // Mistake Vault Handlers
    function handleAddVaultItem(item) {
      var createdDate = item.createdDate || UTBK.toDateKey();
      var newItem = {
        id: UTBK.uid('mv'),
        createdAt: new Date().toISOString(),
        createdDate: createdDate,
        subtest: item.subtest || 'PU',
        topic: item.topic || 'Soal Sulit',
        questionText: item.questionText || '',
        answerNotes: item.answerNotes || '',
        errorTag: item.errorTag || 'Salah Konsep',
        imageData: item.imageData || null,
        reviewH3Done: false,
        reviewH7Done: false,
      };
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          mistakeVault: [newItem].concat(prev.mistakeVault || []),
        });
      });
      showToast('Tersimpan di Mistake Vault! Jadwal ulang otomatis pada H+3 & H+7.', 'success', 'Mistake Vault');
    }

    function handleMarkVaultReviewed(id, stage) {
      updateUserData(function (prev) {
        var next = (prev.mistakeVault || []).map(function (it) {
          if (it.id !== id) return it;
          if (stage === 'H3') return Object.assign({}, it, { reviewH3Done: true, reviewH3At: new Date().toISOString() });
          return Object.assign({}, it, { reviewH3Done: true, reviewH7Done: true, reviewH7At: new Date().toISOString() });
        });
        return Object.assign({}, prev, { mistakeVault: next });
      });
      showToast(
        stage === 'H3' ? 'Pengulangan H+3 selesai! Pengingat berikutnya dijadwalkan pada H+7.' : 'Mantap! Soal ini resmi tuntas dikuasai (H+7 selesai)!',
        'success',
        'Sudah Paham ✓'
      );
    }

    function handleDeleteVaultItem(id) {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          mistakeVault: (prev.mistakeVault || []).filter(function (i) { return i.id !== id; }),
        });
      });
      showToast('Item dihapus dari Mistake Vault.', 'info');
    }

    // Tryout & Error Log Handlers
    function handleAddTryout(toObj) {
      var hitTarget = userData && userData.wishlist && toObj.average >= Number(userData.wishlist.targetScore || 700);
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          tryouts: (prev.tryouts || []).concat([toObj]),
        });
      });
      if (hitTarget) {
        UTBK.fireConfetti({ count: 100 });
        showToast('Rata-rata TO ' + toObj.average + ' sudah mencapai / melampaui Target PTN-mu! 🎉', 'success', 'Skor Target Tercapai!');
      } else {
        showToast('Skor Tryout (' + toObj.platform + ') berhasil disimpan ke grafik!', 'success');
      }
    }

    function handleDeleteTryout(id) {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          tryouts: (prev.tryouts || []).filter(function (t) { return t.id !== id; }),
        });
      });
      showToast('Data Tryout dihapus.', 'info');
    }

    function handleLoadSampleData() {
      updateUserData(function (prev) {
        var sampleTOs = UTBK.getSampleTryouts();
        var sampleErrs = UTBK.getSampleErrorLogs();
        return Object.assign({}, prev, {
          tryouts: (prev.tryouts || []).concat(sampleTOs),
          errorLogs: sampleErrs.concat(prev.errorLogs || []),
        });
      });
      showToast('5 data Tryout & 4 contoh Error Log dimuat untuk uji grafik!', 'info', 'Data Contoh Dimuat');
    }

    function handleClearSampleData() {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          tryouts: (prev.tryouts || []).filter(function (t) { return !t.isSample; }),
          errorLogs: (prev.errorLogs || []).filter(function (e) { return !e.isSample; }),
        });
      });
      showToast('Data contoh berhasil dibersihkan.', 'info');
    }

    function handleAddErrorLog(errObj) {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          errorLogs: [errObj].concat(prev.errorLogs || []),
        });
      });
      showToast('Catatan Error Log berhasil disimpan!', 'success');
    }

    function handleToggleErrorResolved(id) {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          errorLogs: (prev.errorLogs || []).map(function (e) {
            return e.id === id ? Object.assign({}, e, { resolved: !e.resolved }) : e;
          }),
        });
      });
    }

    function handleDeleteErrorLog(id) {
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          errorLogs: (prev.errorLogs || []).filter(function (e) { return e.id !== id; }),
        });
      });
      showToast('Catatan Error Log dihapus.', 'info');
    }

    function handleSendErrorToVault(errLog) {
      handleAddVaultItem({
        subtest: errLog.subtest,
        topic: errLog.topic,
        questionText: 'Sumber: ' + errLog.source + '\nTopik: ' + errLog.topic,
        answerNotes: errLog.notes || 'Review kembali konsep terkait pada Error Log.',
        errorTag: (errLog.tags && errLog.tags[0]) || 'Salah Konsep',
      });
    }

    // Timer & Pomodoro Handlers
    function handleAddFocusMinutes(minutes, subtestCode) {
      var todayKey = UTBK.toDateKey();
      updateUserData(function (prev) {
        var prevLogs = prev.dailyLogs || {};
        var today = prevLogs[todayKey] || { bySubtest: {}, totalDone: 0, focusMinutes: 0 };
        var nextDailyLogs = Object.assign({}, prevLogs);
        nextDailyLogs[todayKey] = Object.assign({}, today, {
          focusMinutes: (today.focusMinutes || 0) + minutes,
        });
        var sess = {
          id: UTBK.uid('pm'),
          date: todayKey,
          type: 'pomodoro',
          subtest: subtestCode || 'PU',
          totalSeconds: minutes * 60,
          questionCount: 0,
          avgSecPerQ: 0,
        };
        return Object.assign({}, prev, {
          dailyLogs: nextDailyLogs,
          timerSessions: [sess].concat(prev.timerSessions || []).slice(0, 60),
        });
      });
    }

    function handleSaveStopwatchSession(sess) {
      updateUserData(function (prev) {
        var nextLogs = Object.assign({}, prev.dailyLogs || {});
        var today = nextLogs[sess.date] || { bySubtest: {}, totalDone: 0, focusMinutes: 0 };
        var addedMins = Math.max(1, Math.round(sess.totalSeconds / 60));
        var nextBySub = Object.assign({}, today.bySubtest);
        var nextTotalDone = today.totalDone || 0;
        if (sess.creditToDaily) {
          nextBySub[sess.subtest] = (nextBySub[sess.subtest] || 0) + sess.questionCount;
          nextTotalDone += sess.questionCount;
        }
        nextLogs[sess.date] = Object.assign({}, today, {
          bySubtest: nextBySub,
          totalDone: nextTotalDone,
          focusMinutes: (today.focusMinutes || 0) + addedMins,
        });
        return Object.assign({}, prev, {
          dailyLogs: nextLogs,
          timerSessions: [sess].concat(prev.timerSessions || []).slice(0, 60),
        });
      });
      showToast('Sesi Stopwatch (' + sess.avgSecPerQ + ' dtk/soal) berhasil disimpan!', 'success');
    }

    // Journal Handlers
    function handleSaveJournal(dateKey, entry) {
      updateUserData(function (prev) {
        var nextMap = Object.assign({}, prev.journalEntries || {});
        nextMap[dateKey] = entry;
        return Object.assign({}, prev, { journalEntries: nextMap });
      });
      showToast('Jurnal & Energy Check tanggal ' + UTBK.formatDateID(dateKey, false) + ' tersimpan!', 'success');
    }

    function handleDeleteJournal(dateKey) {
      updateUserData(function (prev) {
        var nextMap = Object.assign({}, prev.journalEntries || {});
        delete nextMap[dateKey];
        return Object.assign({}, prev, { journalEntries: nextMap });
      });
      showToast('Catatan jurnal dihapus.', 'info');
    }

    // Settings & Backup Handlers
    function handleSaveSettings(payload) {
      if (session && payload.nickname) {
        UTBK.Storage.updateUserNickname(session.userId, payload.nickname);
      }
      updateUserData(function (prev) {
        return Object.assign({}, prev, {
          profile: Object.assign({}, prev.profile, { nickname: payload.nickname }),
          wishlist: payload.wishlist,
          settings: Object.assign({}, prev.settings, payload.settings),
          questionnaire: payload.questionnaire,
        });
      });
      showToast('Pengaturan & pembagian adaptif berhasil diperbarui!', 'success');
    }

    function handleImportBackup(jsonText) {
      if (!userData) return;
      var res = UTBK.Storage.validateImportJSON(jsonText, userData.userId, userData.profile);
      if (!res.ok) {
        showToast(res.error, 'error', 'Gagal Impor Backup');
        return;
      }
      updateUserData(res.data);
      setSettingsOpen(false);
      showToast('Seluruh data berhasil dipulihkan dari file backup JSON!', 'success', 'Impor Berhasil');
    }

    function handleJumpPractice(subtestCode) {
      setJumpSubtest(subtestCode);
      setActiveTab('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ==================== ROUTE RENDERING ====================
    if (!session || !userData) {
      return html`
        <div>
          <${UTBK.ToastContainer} toasts=${toasts} onDismiss=${dismissToast} />
          <${UTBK.AuthScreen}
            onAuthSuccess=${handleAuthSuccess}
            theme=${theme}
            onToggleTheme=${toggleTheme}
          />
        </div>
      `;
    }

    if (!userData.onboardingCompleted) {
      return html`
        <div>
          <${UTBK.ToastContainer} toasts=${toasts} onDismiss=${dismissToast} />
          <${UTBK.OnboardingScreen}
            userData=${userData}
            onComplete=${handleCompleteOnboarding}
            theme=${theme}
            onToggleTheme=${toggleTheme}
          />
        </div>
      `;
    }

    var streakInfo = UTBK.computeStreak(userData);
    var todayKey = UTBK.toDateKey();
    var dueVaultItems = (userData.mistakeVault || []).filter(function (item) {
      return UTBK.getSpacedRepetitionStatus(item, todayKey).isDue;
    });

    return html`
      <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100">
        <${UTBK.ToastContainer} toasts=${toasts} onDismiss=${dismissToast} />

        <${UTBK.Sidebar}
          activeTab=${activeTab}
          onNavigate=${function (tab) {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          userData=${userData}
          streakInfo=${streakInfo}
          dueVaultCount=${dueVaultItems.length}
          theme=${theme}
          onToggleTheme=${toggleTheme}
          onOpenSettings=${function () { setSettingsOpen(true); }}
          onLogout=${handleLogout}
        />

        <!-- Main Workspace Content -->
        <main className="lg:pl-64 pb-24 lg:pb-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            ${activeTab === 'dashboard' && html`
              <${UTBK.Dashboard}
                userData=${userData}
                streakInfo=${streakInfo}
                dueVaultItems=${dueVaultItems}
                onLogSubtestQuestions=${handleLogSubtestQuestions}
                onToggleRestDay=${handleToggleRestDay}
                onNavigate=${setActiveTab}
                onJumpPractice=${handleJumpPractice}
                onOpenSettings=${function () { setSettingsOpen(true); }}
              />
            `}

            ${activeTab === 'fundamental' && html`
              <${UTBK.Fundamental}
                userData=${userData}
                onStartFundamental=${handleStartFundamental}
                onToggleItem=${handleToggleFundamentalItem}
                onConfirmUnlock=${handleConfirmUnlockFundamental}
                onNavigate=${setActiveTab}
              />
            `}

            ${activeTab === 'practice' && html`
              <${UTBK.AIPractice}
                userData=${userData}
                initialSubtest=${jumpSubtest}
                onClearInitialSubtest=${function () { setJumpSubtest(null); }}
                onCompletePractice=${handleCompletePractice}
                onSaveToVault=${handleAddVaultItem}
                onNavigate=${setActiveTab}
                onShowToast=${showToast}
              />
            `}

            ${activeTab === 'tryout' && html`
              <${UTBK.TryoutErrorLog}
                userData=${userData}
                onAddTryout=${handleAddTryout}
                onDeleteTryout=${handleDeleteTryout}
                onLoadSampleData=${handleLoadSampleData}
                onClearSampleData=${handleClearSampleData}
                onAddErrorLog=${handleAddErrorLog}
                onToggleErrorResolved=${handleToggleErrorResolved}
                onDeleteErrorLog=${handleDeleteErrorLog}
                onSendErrorToVault=${handleSendErrorToVault}
              />
            `}

            ${activeTab === 'vault' && html`
              <${UTBK.MistakeVault}
                userData=${userData}
                onAddVaultItem=${handleAddVaultItem}
                onMarkReviewed=${handleMarkVaultReviewed}
                onDeleteVaultItem=${handleDeleteVaultItem}
                onShowToast=${showToast}
              />
            `}

            ${activeTab === 'timer' && html`
              <${UTBK.TimerFocus}
                userData=${userData}
                onSaveStopwatchSession=${handleSaveStopwatchSession}
                onAddFocusMinutes=${handleAddFocusMinutes}
                onShowToast=${showToast}
              />
            `}

            ${activeTab === 'journal' && html`
              <${UTBK.Journal}
                userData=${userData}
                onSaveJournal=${handleSaveJournal}
                onDeleteJournal=${handleDeleteJournal}
              />
            `}
          </div>
        </main>

        ${settingsOpen && html`
          <${UTBK.SettingsModal}
            userData=${userData}
            onClose=${function () { setSettingsOpen(false); }}
            onSaveSettings=${handleSaveSettings}
            onImportBackup=${handleImportBackup}
            onDeleteAccount=${handleDeleteAccount}
            onShowToast=${showToast}
          />
        `}
      </div>
    `;
  }

  // Mount React 18 App cleanly
  var rootEl = document.getElementById('root');
  if (rootEl) {
    ReactDOM.createRoot(rootEl).render(html`<${App} />`);
  }
})(window.UTBK);
