// Adaptive Weighting Algorithm, Date/Countdown, Readiness & Spaced Repetition Utilities
(function (UTBK) {
  // Format local date to YYYY-MM-DD
  UTBK.toDateKey = function (dateInput) {
    var d = dateInput ? new Date(dateInput) : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  };

  // Parse YYYY-MM-DD in local midnight to avoid timezone shift bugs
  UTBK.parseLocalDate = function (dateStr) {
    if (!dateStr) return new Date();
    var parts = String(dateStr).split('-');
    if (parts.length !== 3) return new Date(dateStr);
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 0, 0, 0, 0);
  };

  UTBK.diffDays = function (dateStrA, dateStrB) {
    var a = UTBK.parseLocalDate(dateStrA);
    var b = UTBK.parseLocalDate(dateStrB);
    return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
  };

  UTBK.addDays = function (dateStr, days) {
    var d = UTBK.parseLocalDate(dateStr);
    d.setDate(d.getDate() + days);
    return UTBK.toDateKey(d);
  };

  UTBK.formatDateID = function (dateStr, includeYear) {
    if (!dateStr) return '-';
    var d = UTBK.parseLocalDate(dateStr);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var res = d.getDate() + ' ' + months[d.getMonth()];
    if (includeYear !== false) res += ' ' + d.getFullYear();
    return res;
  };

  UTBK.formatDateLongID = function (dateStr) {
    if (!dateStr) return '-';
    var d = UTBK.parseLocalDate(dateStr);
    var months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  };

  // ISO week key (YYYY-Www) used to enforce Rest Day max 1x per week
  UTBK.getWeekKey = function (dateStr) {
    var d = UTBK.parseLocalDate(dateStr || UTBK.toDateKey());
    var dayNum = d.getDay() || 7;
    d.setDate(d.getDate() + 4 - dayNum);
    var yearStart = new Date(d.getFullYear(), 0, 1);
    var weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return d.getFullYear() + '-W' + String(weekNo).padStart(2, '0');
  };

  /**
   * Adaptive Proportional Weighting Algorithm
   * Formula:
   *   bobot = 6 - skor_pemahaman (skor 1 => bobot 5, skor 5 => bobot 1)
   *   raw_i = (bobot_i / total_bobot) * totalTarget
   *   Round and adjust remainder onto subtests with lowest understanding score
   *   so that sum of daily targets is ALWAYS exact === totalTarget (default 30).
   */
  UTBK.calculateAdaptiveDistribution = function (scores, totalTarget) {
    var target = Math.max(7, Math.round(Number(totalTarget) || UTBK.DEFAULT_DAILY_TARGET));
    var items = UTBK.SUBTESTS.map(function (sub, idx) {
      var rawScore = Number((scores && scores[sub.code]) || 3);
      var score = Math.min(5, Math.max(1, Math.round(rawScore)));
      var weight = 6 - score; // skor 1 -> 5, skor 5 -> 1
      return {
        code: sub.code,
        name: sub.name,
        shortName: sub.shortName,
        color: sub.color,
        score: score,
        weight: weight,
        index: idx,
        raw: 0,
        quota: 0,
        percentage: 0,
        meta: UTBK.UNDERSTANDING_LABELS[score],
      };
    });

    var totalWeight = items.reduce(function (sum, it) {
      return sum + it.weight;
    }, 0);

    items.forEach(function (it) {
      it.raw = (it.weight / totalWeight) * target;
      it.quota = Math.max(1, Math.round(it.raw));
      it.percentage = Math.round((it.weight / totalWeight) * 100);
    });

    var currentSum = items.reduce(function (s, it) {
      return s + it.quota;
    }, 0);
    var diff = target - currentSum;

    // Distribute positive remainder to subtests with lowest understanding score first
    var guard = 0;
    while (diff > 0 && guard < 100) {
      guard++;
      var sortedLow = items.slice().sort(function (a, b) {
        if (a.score !== b.score) return a.score - b.score; // lowest understanding score first
        var remA = a.raw - a.quota;
        var remB = b.raw - b.quota;
        if (Math.abs(remB - remA) > 1e-6) return remB - remA;
        return a.index - b.index;
      });
      sortedLow[0].quota += 1;
      diff--;
    }

    // If rounding overshot target, trim from lowest-priority (highest understanding score) subtests with quota > 1
    guard = 0;
    while (diff < 0 && guard < 100) {
      guard++;
      var candidates = items.filter(function (it) {
        return it.quota > 1;
      });
      if (!candidates.length) break;
      candidates.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score; // trim highest-mastery subtests first
        var overA = a.quota - a.raw;
        var overB = b.quota - b.raw;
        if (Math.abs(overB - overA) > 1e-6) return overB - overA;
        return b.index - a.index;
      });
      candidates[0].quota -= 1;
      diff++;
    }

    // Sort missions by highest priority (lowest score first, then highest quota)
    var prioritized = items.slice().sort(function (a, b) {
      if (a.score !== b.score) return a.score - b.score;
      if (b.quota !== a.quota) return b.quota - a.quota;
      return a.index - b.index;
    });

    var map = {};
    items.forEach(function (it) {
      map[it.code] = it;
    });

    return {
      totalTarget: target,
      totalWeight: totalWeight,
      ordered: items,
      prioritized: prioritized,
      byCode: map,
    };
  };

  /**
   * Compute Subtest Readiness (0..100%) and color tier (red < 45, yellow 45..74, green >= 75)
   * Blends:
   *  - Self-assessed understanding (1..5)
   *  - Practice volume & accuracy recorded in user logs
   *  - Latest Tryout score relative to PTN target score (if available)
   */
  UTBK.calculateSubtestReadiness = function (userData) {
    var scores = (userData && userData.questionnaire) || {};
    var dailyLogs = (userData && userData.dailyLogs) || {};
    var practiceHistory = (userData && userData.practiceHistory) || [];
    var tryouts = (userData && userData.tryouts) || [];
    var targetScore = Number((userData && userData.wishlist && userData.wishlist.targetScore) || 700);
    var latestTO = tryouts.length ? tryouts[tryouts.length - 1] : null;

    // Aggregate completed questions per subtest across all days
    var totalDoneBySub = {};
    Object.keys(dailyLogs).forEach(function (dKey) {
      var bySub = (dailyLogs[dKey] && dailyLogs[dKey].bySubtest) || {};
      Object.keys(bySub).forEach(function (code) {
        totalDoneBySub[code] = (totalDoneBySub[code] || 0) + Number(bySub[code] || 0);
      });
    });

    // Aggregate AI practice accuracy per subtest
    var accBySub = {};
    practiceHistory.forEach(function (sess) {
      if (!sess.subtestStats) return;
      Object.keys(sess.subtestStats).forEach(function (code) {
        var st = sess.subtestStats[code];
        if (!accBySub[code]) accBySub[code] = { correct: 0, total: 0 };
        accBySub[code].correct += st.correct || 0;
        accBySub[code].total += st.total || 0;
      });
    });

    return UTBK.SUBTESTS.map(function (sub) {
      var rating = Math.min(5, Math.max(1, Number(scores[sub.code] || 3)));
      // Base readiness from honest questionnaire: 1->22, 2->38, 3->56, 4->74, 5->88
      var baseMap = { 1: 22, 2: 38, 3: 56, 4: 74, 5: 88 };
      var readiness = baseMap[rating];

      // Practice volume boost (up to +10%)
      var doneCount = totalDoneBySub[sub.code] || 0;
      var volumeBoost = Math.min(10, Math.floor(doneCount / 8));
      readiness += volumeBoost;

      // Practice accuracy adjustment (-6 to +8%)
      var acc = accBySub[sub.code];
      if (acc && acc.total >= 3) {
        var pctAcc = (acc.correct / acc.total) * 100;
        readiness = readiness * 0.72 + pctAcc * 0.28;
      }

      // Latest Tryout blend (if user has logged tryouts)
      var latestScore = latestTO && latestTO.scores ? Number(latestTO.scores[sub.code] || 0) : 0;
      if (latestScore > 0) {
        var toRatio = Math.min(100, (latestScore / Math.max(500, targetScore)) * 88);
        readiness = readiness * 0.55 + toRatio * 0.45;
      }

      var finalPct = Math.min(100, Math.max(8, Math.round(readiness)));
      var tier = finalPct < 45 ? 'red' : finalPct < 75 ? 'yellow' : 'green';
      var tierLabel = tier === 'red' ? 'Perlu Fokus' : tier === 'yellow' ? 'Berkembang' : 'Siap Tempur';

      return {
        code: sub.code,
        name: sub.name,
        shortName: sub.shortName,
        rating: rating,
        doneCount: doneCount,
        latestScore: latestScore,
        readiness: finalPct,
        tier: tier,
        tierLabel: tierLabel,
      };
    });
  };

  // Real-time countdown helper for UTBK journey (default 21 Dec 2026 -> 20 Apr 2027 = 120 days)
  UTBK.getCountdownStats = function (startDateStr, targetDateStr, nowMs) {
    var now = nowMs ? new Date(nowMs) : new Date();
    var start = UTBK.parseLocalDate(startDateStr || UTBK.DEFAULT_START_DATE);
    var target = UTBK.parseLocalDate(targetDateStr || UTBK.DEFAULT_TARGET_DATE);
    // Target time: 07:00 WIB on Hari H
    target.setHours(7, 0, 0, 0);

    var totalDays = Math.max(1, UTBK.diffDays(startDateStr || UTBK.DEFAULT_START_DATE, targetDateStr || UTBK.DEFAULT_TARGET_DATE));
    var totalWeeks = Math.floor(totalDays / 7);
    var remWeekDays = totalDays % 7;

    var remainingMs = Math.max(0, target.getTime() - now.getTime());
    var totalSpanMs = Math.max(1, target.getTime() - start.getTime());
    var elapsedMs = Math.min(totalSpanMs, Math.max(0, now.getTime() - start.getTime()));
    var progressPct = Math.min(100, Math.max(0, (elapsedMs / totalSpanMs) * 100));

    var days = Math.floor(remainingMs / (1000 * 60 * 60 * 24));
    var hours = Math.floor((remainingMs / (1000 * 60 * 60)) % 24);
    var minutes = Math.floor((remainingMs / (1000 * 60)) % 60);
    var seconds = Math.floor((remainingMs / 1000) % 60);

    var todayKey = UTBK.toDateKey(now);
    var elapsedDays = Math.max(0, Math.min(totalDays, UTBK.diffDays(startDateStr || UTBK.DEFAULT_START_DATE, todayKey)));
    var remainingCalendarDays = Math.max(0, UTBK.diffDays(todayKey, targetDateStr || UTBK.DEFAULT_TARGET_DATE));

    return {
      days: days,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
      isExpired: remainingMs <= 0,
      totalDays: totalDays,
      totalWeeks: totalWeeks,
      remWeekDays: remWeekDays,
      elapsedDays: elapsedDays,
      remainingCalendarDays: remainingCalendarDays,
      progressPct: Math.round(progressPct * 10) / 10,
    };
  };

  // Detect active roadmap phase based on journey start / fundamental progress
  UTBK.getActiveRoadmapPhase = function (userData) {
    var fundamental = (userData && userData.fundamental) || {};
    var startDate = (userData && userData.settings && userData.settings.startDate) || UTBK.DEFAULT_START_DATE;
    var todayKey = UTBK.toDateKey();

    if (!fundamental.startedAt) {
      return { activeId: 'fundamental', currentDay: 0, statusLabel: 'Belum Memulai Fase Fundamental' };
    }

    var startDayKey = UTBK.toDateKey(fundamental.startedAt);
    var journeyDay = Math.max(1, UTBK.diffDays(startDayKey, todayKey) + 1);
    var scheduleDay = Math.max(1, UTBK.diffDays(startDate, todayKey) + 1);

    if (!fundamental.completed) {
      return { activeId: 'fundamental', currentDay: journeyDay, statusLabel: 'Hari ke-' + journeyDay + ' Fase Fundamental' };
    }

    var effectiveDay = Math.max(8, scheduleDay, journeyDay);
    if (effectiveDay <= 56) {
      return { activeId: 'deepening', currentDay: effectiveDay, statusLabel: 'Minggu ke-' + Math.ceil(effectiveDay / 7) + ' • Pendalaman Materi' };
    }
    if (effectiveDay <= 98) {
      return { activeId: 'drilling', currentDay: effectiveDay, statusLabel: 'Minggu ke-' + Math.ceil(effectiveDay / 7) + ' • Drilling HOTS & TO' };
    }
    return { activeId: 'tapering', currentDay: effectiveDay, statusLabel: 'Minggu ke-' + Math.min(17, Math.ceil(effectiveDay / 7)) + ' • Review & Jaga Kondisi' };
  };

  // Spaced Repetition status for Mistake Vault items (H+3 and H+7)
  UTBK.getSpacedRepetitionStatus = function (item, todayKey) {
    var today = todayKey || UTBK.toDateKey();
    var createdDate = item.createdDate || UTBK.toDateKey(item.createdAt);
    var daysElapsed = Math.max(0, UTBK.diffDays(createdDate, today));
    var h3Date = UTBK.addDays(createdDate, 3);
    var h7Date = UTBK.addDays(createdDate, 7);

    if (item.reviewH3Done && item.reviewH7Done) {
      return {
        status: 'mastered',
        isDue: false,
        stage: 'done',
        daysElapsed: daysElapsed,
        badge: 'Tuntas Dikuasai',
        nextDate: null,
        h3Date: h3Date,
        h7Date: h7Date,
      };
    }

    if (!item.reviewH3Done && daysElapsed >= 3) {
      return {
        status: 'due_h3',
        isDue: true,
        stage: 'H+3',
        daysElapsed: daysElapsed,
        badge: 'Perlu Diulang Hari Ini (H+3)',
        nextDate: h3Date,
        h3Date: h3Date,
        h7Date: h7Date,
      };
    }

    if (item.reviewH3Done && !item.reviewH7Done && daysElapsed >= 7) {
      return {
        status: 'due_h7',
        isDue: true,
        stage: 'H+7',
        daysElapsed: daysElapsed,
        badge: 'Perlu Diulang Hari Ini (H+7)',
        nextDate: h7Date,
        h3Date: h3Date,
        h7Date: h7Date,
      };
    }

    if (!item.reviewH3Done) {
      return {
        status: 'scheduled_h3',
        isDue: false,
        stage: 'H+3',
        daysElapsed: daysElapsed,
        badge: 'Jadwal H+3: ' + UTBK.formatDateID(h3Date, false),
        nextDate: h3Date,
        h3Date: h3Date,
        h7Date: h7Date,
      };
    }

    return {
      status: 'scheduled_h7',
      isDue: false,
      stage: 'H+7',
      daysElapsed: daysElapsed,
      badge: 'Jadwal H+7: ' + UTBK.formatDateID(h7Date, false),
      nextDate: h7Date,
      h3Date: h3Date,
      h7Date: h7Date,
    };
  };
})(window.UTBK);
