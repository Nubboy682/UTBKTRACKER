// AI Practice Module (Referensi 4 PDF Asli UTBK/INTEN/Pahamify/FR PM + Split LIP Saintek & Soshum + Salin Prompt AI)
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;
  var useEffect = React.useEffect;

  UTBK.AIPractice = function AIPractice(props) {
    var userData = props.userData;
    var initialSubtest = props.initialSubtest;
    var onClearInitialSubtest = props.onClearInitialSubtest;
    var onCompletePractice = props.onCompletePractice;
    var onSaveToVault = props.onSaveToVault;
    var onNavigate = props.onNavigate;
    var onShowToast = props.onShowToast;
    var Icons = UTBK.Icons;

    var unlocked = Boolean(userData.fundamental && userData.fundamental.completed);

    // Filter state
    var subState = useState(initialSubtest || 'ALL');
    var subtestFilter = subState[0];
    var setSubtestFilter = subState[1];

    var lipDomainState = useState('ALL'); // 'ALL' | 'SAINTEK' | 'SOSHUM'
    var lipDomain = lipDomainState[0];
    var setLipDomain = lipDomainState[1];

    var sourceState = useState('ALL'); // 'ALL' | 'TO4_INTEN' | 'FR_PM_149' | 'TO3_PAHAMIFY' | 'TO5_INTEN'
    var sourceFilter = sourceState[0];
    var setSourceFilter = sourceState[1];

    var countState = useState(unlocked ? 5 : 3);
    var questionCount = countState[0];
    var setQuestionCount = countState[1];

    var diffState = useState(unlocked ? 'ALL' : 'Standar UTBK');
    var diffFilter = diffState[0];
    var setDiffFilter = diffState[1];

    // Prompt & Import modal state
    var promptOpenState = useState(false);
    var showPromptPanel = promptOpenState[0];
    var setShowPromptPanel = promptOpenState[1];

    var refQState = useState('');
    var referenceInput = refQState[0];
    var setReferenceInput = refQState[1];

    var importTextState = useState('');
    var importJsonText = importTextState[0];
    var setImportJsonText = importTextState[1];

    // Active quiz session state
    var modeState = useState('setup'); // 'setup' | 'quiz' | 'result'
    var mode = modeState[0];
    var setMode = modeState[1];

    var questionsState = useState([]);
    var questions = questionsState[0];
    var setQuestions = questionsState[1];

    var idxState = useState(0);
    var currentIdx = idxState[0];
    var setCurrentIdx = idxState[1];

    var answersState = useState({});
    var answers = answersState[0];
    var setAnswers = answersState[1];

    var flaggedState = useState({});
    var flagged = flaggedState[0];
    var setFlagged = flaggedState[1];

    var elapsedState = useState(0);
    var elapsedSec = elapsedState[0];
    var setElapsedSec = elapsedState[1];

    var savedVaultIdsState = useState({});
    var savedVaultIds = savedVaultIdsState[0];
    var setSavedVaultIds = savedVaultIdsState[1];

    var tagPickerState = useState({});
    var tagPicker = tagPickerState[0];
    var setTagPicker = tagPickerState[1];

    useEffect(function () {
      if (initialSubtest) {
        setSubtestFilter(initialSubtest);
        if (onClearInitialSubtest) onClearInitialSubtest();
      }
    }, [initialSubtest]);

    useEffect(function () {
      if (mode !== 'quiz') return;
      var t = setInterval(function () {
        setElapsedSec(function (s) { return s + 1; });
      }, 1000);
      return function () { clearInterval(t); };
    }, [mode]);

    function startGeneratedSession() {
      var effectiveCount = unlocked ? questionCount : Math.min(3, questionCount);
      var effectiveDiff = unlocked ? diffFilter : (diffFilter === 'HOTS' ? 'Standar UTBK' : diffFilter);
      var generated = UTBK.generatePracticeSession({
        subtest: subtestFilter,
        lipDomain: lipDomain,
        sourceId: sourceFilter,
        count: effectiveCount,
        difficulty: effectiveDiff,
      });
      setQuestions(generated);
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setElapsedSec(0);
      setSavedVaultIds({});
      setMode('quiz');
      onShowToast('Berhasil membuat ' + generated.length + ' soal berbasis pola 4 PDF referensi dengan konteks dimodifikasi!', 'info', 'Sesi Latihan Dimulai');
    }

    function handleImportJSON() {
      var parsed = UTBK.parseCustomAIQuestions(importJsonText);
      if (!parsed.ok) {
        onShowToast(parsed.error, 'error', 'Gagal Impor Soal');
        return;
      }
      setQuestions(parsed.questions);
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setElapsedSec(0);
      setSavedVaultIds({});
      setShowPromptPanel(false);
      setImportJsonText('');
      setMode('quiz');
      onShowToast(parsed.questions.length + ' soal dari AI eksternal berhasil dimuat!', 'success', 'Impor Berhasil');
    }

    function handleCopyPrompt() {
      var promptText = UTBK.buildAIPrompt({
        subtest: subtestFilter,
        lipDomain: lipDomain,
        count: questionCount,
        difficulty: diffFilter,
        referenceQuestion: referenceInput,
      });
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(promptText).then(function () {
          onShowToast('Prompt AI (berpola 4 PDF + split LIP Saintek/Soshum) berhasil disalin!', 'success', 'Prompt Disalin');
        }).catch(function () {
          fallbackCopy(promptText);
        });
      } else {
        fallbackCopy(promptText);
      }
    }

    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        onShowToast('Prompt AI berhasil disalin ke clipboard!', 'success', 'Prompt Disalin');
      } catch (e) {
        onShowToast('Gagal menyalin otomatis. Silakan salin manual dari kotak pratinjau.', 'warning');
      }
      document.body.removeChild(ta);
    }

    function handleSubmitQuiz() {
      var correctCount = 0;
      var subtestStats = {};
      questions.forEach(function (q) {
        if (!subtestStats[q.subtest]) subtestStats[q.subtest] = { correct: 0, total: 0 };
        subtestStats[q.subtest].total += 1;
        if (answers[q.id] === q.correctIndex) {
          correctCount++;
          subtestStats[q.subtest].correct += 1;
        }
      });

      var avgSec = questions.length ? Math.round(elapsedSec / questions.length) : 0;
      onCompletePractice({
        subtest: subtestFilter === 'LIP' && lipDomain !== 'ALL' ? ('LIP ' + lipDomain) : subtestFilter,
        difficulty: diffFilter,
        correct: correctCount,
        total: questions.length,
        avgSec: avgSec,
        subtestStats: subtestStats,
      });
      setMode('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleSaveQuestionToVault(q) {
      var chosenTag = tagPicker[q.id] || 'Salah Konsep';
      var letter = ['A', 'B', 'C', 'D', 'E'][q.correctIndex] || 'A';
      var fullText = (q.passage ? q.passage + '\n\n' : '') + q.question;
      var fullNotes = 'Jawaban Benar: (' + letter + ') ' + q.options[q.correctIndex] +
        '\n\nPembahasan:\n' + q.steps.map(function (st, i) { return (i + 1) + '. ' + st; }).join('\n') +
        (q.trapNote ? '\n\nJebakan UTBK: ' + q.trapNote : '');

      onSaveToVault({
        subtest: q.subtest,
        topic: q.referenceTag || ('Latihan AI ' + q.subtest),
        questionText: fullText,
        answerNotes: fullNotes,
        errorTag: chosenTag,
        imageData: null,
      });

      var nextSaved = Object.assign({}, savedVaultIds);
      nextSaved[q.id] = true;
      setSavedVaultIds(nextSaved);
    }

    function formatTimer(sec) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function renderLipBadge(q) {
      if (q.subtest !== 'LIP' || !q.lipDomain) return null;
      var isSaintek = q.lipDomain === 'SAINTEK';
      return html`
        <span className=${'px-2 py-0.5 rounded-md text-[11px] font-bold border ' +
          (isSaintek
            ? 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30'
            : 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30')}>
          ${isSaintek ? 'LIP • Saintek' : 'LIP • Soshum'}
        </span>
      `;
    }

    var generatedPromptPreview = UTBK.buildAIPrompt({
      subtest: subtestFilter,
      lipDomain: lipDomain,
      count: questionCount,
      difficulty: diffFilter,
      referenceQuestion: referenceInput,
    });

    // ==================== QUIZ MODE ====================
    if (mode === 'quiz' && questions.length > 0) {
      var q = questions[currentIdx];
      var subMeta = UTBK.SUBTEST_MAP[q.subtest] || UTBK.SUBTESTS[0];
      var answeredCount = Object.keys(answers).length;
      var letters = ['A', 'B', 'C', 'D', 'E'];

      return html`
        <div className="space-y-5 animate-page-enter max-w-4xl mx-auto">
          <!-- Quiz Top Bar -->
          <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className=${'px-2.5 py-1 rounded-lg text-xs font-bold border ' + subMeta.bgLight + ' ' + subMeta.bgDark}>
                ${q.subtest}
              </span>
              ${renderLipBadge(q)}
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
                ${q.difficulty}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Soal ${currentIdx + 1} / ${questions.length}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                <${Icons.Clock} className="w-3.5 h-3.5 text-brand-500" />
                <span>${formatTimer(elapsedSec)}</span>
              </div>
              <button
                onClick=${function () { setMode('setup'); }}
                className="text-xs font-medium text-slate-500 hover:text-rose-500 transition-colors"
              >
                Keluar
              </button>
            </div>
          </div>

          <!-- Question Number Pills -->
          <div className="flex flex-wrap gap-1.5">
            ${questions.map(function (item, idx) {
              var isCurr = idx === currentIdx;
              var isAns = answers[item.id] !== undefined;
              var isFlg = Boolean(flagged[item.id]);
              return html`
                <button
                  key=${item.id}
                  onClick=${function () { setCurrentIdx(idx); }}
                  className=${'w-9 h-9 rounded-xl text-xs font-bold border transition-all relative ' +
                    (isCurr
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                      : isFlg
                      ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-500/40'
                      : isAns
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800')}
                >
                  ${idx + 1}
                  ${isFlg && html`<span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500"></span>`}
                </button>
              `;
            })}
          </div>

          <!-- Question Card -->
          <div className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 text-[11px] font-semibold">
                <${Icons.Sparkles} className="w-3 h-3" /> ${q.referenceTag}
              </span>
              <button
                onClick=${function () {
                  var next = Object.assign({}, flagged);
                  next[q.id] = !next[q.id];
                  setFlagged(next);
                }}
                className=${'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ' +
                  (flagged[q.id]
                    ? 'bg-amber-50 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300')}
              >
                <${Icons.Flag} className="w-3.5 h-3.5" />
                <span>${flagged[q.id] ? 'Ditandai Ragu-ragu' : 'Tandai Ragu-ragu'}</span>
              </button>
            </div>

            ${q.passage && html`
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                ${q.passage}
              </div>
            `}

            <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
              ${q.question}
            </div>

            <!-- Options A-E -->
            <div className="space-y-2.5 pt-1">
              ${q.options.map(function (opt, oIdx) {
                var chosen = answers[q.id] === oIdx;
                return html`
                  <button
                    key=${oIdx}
                    type="button"
                    onClick=${function () {
                      var next = Object.assign({}, answers);
                      next[q.id] = oIdx;
                      setAnswers(next);
                    }}
                    className=${'w-full text-left p-4 rounded-2xl border flex items-start gap-3.5 transition-all ' +
                      (chosen
                        ? 'bg-brand-50 dark:bg-brand-500/15 border-brand-500 ring-1 ring-brand-500/40'
                        : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-slate-700')}
                  >
                    <span className=${'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ' +
                      (chosen
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300')}>
                      ${letters[oIdx] || oIdx + 1}
                    </span>
                    <span className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed pt-0.5">${opt}</span>
                  </button>
                `;
              })}
            </div>

            <!-- Footer Navigation -->
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                onClick=${function () { setCurrentIdx(Math.max(0, currentIdx - 1)); }}
                disabled=${currentIdx === 0}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 disabled:opacity-40 flex items-center gap-1"
              >
                <${Icons.ChevronLeft} className="w-4 h-4" /> Sebelumnya
              </button>

              ${currentIdx < questions.length - 1 ? html`
                <button
                  onClick=${function () { setCurrentIdx(currentIdx + 1); }}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold flex items-center gap-1"
                >
                  Berikutnya <${Icons.ChevronRight} className="w-4 h-4" />
                </button>
              ` : html`
                <button
                  onClick=${handleSubmitQuiz}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm flex items-center gap-2"
                >
                  <${Icons.CheckCircle} className="w-4 h-4" />
                  <span>Selesai & Lihat Pembahasan (${answeredCount}/${questions.length})</span>
                </button>
              `}
            </div>
          </div>
        </div>
      `;
    }

    // ==================== RESULT & STEP-BY-STEP REVIEW MODE ====================
    if (mode === 'result' && questions.length > 0) {
      var correctTotal = questions.filter(function (q) { return answers[q.id] === q.correctIndex; }).length;
      var accuracy = Math.round((correctTotal / questions.length) * 100);
      var avgSpeed = Math.round(elapsedSec / questions.length);
      var lettersRes = ['A', 'B', 'C', 'D', 'E'];

      return html`
        <div className="space-y-6 animate-page-enter max-w-4xl mx-auto">
          <!-- Score Hero Card -->
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-indigo-200 mb-2">
                  <${Icons.Award} className="w-3.5 h-3.5" /> HASIL LATIHAN SOAL AI (POLA 4 PDF)
                </span>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
                  ${accuracy >= 80 ? 'Luar Biasa! Makin Siap Tempur!' : accuracy >= 55 ? 'Bagus! Evaluasi Soal yang Masih Ragu' : 'Terus Semangat! Simpan Soal Sulit ke Mistake Vault'}
                </h2>
                <p className="text-xs sm:text-sm text-indigo-200 mt-1">
                  +${questions.length} soal otomatis ditambahkan ke progres Target Harianmu!
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick=${function () { setMode('setup'); }}
                  className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Atur Filter Baru
                </button>
                <button
                  onClick=${startGeneratedSession}
                  className="px-4 py-2.5 rounded-xl bg-white text-brand-700 hover:bg-indigo-50 text-xs sm:text-sm font-bold transition-colors"
                >
                  Latihan Lagi
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-6">
              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <div className="text-xs text-indigo-200">Skor Benar</div>
                <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums mt-0.5">${correctTotal} / ${questions.length}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <div className="text-xs text-indigo-200">Akurasi</div>
                <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums mt-0.5">${accuracy}%</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <div className="text-xs text-indigo-200">Kecepatan Rata-rata</div>
                <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums mt-0.5">${avgSpeed} dtk/soal</div>
              </div>
            </div>
          </div>

          <!-- Detailed Explanations + Save to Mistake Vault -->
          <div className="space-y-4">
            ${questions.map(function (q, idx) {
              var userAns = answers[q.id];
              var isRight = userAns === q.correctIndex;
              var wasFlagged = Boolean(flagged[q.id]);
              var isSaved = Boolean(savedVaultIds[q.id]);
              var subMeta = UTBK.SUBTEST_MAP[q.subtest] || UTBK.SUBTESTS[0];
              var selectedTag = tagPicker[q.id] || 'Salah Konsep';

              return html`
                <div key=${q.id} className="rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className=${'px-2.5 py-1 rounded-lg text-xs font-bold ' +
                        (isRight ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300')}>
                        Soal #${idx + 1} • ${isRight ? 'Benar ✓' : userAns === undefined ? 'Tidak Dijawab' : 'Salah ✗'}
                      </span>
                      <span className=${'px-2 py-0.5 rounded-md text-xs font-bold border ' + subMeta.bgLight + ' ' + subMeta.bgDark}>
                        ${q.subtest}
                      </span>
                      ${renderLipBadge(q)}
                      ${wasFlagged && html`
                        <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                          Ragu-ragu
                        </span>
                      `}
                    </div>
                    <span className="text-[11px] font-medium text-brand-600 dark:text-brand-400">
                      ${q.referenceTag}
                    </span>
                  </div>

                  ${q.passage && html`
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
                      ${q.passage}
                    </div>
                  `}

                  <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                    ${q.question}
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 text-xs sm:text-sm">
                    ${q.options.map(function (opt, oIdx) {
                      var isCorrectOpt = oIdx === q.correctIndex;
                      var isUserOpt = oIdx === userAns;
                      var cls = isCorrectOpt
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-200 font-semibold'
                        : isUserOpt && !isCorrectOpt
                        ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-900 dark:text-rose-200'
                        : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-400';
                      return html`
                        <div key=${oIdx} className=${'px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 ' + cls}>
                          <span><strong>${lettersRes[oIdx]}.</strong> ${opt}</span>
                          ${isCorrectOpt && html`<span className="text-[11px] font-bold shrink-0">Kunci ✓</span>`}
                          ${isUserOpt && !isCorrectOpt && html`<span className="text-[11px] font-bold shrink-0">Jawabanmu</span>`}
                        </div>
                      `;
                    })}
                  </div>

                  <!-- Step-by-Step Solution -->
                  <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/30 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      Pembahasan Langkah demi Langkah
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      ${q.steps.map(function (st, sIdx) {
                        return html`<li key=${sIdx}>${st}</li>`;
                      })}
                    </ol>
                    ${q.trapNote && html`
                      <div className="mt-2 pt-2 border-t border-indigo-200/70 dark:border-indigo-500/25 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                        <${Icons.AlertTriangle} className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                        <span><strong>Waspada Jebakan:</strong> ${q.trapNote}</span>
                      </div>
                    `}
                  </div>

                  <!-- Save to Mistake Vault Action Bar -->
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">Kategori:</span>
                      <select
                        value=${selectedTag}
                        onChange=${function (e) {
                          var next = Object.assign({}, tagPicker);
                          next[q.id] = e.target.value;
                          setTagPicker(next);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                      >
                        ${UTBK.ERROR_TAGS.map(function (t) {
                          return html`<option key=${t.id} value=${t.id}>${t.label}</option>`;
                        })}
                      </select>
                    </div>

                    <button
                      onClick=${function () { handleSaveQuestionToVault(q); }}
                      disabled=${isSaved}
                      className=${'px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ' +
                        (isSaved
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 cursor-default'
                          : !isRight || wasFlagged
                          ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-500/20 text-slate-700 dark:text-slate-200')}
                    >
                      <${isSaved ? Icons.Check : Icons.Archive} className="w-3.5 h-3.5" />
                      <span>${isSaved ? 'Tersimpan di Mistake Vault (H+3 & H+7)' : 'Simpan ke Mistake Vault'}</span>
                    </button>
                  </div>
                </div>
              `;
            })}
          </div>
        </div>
      `;
    }

    // ==================== SETUP & PROMPT GENERATOR VIEW ====================
    return html`
      <div className="space-y-6 animate-page-enter">
        <!-- Header -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 text-xs font-bold mb-1.5">
              <${Icons.Sparkles} className="w-3.5 h-3.5" /> POLA 4 PDF REFERENSI ASLI UTBK + SPLIT LIP SAINTEK / SOSHUM
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Latihan Soal AI
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Diadaptasi langsung dari pola TO-4 & TO-5 Prosus INTEN, 149 FR PM SNBT 2026, dan TO-3 PK Pahamify dengan modifikasi konteks, angka, & jebakan khas UTBK.
            </p>
          </div>

          <button
            onClick=${function () { setShowPromptPanel(!showPromptPanel); }}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:border-brand-400 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 shrink-0 shadow-xs transition-colors"
          >
            <${Icons.Copy} className="w-4 h-4 text-brand-500" />
            <span>${showPromptPanel ? 'Tutup Prompt AI' : 'Salin Prompt AI & Impor'}</span>
          </button>
        </div>

        <!-- Integrated 4 Official Reference PDFs Strip -->
        <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
              <${Icons.ShieldCheck} className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              4 Sumber PDF Referensi Terpasang (Filter Paket Pola):
            </span>
            <span className="text-[11px] text-indigo-700 dark:text-indigo-300">
              Format asli: Flowchart, Bahasa Panda, P vs Q, Kecukupan Data, B/S, Paired Text, Fraktal
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            ${(UTBK.PDF_SOURCES || []).map(function (src) {
              var active = sourceFilter === src.id;
              return html`
                <button
                  key=${src.id}
                  onClick=${function () { setSourceFilter(src.id); }}
                  className=${'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ' +
                    (active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-indigo-200/70 dark:border-slate-700 hover:border-indigo-400')}
                >
                  ${src.label}
                </button>
              `;
            })}
          </div>
        </div>

        <!-- Gate Status Banner (Preview vs Full Access) -->
        ${!unlocked ? html`
          <div className="p-4 sm:p-5 rounded-3xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 shrink-0">
                <${Icons.Lock} className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Mode Pratinjau Terbatas (Maks. 3 Soal • Non-HOTS)
                </div>
                <p className="text-xs sm:text-sm text-amber-800/90 dark:text-amber-300/90 mt-0.5">
                  Selesaikan <strong>Fase Fundamental (7 Hari)</strong> terlebih dahulu untuk membuka mode Drilling Penuh (5–15 soal sekaligus & level HOTS).
                </p>
              </div>
            </div>
            <button
              onClick=${function () { onNavigate('fundamental'); }}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shrink-0 transition-colors"
            >
              Buka Fase Fundamental →
            </button>
          </div>
        ` : html`
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 font-medium">
            <${Icons.Unlock} className="w-4 h-4 text-emerald-600 shrink-0" />
            <span><strong>Fase Intensif Terbuka Penuh!</strong> Seluruh 7 subtes, split LIP Saintek & Soshum, hingga 15 soal/sesi, dan level HOTS siap dilatih.</span>
          </div>
        `}

        <!-- External AI Prompt & Manual/JSON Import Panel -->
        ${showPromptPanel && html`
          <div className="rounded-3xl bg-white dark:bg-[#111827] border-2 border-brand-200 dark:border-brand-500/40 p-6 shadow-soft space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                  Salin Prompt AI (Pola 4 PDF) & Impor Soal Referensi
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Prompt sudah otomatis menyertakan pola khas 4 PDF referensi (INTEN TO-4/5, Pahamify PK, 149 FR PM) serta pembagian LIP Saintek & Soshum.
                </p>
              </div>
              <button onClick=${function () { setShowPromptPanel(false); }} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <${Icons.X} className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  1. Tempel Soal Asli UTBK Referensi Tambahan (Opsional)
                </label>
                <textarea
                  rows="3"
                  value=${referenceInput}
                  onInput=${function (e) { setReferenceInput(e.target.value); }}
                  placeholder="Opsional: tempel soal asli UTBK/PDF lain yang ingin kamu modifikasi konteks & angkanya..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                ></textarea>

                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Pratinjau Prompt Otomatis (Sesuai Filter Pilihanmu)
                </label>
                <pre className="p-3 rounded-xl bg-slate-900 text-indigo-100 text-[11px] leading-relaxed overflow-x-auto max-h-48 whitespace-pre-wrap font-mono">${generatedPromptPreview}</pre>

                <button
                  onClick=${handleCopyPrompt}
                  className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <${Icons.Copy} className="w-4 h-4" />
                  <span>Salin Prompt AI Otomatis</span>
                </button>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  2. Impor Hasil JSON dari AI untuk Langsung Dikerjakan (Opsional)
                </label>
                <textarea
                  rows="9"
                  value=${importJsonText}
                  onInput=${function (e) { setImportJsonText(e.target.value); }}
                  placeholder='Tempel output blok JSON dari ChatGPT / Gemini di sini, lalu klik "Muat JSON ke Kuis Interaktif"...'
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                ></textarea>
                <button
                  onClick=${handleImportJSON}
                  disabled=${!importJsonText.trim()}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <${Icons.Play} className="w-4 h-4" />
                  <span>Muat JSON ke Kuis Interaktif</span>
                </button>
              </div>
            </div>
          </div>
        `}

        <!-- Main Filter & Generator Card -->
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft space-y-6">
            <!-- Subtest Selection -->
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                Pilih Subtes Resmi (7 Subtes)
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick=${function () { setSubtestFilter('ALL'); }}
                  className=${'px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ' +
                    (subtestFilter === 'ALL'
                      ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400')}
                >
                  Semua 7 Subtes
                </button>
                ${UTBK.SUBTESTS.map(function (sub) {
                  var active = subtestFilter === sub.code;
                  return html`
                    <button
                      key=${sub.code}
                      onClick=${function () { setSubtestFilter(sub.code); }}
                      className=${'px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ' +
                        (active
                          ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400')}
                    >
                      ${sub.code} — ${sub.shortName}
                    </button>
                  `;
                })}
              </div>
            </div>

            <!-- Dedicated LIP Split Selector: Saintek vs Soshum -->
            ${(subtestFilter === 'LIP' || subtestFilter === 'ALL') && html`
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Pembagian Bidang LIP (Literasi Ilmu Pengetahuan)
                  </label>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Dibagi 2 rumpun: Saintek & Soshum
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  ${[
                    { id: 'ALL', title: 'Campuran (50:50)', sub: 'Saintek + Soshum seimbang' },
                    { id: 'SAINTEK', title: 'LIP — Saintek', sub: 'Fisika, Kimia, Biologi, Bumi' },
                    { id: 'SOSHUM', title: 'LIP — Soshum', sub: 'Sejarah, Ekonomi, Sosiologi, Sastra' },
                  ].map(function (opt) {
                    var active = lipDomain === opt.id;
                    return html`
                      <button
                        key=${opt.id}
                        type="button"
                        onClick=${function () { setLipDomain(opt.id); }}
                        className=${'p-3 rounded-xl border text-left transition-all ' +
                          (active
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-emerald-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-400')}
                      >
                        <div className="text-xs font-bold">${opt.title}</div>
                        <div className=${'text-[10px] mt-0.5 ' + (active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400')}>
                          ${opt.sub}
                        </div>
                      </button>
                    `;
                  })}
                </div>
              </div>
            `}

            <!-- Question Count & Difficulty -->
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                  Jumlah Soal
                </label>
                <div className="grid grid-cols-4 gap-2">
                  ${[3, 5, 10, 15].map(function (n) {
                    var lockedCount = !unlocked && n > 3;
                    var active = (unlocked ? questionCount : Math.min(3, questionCount)) === n;
                    return html`
                      <button
                        key=${n}
                        disabled=${lockedCount}
                        onClick=${function () { setQuestionCount(n); }}
                        className=${'py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ' +
                          (lockedCount
                            ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed opacity-60'
                            : active
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400')}
                      >
                        ${lockedCount && html`<${Icons.Lock} className="w-3 h-3" />`}
                        <span>${n}</span>
                      </button>
                    `;
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                  Tingkat Kesulitan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  ${['ALL', 'Dasar', 'Standar UTBK', 'HOTS'].map(function (d) {
                    var lockedHots = !unlocked && d === 'HOTS';
                    var active = diffFilter === d;
                    return html`
                      <button
                        key=${d}
                        disabled=${lockedHots}
                        onClick=${function () { setDiffFilter(d); }}
                        className=${'py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ' +
                          (lockedHots
                            ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed opacity-60'
                            : active
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400')}
                      >
                        ${lockedHots && html`<${Icons.Lock} className="w-3 h-3" />`}
                        <span>${d === 'ALL' ? 'Campuran' : d}</span>
                      </button>
                    `;
                  })}
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick=${startGeneratedSession}
                className="flex-1 sm:flex-none px-6 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm shadow-sm shadow-brand-500/25 flex items-center justify-center gap-2 transition-all"
              >
                <${Icons.Sparkles} className="w-4 h-4" />
                <span>Buat & Mulai Latihan Sekarang</span>
              </button>
              <button
                onClick=${handleCopyPrompt}
                className="px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                <${Icons.Copy} className="w-4 h-4" />
                <span>Salin Prompt AI</span>
              </button>
            </div>
          </div>

          <!-- Recent Practice History Sidebar Card -->
          <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-6 shadow-soft flex flex-col justify-between">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-1">
                Riwayat Latihan Terakhir
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Semua sesi otomatis masuk ke target 30 soal harian & skor kesiapan subtes.
              </p>

              ${(!userData.practiceHistory || !userData.practiceHistory.length) ? html`
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800 text-center">
                  <${Icons.Sparkles} className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Belum ada riwayat sesi latihan. Mulai latihan pertamamu!
                  </div>
                </div>
              ` : html`
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  ${userData.practiceHistory.slice(0, 6).map(function (h) {
                    var pct = Math.round((h.correct / Math.max(1, h.total)) * 100);
                    return html`
                      <div key=${h.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            ${h.subtest === 'ALL' ? 'Campuran 7 Subtes' : h.subtest} • ${h.total} soal
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            ${UTBK.formatDateID(h.date, false)} • ${h.avgSec} dtk/soal
                          </div>
                        </div>
                        <span className=${'px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ' +
                          (pct >= 75
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : pct >= 50
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300')}>
                          ${pct}%
                        </span>
                      </div>
                    `;
                  })}
                </div>
              `}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              💡 <strong>Tips:</strong> Pilih <strong>LIP</strong> lalu atur <em>Campuran (50:50)</em>, <em>LIP Saintek</em>, atau <em>LIP Soshum</em> sesuai kebutuhan belajarmu!
            </div>
          </div>
        </div>
      </div>
    `;
  };
})(window.UTBK);
