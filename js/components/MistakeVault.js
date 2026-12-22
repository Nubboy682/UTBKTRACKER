// Mistake Vault (Spaced Repetition H+3 & H+7, Text + Screenshot Upload, Active Recall Reveal)
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;

  UTBK.MistakeVault = function MistakeVault(props) {
    var userData = props.userData;
    var onAddVaultItem = props.onAddVaultItem;
    var onMarkReviewed = props.onMarkReviewed;
    var onDeleteVaultItem = props.onDeleteVaultItem;
    var onShowToast = props.onShowToast;
    var Icons = UTBK.Icons;

    var tabState = useState('ALL'); // 'ALL' | 'DUE' | 'SCHEDULED' | 'MASTERED'
    var filterTab = tabState[0];
    var setFilterTab = tabState[1];

    var subFilterState = useState('ALL');
    var subFilter = subFilterState[0];
    var setSubFilter = subFilterState[1];

    var showFormState = useState(false);
    var showForm = showFormState[0];
    var setShowForm = showFormState[1];

    var revealState = useState({});
    var revealed = revealState[0];
    var setRevealed = revealState[1];

    var lightboxState = useState(null);
    var lightboxImg = lightboxState[0];
    var setLightboxImg = lightboxState[1];

    // Add form states
    var subState = useState('PK');
    var subtest = subState[0];
    var setSubtest = subState[1];

    var topicState = useState('');
    var topic = topicState[0];
    var setTopic = topicState[1];

    var dateState = useState(UTBK.toDateKey());
    var savedDate = dateState[0];
    var setSavedDate = dateState[1];

    var qTextState = useState('');
    var questionText = qTextState[0];
    var setQuestionText = qTextState[1];

    var ansState = useState('');
    var answerNotes = ansState[0];
    var setAnswerNotes = ansState[1];

    var tagState = useState('Salah Konsep');
    var errorTag = tagState[0];
    var setErrorTag = tagState[1];

    var imgState = useState(null);
    var imageData = imgState[0];
    var setImageData = imgState[1];

    var uploadingState = useState(false);
    var isUploading = uploadingState[0];
    var setIsUploading = uploadingState[1];

    var todayKey = UTBK.toDateKey();
    var vaultItems = (userData.mistakeVault || []).map(function (it) {
      return Object.assign({}, it, {
        sr: UTBK.getSpacedRepetitionStatus(it, todayKey),
      });
    });

    // Sort: Due items first, then scheduled, then mastered
    vaultItems.sort(function (a, b) {
      if (a.sr.isDue !== b.sr.isDue) return a.sr.isDue ? -1 : 1;
      if (a.sr.status === 'mastered' && b.sr.status !== 'mastered') return 1;
      if (b.sr.status === 'mastered' && a.sr.status !== 'mastered') return -1;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });

    var dueCount = vaultItems.filter(function (i) { return i.sr.isDue; }).length;
    var masteredCount = vaultItems.filter(function (i) { return i.sr.status === 'mastered'; }).length;
    var scheduledCount = vaultItems.length - dueCount - masteredCount;

    var filtered = vaultItems.filter(function (item) {
      var okSub = subFilter === 'ALL' || item.subtest === subFilter;
      var okTab = filterTab === 'ALL' ||
        (filterTab === 'DUE' && item.sr.isDue) ||
        (filterTab === 'SCHEDULED' && !item.sr.isDue && item.sr.status !== 'mastered') ||
        (filterTab === 'MASTERED' && item.sr.status === 'mastered');
      return okSub && okTab;
    });

    function handleFileChange(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      setIsUploading(true);
      UTBK.compressImageFile(file).then(function (dataUrl) {
        setImageData(dataUrl);
        setIsUploading(false);
        onShowToast('Screenshot soal berhasil diunggah & dikompresi otomatis!', 'success');
      }).catch(function (err) {
        setIsUploading(false);
        onShowToast(err.message || 'Gagal mengunggah gambar.', 'error');
      });
    }

    function handleSaveItem(e) {
      e.preventDefault();
      if (!topic.trim() && !questionText.trim() && !imageData) {
        onShowToast('Isi topik/teks soal atau unggah screenshot soal terlebih dahulu.', 'warning');
        return;
      }
      onAddVaultItem({
        subtest: subtest,
        topic: topic.trim() || ('Soal Sulit ' + subtest),
        questionText: questionText.trim(),
        answerNotes: answerNotes.trim(),
        errorTag: errorTag,
        imageData: imageData,
        createdDate: savedDate || UTBK.toDateKey(),
      });
      setTopic('');
      setQuestionText('');
      setAnswerNotes('');
      setImageData(null);
      setSavedDate(UTBK.toDateKey());
      setShowForm(false);
    }

    return html`
      <div className="space-y-6 animate-page-enter">
        <!-- Header -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-bold mb-1.5">
              <${Icons.Archive} className="w-3.5 h-3.5" /> SPACED REPETITION OTOMATIS (H+3 & H+7)
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Mistake Vault
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Simpan soal sulit atau salah (teks maupun screenshot). Sistem otomatis menandai <strong>"Perlu Diulang Hari Ini"</strong> pada H+3 dan H+7!
            </p>
          </div>
          <button
            onClick=${function () { setShowForm(!showForm); }}
            className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold shadow-xs flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <${showForm ? Icons.X : Icons.Plus} className="w-4 h-4" />
            <span>${showForm ? 'Tutup Form' : 'Tambah Soal ke Vault'}</span>
          </button>
        </div>

        <!-- KPI Strip -->
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button onClick=${function () { setFilterTab('DUE'); }} className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-left">
            <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">Perlu Diulang Hari Ini</div>
            <div className="font-display font-extrabold text-2xl text-rose-600 dark:text-rose-400 tabular-nums mt-1">${dueCount}</div>
          </button>
          <button onClick=${function () { setFilterTab('SCHEDULED'); }} className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 text-left">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Menunggu H+3 / H+7</div>
            <div className="font-display font-extrabold text-2xl text-amber-600 dark:text-amber-400 tabular-nums mt-1">${scheduledCount}</div>
          </button>
          <button onClick=${function () { setFilterTab('MASTERED'); }} className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 text-left">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Tuntas Dikuasai</div>
            <div className="font-display font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">${masteredCount}</div>
          </button>
          <button onClick=${function () { setFilterTab('ALL'); }} className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 text-left">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total di Vault</div>
            <div className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums mt-1">${vaultItems.length}</div>
          </button>
        </div>

        <!-- Add Mistake Vault Form (Supports Text + Screenshot Upload) -->
        ${showForm && html`
          <form onSubmit=${handleSaveItem} className="rounded-3xl bg-white dark:bg-[#111827] border-2 border-brand-200 dark:border-brand-500/40 p-6 shadow-soft space-y-4">
            <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              Simpan Soal Sulit Baru (Teks / Screenshot)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Subtes</label>
                <select
                  value=${subtest}
                  onChange=${function (e) { setSubtest(e.target.value); }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white"
                >
                  ${UTBK.SUBTESTS.map(function (s) {
                    return html`<option key=${s.code} value=${s.code}>${s.code} — ${s.shortName}</option>`;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kategori Kesalahan</label>
                <select
                  value=${errorTag}
                  onChange=${function (e) { setErrorTag(e.target.value); }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                >
                  ${UTBK.ERROR_TAGS.map(function (t) {
                    return html`<option key=${t.id} value=${t.id}>${t.label}</option>`;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tanggal Soal Disimpan
                </label>
                <input
                  type="date"
                  value=${savedDate}
                  onInput=${function (e) { setSavedDate(e.target.value); }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Jadwal ulang otomatis: H+3 (${UTBK.formatDateID(UTBK.addDays(savedDate, 3), false)}) & H+7 (${UTBK.formatDateID(UTBK.addDays(savedDate, 7), false)})
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul / Topik Soal *</label>
              <input
                type="text"
                required
                value=${topic}
                onInput=${function (e) { setTopic(e.target.value); }}
                placeholder="contoh: Perbandingan Kuantitas P vs Q Aljabar / Grafik Laju Enzim LIP"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Teks Soal (Opsional jika unggah gambar)</label>
                <textarea
                  rows="4"
                  value=${questionText}
                  onInput=${function (e) { setQuestionText(e.target.value); }}
                  placeholder="Ketik atau tempel isi soal di sini..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                ></textarea>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kunci Jawaban & Pembahasan / Catatan</label>
                <textarea
                  rows="4"
                  value=${answerNotes}
                  onInput=${function (e) { setAnswerNotes(e.target.value); }}
                  placeholder="Tulis kunci jawaban, langkah cepat, dan trik menghindari jebakannya (disembunyikan saat mode review)..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                ></textarea>
              </div>
            </div>

            <!-- Screenshot Upload Box -->
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Unggah Gambar / Screenshot Soal (Opsional)
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-500/20 border border-dashed border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors">
                  <${Icons.Image} className="w-4 h-4 text-brand-500" />
                  <span>${isUploading ? 'Memproses gambar...' : imageData ? 'Ganti Screenshot' : 'Pilih Gambar / Screenshot (PNG/JPG)'}</span>
                  <input type="file" accept="image/*" onChange=${handleFileChange} className="hidden" />
                </label>
                ${imageData && html`
                  <div className="flex items-center gap-2">
                    <img src=${imageData} alt="Pratinjau soal" className="h-14 w-auto rounded-lg border border-slate-200 dark:border-slate-700 object-cover" />
                    <button
                      type="button"
                      onClick=${function () { setImageData(null); }}
                      className="text-xs text-rose-500 font-semibold hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                `}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick=${function () { setShowForm(false); }}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold"
              >
                Simpan ke Mistake Vault
              </button>
            </div>
          </form>
        `}

        <!-- Filter Controls -->
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            ${[
              { id: 'ALL', label: 'Semua (' + vaultItems.length + ')' },
              { id: 'DUE', label: 'Perlu Diulang (' + dueCount + ')' },
              { id: 'SCHEDULED', label: 'Terjadwal (' + scheduledCount + ')' },
              { id: 'MASTERED', label: 'Tuntas (' + masteredCount + ')' },
            ].map(function (tb) {
              return html`
                <button
                  key=${tb.id}
                  onClick=${function () { setFilterTab(tb.id); }}
                  className=${'px-3 py-1.5 rounded-xl text-xs font-bold transition-all ' +
                    (filterTab === tb.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300')}
                >
                  ${tb.label}
                </button>
              `;
            })}
          </div>

          <select
            value=${subFilter}
            onChange=${function (e) { setSubFilter(e.target.value); }}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 w-fit"
          >
            <option value="ALL">Semua 7 Subtes</option>
            ${UTBK.SUBTESTS.map(function (s) {
              return html`<option key=${s.code} value=${s.code}>${s.code} — ${s.shortName}</option>`;
            })}
          </select>
        </div>

        <!-- Mistake Vault Cards -->
        ${!filtered.length ? html`
          <div className="rounded-3xl bg-white dark:bg-[#111827] border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
            <${Icons.Archive} className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
            <div className="font-display font-bold text-base text-slate-900 dark:text-white">
              ${vaultItems.length ? 'Tidak ada soal pada filter ini.' : 'Mistake Vault Masih Kosong'}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Simpan soal yang salah atau membuatmu ragu dari halaman <strong>Latihan Soal AI</strong>, <strong>Error Log</strong>, atau unggah screenshot soal sulit langsung di sini.
            </p>
          </div>
        ` : html`
          <div className="grid grid-cols-1 gap-4">
            ${filtered.map(function (item) {
              var sr = item.sr;
              var subMeta = UTBK.SUBTEST_MAP[item.subtest] || UTBK.SUBTESTS[0];
              var tagMeta = UTBK.ERROR_TAGS.find(function (t) { return t.id === item.errorTag; });
              var isRevealed = Boolean(revealed[item.id]);

              return html`
                <div
                  key=${item.id}
                  className=${'rounded-3xl bg-white dark:bg-[#111827] border p-5 sm:p-6 shadow-xs space-y-4 transition-all ' +
                    (sr.isDue
                      ? 'border-rose-300 dark:border-rose-500/50 ring-1 ring-rose-500/20'
                      : sr.status === 'mastered'
                      ? 'border-emerald-200 dark:border-emerald-500/30'
                      : 'border-slate-200/80 dark:border-slate-800')}
                >
                  <!-- Top Badges Row -->
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className=${'px-2.5 py-0.5 rounded-lg text-xs font-bold border ' + subMeta.bgLight + ' ' + subMeta.bgDark}>
                        ${item.subtest}
                      </span>
                      ${tagMeta && html`
                        <span className=${'px-2 py-0.5 rounded-md text-[11px] font-bold border ' + tagMeta.colorClass}>
                          ${tagMeta.label}
                        </span>
                      `}
                      <span className=${'px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 ' +
                        (sr.isDue
                          ? 'bg-rose-500 text-white animate-soft-pulse'
                          : sr.status === 'mastered'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300')}>
                        ${sr.badge}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">
                        Disimpan: ${UTBK.formatDateID(item.createdDate || UTBK.toDateKey(item.createdAt), false)}
                      </span>
                      <button
                        onClick=${function () { onDeleteVaultItem(item.id); }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                        title="Hapus soal dari Vault"
                      >
                        <${Icons.Trash} className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <!-- Title & Question Text -->
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">${item.topic}</h3>
                    ${item.questionText && html`
                      <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed bg-slate-50 dark:bg-slate-900/70 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800">
                        ${item.questionText}
                      </p>
                    `}
                  </div>

                  <!-- Uploaded Screenshot -->
                  ${item.imageData && html`
                    <div>
                      <img
                        src=${item.imageData}
                        alt=${item.topic}
                        onClick=${function () { setLightboxImg(item.imageData); }}
                        className="max-h-72 rounded-2xl border border-slate-200 dark:border-slate-700 cursor-zoom-in hover:opacity-95 transition-opacity"
                      />
                      <div className="text-[11px] text-slate-400 mt-1">Klik gambar untuk memperbesar.</div>
                    </div>
                  `}

                  <!-- Active Recall Answer Toggle -->
                  ${item.answerNotes && html`
                    <div>
                      <button
                        onClick=${function () {
                          var next = Object.assign({}, revealed);
                          next[item.id] = !next[item.id];
                          setRevealed(next);
                        }}
                        className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
                      >
                        <${isRevealed ? Icons.EyeOff : Icons.Eye} className="w-3.5 h-3.5" />
                        <span>${isRevealed ? 'Sembunyikan Pembahasan' : 'Lihat Kunci Jawaban & Pembahasan (Uji Ingatan Dulu!)'}</span>
                      </button>
                      ${isRevealed && html`
                        <div className="mt-2 p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                          ${item.answerNotes}
                        </div>
                      `}
                    </div>
                  `}

                  <!-- Spaced Repetition H+3 & H+7 Timeline + "Sudah Paham" Button -->
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className=${'inline-flex items-center gap-1.5 font-semibold ' + (item.reviewH3Done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400')}>
                        <${item.reviewH3Done ? Icons.CheckCircle : Icons.Clock} className="w-4 h-4" />
                        <span>H+3 (${UTBK.formatDateID(sr.h3Date, false)})</span>
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">→</span>
                      <span className=${'inline-flex items-center gap-1.5 font-semibold ' + (item.reviewH7Done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400')}>
                        <${item.reviewH7Done ? Icons.CheckCircle : Icons.Clock} className="w-4 h-4" />
                        <span>H+7 (${UTBK.formatDateID(sr.h7Date, false)})</span>
                      </span>
                    </div>

                    ${sr.status !== 'mastered' && html`
                      <button
                        onClick=${function () { onMarkReviewed(item.id, !item.reviewH3Done ? 'H3' : 'H7'); }}
                        className=${'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ' +
                          (sr.isDue
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-500/20 text-slate-700 dark:text-slate-200')}
                      >
                        <${Icons.Check} className="w-4 h-4" />
                        <span>
                          Sudah Paham (${!item.reviewH3Done ? 'Tandai Review H+3' : 'Tandai Review H+7 Tuntas'})
                        </span>
                      </button>
                    `}
                  </div>
                </div>
              `;
            })}
          </div>
        `}

        <!-- Image Lightbox Modal -->
        ${lightboxImg && html`
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs" onClick=${function () { setLightboxImg(null); }}>
            <div className="relative max-w-4xl max-h-[90vh]" onClick=${function (e) { e.stopPropagation(); }}>
              <button
                onClick=${function () { setLightboxImg(null); }}
                className="absolute -top-3 -right-3 p-2 rounded-full bg-white text-slate-900 shadow-lg"
              >
                <${Icons.X} className="w-5 h-5" />
              </button>
              <img src=${lightboxImg} alt="Perbesaran soal" className="max-h-[85vh] w-auto rounded-2xl shadow-2xl" />
            </div>
          </div>
        `}
      </div>
    `;
  };
})(window.UTBK);
