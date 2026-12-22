// Multi-User LocalStorage Persistence Layer (Supabase/Firebase Migration-Ready Schema)
(function (UTBK) {
  var KEYS = {
    USERS: 'utbk_tracker_v1_users',
    SESSION: 'utbk_tracker_v1_session',
    THEME: 'utbk_tracker_v1_theme',
    DATA_PREFIX: 'utbk_tracker_v1_data_',
  };

  function safeParse(str, fallback) {
    try {
      return str ? JSON.parse(str) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  // Deterministic lightweight client hash (so passwords are not stored raw)
  function hashPassword(password, salt) {
    var input = String(salt || 'utbk2027') + '::' + String(password);
    var h1 = 0xdeadbeef ^ input.length;
    var h2 = 0x41c6ce57 ^ input.length;
    for (var i = 0; i < input.length; i++) {
      var ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  UTBK.uid = function (prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  };

  // Default normalized user data schema (ready for 1:1 migration to Supabase/Firebase collections)
  UTBK.createDefaultUserData = function (user) {
    return {
      schemaVersion: 1,
      userId: user.id,
      profile: {
        nickname: user.nickname,
        identifier: user.identifier,
        createdAt: user.createdAt,
      },
      onboardingCompleted: false,
      wishlist: {
        ptn: '',
        major: '',
        targetScore: 700,
        motivation: '',
      },
      questionnaire: {
        PU: 3,
        PPU: 3,
        PBM: 3,
        PK: 3,
        LIP: 3,
        LBE: 3,
        PM: 3,
      },
      settings: {
        startDate: UTBK.DEFAULT_START_DATE,
        targetDate: UTBK.DEFAULT_TARGET_DATE,
        dailyTarget: UTBK.DEFAULT_DAILY_TARGET,
        soundEnabled: true,
      },
      fundamental: {
        startedAt: null, // ISO string set ONLY when user clicks "Mulai Perjalanan UTBK"
        completed: false,
        completedAt: null,
        checkedIds: [],
      },
      streak: {
        restDaysUsed: {}, // { 'YYYY-Www': 'YYYY-MM-DD' } -> max 1 per ISO week
        dailyCelebratedDate: null,
      },
      dailyLogs: {
        // 'YYYY-MM-DD': { bySubtest: { PU: 0, ... }, focusMinutes: 0, totalDone: 0 }
      },
      practiceHistory: [
        // { id, date, subtest, difficulty, correct, total, avgSec, subtestStats }
      ],
      tryouts: [
        // { id, date, platform, scores: { PU, PPU, PBM, PK, LIP, LBE, PM }, average, isSample }
      ],
      errorLogs: [
        // { id, date, subtest, source, topic, tags: [...], notes, resolved, isSample }
      ],
      mistakeVault: [
        // { id, createdAt, createdDate, subtest, topic, questionText, answerNotes, imageData, errorTag, reviewH3Done, reviewH7Done }
      ],
      timerSessions: [
        // { id, date, type: 'stopwatch'|'pomodoro', subtest, totalSeconds, questionCount, avgSecPerQ, laps }
      ],
      journalEntries: {
        // 'YYYY-MM-DD': { date, mood, achievement, tomorrowTarget, updatedAt }
      },
    };
  };

  UTBK.Storage = {
    getUsers: function () {
      return safeParse(localStorage.getItem(KEYS.USERS), []);
    },

    saveUsers: function (users) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    },

    getSession: function () {
      return safeParse(localStorage.getItem(KEYS.SESSION), null);
    },

    setSession: function (user) {
      if (!user) {
        localStorage.removeItem(KEYS.SESSION);
      } else {
        localStorage.setItem(KEYS.SESSION, JSON.stringify({
          userId: user.id,
          identifier: user.identifier,
          nickname: user.nickname,
        }));
      }
    },

    register: function (identifier, nickname, password) {
      var cleanId = String(identifier || '').trim().toLowerCase();
      var cleanNick = String(nickname || '').trim();
      var cleanPass = String(password || '');

      if (!cleanId || cleanId.length < 3) {
        return { ok: false, error: 'Username atau email minimal 3 karakter.' };
      }
      if (!cleanNick || cleanNick.length < 2) {
        return { ok: false, error: 'Nama panggilan minimal 2 karakter.' };
      }
      if (cleanPass.length < 4) {
        return { ok: false, error: 'Password minimal 4 karakter.' };
      }

      var users = this.getUsers();
      var exists = users.some(function (u) {
        return u.identifier === cleanId;
      });
      if (exists) {
        return { ok: false, error: 'Username atau email ini sudah terdaftar. Silakan masuk (Login).' };
      }

      var salt = UTBK.uid('salt');
      var newUser = {
        id: UTBK.uid('usr'),
        identifier: cleanId,
        nickname: cleanNick,
        salt: salt,
        passwordHash: hashPassword(cleanPass, salt),
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      this.saveUsers(users);

      var data = UTBK.createDefaultUserData(newUser);
      this.saveUserData(newUser.id, data);
      this.setSession(newUser);

      return { ok: true, user: newUser, data: data };
    },

    login: function (identifier, password) {
      var cleanId = String(identifier || '').trim().toLowerCase();
      var cleanPass = String(password || '');
      var users = this.getUsers();

      var found = users.find(function (u) {
        return u.identifier === cleanId;
      });
      if (!found) {
        return { ok: false, error: 'Akun tidak ditemukan. Periksa username/email atau daftar akun baru.' };
      }
      if (hashPassword(cleanPass, found.salt) !== found.passwordHash) {
        return { ok: false, error: 'Password salah. Silakan coba lagi.' };
      }

      var data = this.loadUserData(found.id, found);
      this.setSession(found);
      return { ok: true, user: found, data: data };
    },

    logout: function () {
      this.setSession(null);
    },

    verifyPassword: function (userId, password) {
      var u = this.getUsers().find(function (x) { return x.id === userId; });
      return Boolean(u) && hashPassword(String(password || ''), u.salt) === u.passwordHash;
    },

    clearLocalData: function (userId) {
      localStorage.removeItem(KEYS.DATA_PREFIX + userId);
    },

    deleteAccountLocal: function (userId) {
      this.saveUsers(this.getUsers().filter(function (u) { return u.id !== userId; }));
      localStorage.removeItem(KEYS.DATA_PREFIX + userId);
      this.setSession(null);
    },

    updateUserNickname: function (userId, newNickname) {
      var users = this.getUsers();
      var updated = users.map(function (u) {
        if (u.id === userId) {
          return Object.assign({}, u, { nickname: newNickname });
        }
        return u;
      });
      this.saveUsers(updated);
      var session = this.getSession();
      if (session && session.userId === userId) {
        session.nickname = newNickname;
        localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
      }
    },

    loadUserData: function (userId, fallbackUser) {
      var raw = safeParse(localStorage.getItem(KEYS.DATA_PREFIX + userId), null);
      if (!raw) {
        var baseUser = fallbackUser || { id: userId, nickname: 'Pejuang UTBK', identifier: 'user', createdAt: new Date().toISOString() };
        var fresh = UTBK.createDefaultUserData(baseUser);
        this.saveUserData(userId, fresh);
        return fresh;
      }
      // Safe shallow merge for forward-compatibility
      var defaults = UTBK.createDefaultUserData({
        id: userId,
        nickname: (raw.profile && raw.profile.nickname) || 'Pejuang UTBK',
        identifier: (raw.profile && raw.profile.identifier) || '',
        createdAt: (raw.profile && raw.profile.createdAt) || new Date().toISOString(),
      });
      return Object.assign({}, defaults, raw, {
        profile: Object.assign({}, defaults.profile, raw.profile || {}),
        wishlist: Object.assign({}, defaults.wishlist, raw.wishlist || {}),
        questionnaire: Object.assign({}, defaults.questionnaire, raw.questionnaire || {}),
        settings: Object.assign({}, defaults.settings, raw.settings || {}),
        fundamental: Object.assign({}, defaults.fundamental, raw.fundamental || {}),
        streak: Object.assign({}, defaults.streak, raw.streak || {}),
      });
    },

    saveUserData: function (userId, data) {
      try {
        data._updatedAt = Date.now();
        localStorage.setItem(KEYS.DATA_PREFIX + userId, JSON.stringify(data));
        return { ok: true };
      } catch (err) {
        return { ok: false, error: 'Penyimpanan browser penuh. Coba hapus beberapa gambar besar di Mistake Vault atau ekspor backup JSON.' };
      }
    },

    getTheme: function () {
      var saved = localStorage.getItem(KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved;
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    },

    setTheme: function (theme) {
      localStorage.setItem(KEYS.THEME, theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },

    exportJSON: function (userData) {
      var payload = {
        app: 'UTBK Tracker',
        exportedAt: new Date().toISOString(),
        schemaVersion: 1,
        data: userData,
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'utbk-tracker-backup-' + UTBK.toDateKey() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    },

    validateImportJSON: function (jsonText, currentUserId, currentProfile) {
      try {
        var parsed = JSON.parse(jsonText);
        var incoming = parsed && parsed.data ? parsed.data : parsed;
        if (!incoming || typeof incoming !== 'object' || !incoming.questionnaire || !incoming.wishlist) {
          return { ok: false, error: 'Format file JSON tidak valid untuk UTBK Tracker.' };
        }
        var defaults = UTBK.createDefaultUserData({
          id: currentUserId,
          nickname: (incoming.profile && incoming.profile.nickname) || currentProfile.nickname,
          identifier: currentProfile.identifier,
          createdAt: currentProfile.createdAt,
        });
        var merged = Object.assign({}, defaults, incoming, {
          userId: currentUserId,
          profile: Object.assign({}, defaults.profile, incoming.profile || {}, {
            identifier: currentProfile.identifier,
          }),
        });
        return { ok: true, data: merged };
      } catch (e) {
        return { ok: false, error: 'File JSON rusak atau tidak dapat dibaca.' };
      }
    },
  };

  // Calculate current active streak (supports 1x/week Rest Day pause)
  UTBK.computeStreak = function (userData) {
    var dailyLogs = (userData && userData.dailyLogs) || {};
    var restDaysUsed = (userData && userData.streak && userData.streak.restDaysUsed) || {};
    var restDateSet = {};
    Object.keys(restDaysUsed).forEach(function (wk) {
      if (restDaysUsed[wk]) restDateSet[restDaysUsed[wk]] = true;
    });

    var todayKey = UTBK.toDateKey();
    var currentWeekKey = UTBK.getWeekKey(todayKey);
    var isRestToday = Boolean(restDateSet[todayKey]);
    var restUsedThisWeek = Boolean(restDaysUsed[currentWeekKey]);

    function isDayActive(dKey) {
      var log = dailyLogs[dKey];
      if (!log) return false;
      var totalQ = Number(log.totalDone || 0);
      var focusMin = Number(log.focusMinutes || 0);
      return totalQ > 0 || focusMin >= 10;
    }

    var count = 0;
    var cursor = todayKey;

    // If today isn't active yet and isn't rest day, start checking from yesterday so streak doesn't look prematurely zeroed during the day
    if (!isDayActive(cursor) && !restDateSet[cursor]) {
      cursor = UTBK.addDays(cursor, -1);
    }

    for (var i = 0; i < 365; i++) {
      if (isDayActive(cursor)) {
        count++;
        cursor = UTBK.addDays(cursor, -1);
      } else if (restDateSet[cursor]) {
        // Rest day preserves streak without breaking it (and doesn't penalize)
        cursor = UTBK.addDays(cursor, -1);
      } else {
        break;
      }
    }

    return {
      count: count,
      isActiveToday: isDayActive(todayKey),
      isRestToday: isRestToday,
      restUsedThisWeek: restUsedThisWeek,
      restDateThisWeek: restDaysUsed[currentWeekKey] || null,
      currentWeekKey: currentWeekKey,
    };
  };

  // Compress uploaded image smoothly before storing in localStorage (Mistake Vault)
  UTBK.compressImageFile = function (file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('File harus berupa gambar (PNG/JPG/WebP).'));
        return;
      }
      var reader = new FileReader();
      reader.onload = function (e) {
        var img = new Image();
        img.onload = function () {
          var maxW = 960;
          var scale = img.width > maxW ? maxW / img.width : 1;
          var w = Math.round(img.width * scale);
          var h = Math.round(img.height * scale);
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          var dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          resolve(dataUrl);
        };
        img.onerror = function () {
          reject(new Error('Gagal memproses gambar.'));
        };
        img.src = e.target.result;
      };
      reader.onerror = function () {
        reject(new Error('Gagal membaca file gambar.'));
      };
      reader.readAsDataURL(file);
    });
  };
})(window.UTBK);
