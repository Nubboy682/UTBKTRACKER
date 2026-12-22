// Official UTBK Tracker Constants & Configuration
(function (UTBK) {
  UTBK.DEFAULT_START_DATE = '2026-12-21';
  UTBK.DEFAULT_TARGET_DATE = '2027-04-20';
  UTBK.DEFAULT_DAILY_TARGET = 30;
  UTBK.FUNDAMENTAL_DAYS = 7;

  // 7 Official Subtests (Consistent across entire app — LIP replaces LBI)
  UTBK.SUBTESTS = [
    {
      code: 'PU',
      name: 'Penalaran Umum',
      shortName: 'Penalaran Umum',
      group: 'TPS',
      color: '#6366f1',
      bgLight: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      bgDark: 'dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
      targetSecPerQ: 60,
      description: 'Penalaran induktif, deduktif, silogisme, dan penalaran kuantitatif dasar.',
    },
    {
      code: 'PPU',
      name: 'Pengetahuan & Pemahaman Umum',
      shortName: 'Pengetahuan Umum',
      group: 'TPS',
      color: '#8b5cf6',
      bgLight: 'bg-violet-50 text-violet-700 border-violet-200',
      bgDark: 'dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
      targetSecPerQ: 45,
      description: 'Kosakata, makna tersirat, hubungan antarkalimat, dan struktur gagasan.',
    },
    {
      code: 'PBM',
      name: 'Pemahaman Bacaan & Menulis',
      shortName: 'Bacaan & Menulis',
      group: 'TPS',
      color: '#ec4899',
      bgLight: 'bg-pink-50 text-pink-700 border-pink-200',
      bgDark: 'dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30',
      targetSecPerQ: 75,
      description: 'EYD V, kalimat efektif, kepaduan paragraf, dan inti bacaan.',
    },
    {
      code: 'PK',
      name: 'Pengetahuan Kuantitatif',
      shortName: 'Kuantitatif',
      group: 'TPS',
      color: '#f59e0b',
      bgLight: 'bg-amber-50 text-amber-700 border-amber-200',
      bgDark: 'dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      targetSecPerQ: 90,
      description: 'Aljabar, bilangan, geometri, fungsi, kecukupan data, dan perbandingan P vs Q.',
    },
    {
      code: 'LIP',
      name: 'Literasi Ilmu Pengetahuan',
      shortName: 'Literasi IP',
      group: 'Literasi',
      color: '#10b981',
      bgLight: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      bgDark: 'dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
      targetSecPerQ: 85,
      description: 'Dibagi 2 rumpun: LIP Saintek (Fisika, Kimia, Biologi) & LIP Soshum (Sejarah, Ekonomi, Sosiologi, Humaniora).',
    },
    {
      code: 'LBE',
      name: 'Literasi Bahasa Inggris',
      shortName: 'Literasi Inggris',
      group: 'Literasi',
      color: '#0ea5e9',
      bgLight: 'bg-sky-50 text-sky-700 border-sky-200',
      bgDark: 'dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
      targetSecPerQ: 60,
      description: 'Main idea, inference, tone/attitude, vocabulary in context, dan perbandingan dua teks.',
    },
    {
      code: 'PM',
      name: 'Penalaran Matematika',
      shortName: 'Penalaran Mat',
      group: 'Literasi',
      color: '#f43f5e',
      bgLight: 'bg-rose-50 text-rose-700 border-rose-200',
      bgDark: 'dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
      targetSecPerQ: 120,
      description: 'Pemodelan masalah kontekstual, optimasi, peluang, statistika, dan geometri terapan.',
    },
  ];

  UTBK.SUBTEST_MAP = UTBK.SUBTESTS.reduce(function (acc, item) {
    acc[item.code] = item;
    return acc;
  }, {});

  UTBK.UNDERSTANDING_LABELS = {
    1: { label: 'Sangat Kurang Paham', short: 'Sangat Lemah', reminder: '3x Pengingat/Hari', badge: 'Prioritas Kritis', color: 'rose' },
    2: { label: 'Kurang Paham', short: 'Lemah', reminder: '2x Pengingat/Hari', badge: 'Prioritas Tinggi', color: 'amber' },
    3: { label: 'Cukup Paham', short: 'Cukup', reminder: '1x Pengingat/Hari', badge: 'Prioritas Sedang', color: 'yellow' },
    4: { label: 'Paham', short: 'Baik', reminder: '1x Pengingat Ringan', badge: 'Maintenance', color: 'sky' },
    5: { label: 'Sangat Paham', short: 'Kuat', reminder: 'Review Singkat', badge: 'Jaga Ingatan', color: 'emerald' },
  };

  UTBK.ROADMAP_PHASES = [
    {
      id: 'fundamental',
      title: 'Fase Fundamental',
      rangeLabel: 'Hari 1–7',
      subLabel: 'Sejak tombol mulai ditekan',
      startDay: 1,
      endDay: 7,
      desc: 'Tonton & checklist 3 playlist YouTube Fundamental (Matematika, Bahasa Indonesia, dan Penalaran Matematika).',
    },
    {
      id: 'deepening',
      title: 'Pendalaman Materi & Latihan per Subtes',
      rangeLabel: 'Minggu 2–8',
      subLabel: 'Hari 8–56',
      startDay: 8,
      endDay: 56,
      desc: 'Perkuat subtes lemah lewat distribusi target adaptif 30 soal/hari dan catat konsep penting di Error Log.',
    },
    {
      id: 'drilling',
      title: 'Drilling Soal HOTS & Tryout Rutin',
      rangeLabel: 'Minggu 9–14',
      subLabel: 'Hari 57–98',
      startDay: 57,
      endDay: 98,
      desc: 'Latihan soal HOTS berbatas waktu, Tryout minimal 1x seminggu, dan evaluasi konsisten lewat grafik skor.',
    },
    {
      id: 'tapering',
      title: 'Review Ringan, Error Log & Jaga Kondisi',
      rangeLabel: 'Minggu 15–17',
      subLabel: 'Hari 99–120 (Menjelang 20 April)',
      startDay: 99,
      endDay: 120,
      desc: 'Fokus menuntaskan Mistake Vault & Error Log, jaga pola tidur, kesehatan fisik, dan ketenangan mental.',
    },
  ];

  UTBK.ERROR_TAGS = [
    {
      id: 'Kurang Teliti',
      label: '[Kurang Teliti]',
      colorClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      dotColor: '#f59e0b',
      tip: 'Biasakan baca ulang pertanyaan & garis bawahi kata kunci negatif (kecuali/bukan).',
    },
    {
      id: 'Kehabisan Waktu',
      label: '[Kehabisan Waktu]',
      colorClass: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
      dotColor: '#f97316',
      tip: 'Latih pacing lewat Timer per-soal dan terapkan strategi skip soal > 2 menit.',
    },
    {
      id: 'Salah Konsep',
      label: '[Salah Konsep]',
      colorClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
      dotColor: '#f43f5e',
      tip: 'Kembali ke materi dasar, tulis ringkasan konsep dengan bahasamu sendiri, lalu ulang H+3 & H+7.',
    },
    {
      id: 'Tidak Tahu Rumus',
      label: '[Tidak Tahu Rumus]',
      colorClass: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
      dotColor: '#8b5cf6',
      tip: 'Simpan rumus cepat & syarat penggunaannya di catatan perbaikan, lalu praktikkan di 3 soal serupa.',
    },
  ];

  UTBK.MOODS = [
    {
      id: 'Bersemangat',
      emoji: '🔥',
      label: 'Bersemangat',
      desc: 'Energi penuh & siap tancap gas!',
      advice: 'Manfaatkan momentum ini untuk menaklukkan subtes prioritas tertinggimu atau soal HOTS!',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
      dotColor: '#10b981',
    },
    {
      id: 'Biasa Saja',
      emoji: '🙂',
      label: 'Biasa Saja',
      desc: 'Stabil, tenang, dan siap konsisten.',
      advice: 'Konsistensi di hari biasa adalah pembeda terbesar. Mulai dari 1 sesi Pomodoro 25 menit dulu.',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
      dotColor: '#0ea5e9',
    },
    {
      id: 'Lelah',
      emoji: '😮‍💨',
      label: 'Lelah',
      desc: 'Energi agak turun, butuh ritme santai.',
      advice: 'Jangan dipaksa drilling berat. Cukup review ringan Mistake Vault atau cicil 10–15 soal mudah.',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
      dotColor: '#f59e0b',
    },
    {
      id: 'Stres',
      emoji: '🌧️',
      label: 'Stres',
      desc: 'Pikiran penuh / jenuh, perlu jaga mental.',
      advice: 'Tarik napas dalam-dalam. Kamu bisa pakai fitur Rest Day (1x/minggu) agar streak tetap aman sambil istirahat.',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
      dotColor: '#f43f5e',
    },
  ];

  UTBK.PTN_SUGGESTIONS = [
    'Universitas Indonesia (UI)',
    'Institut Teknologi Bandung (ITB)',
    'Universitas Gadjah Mada (UGM)',
    'Institut Teknologi Sepuluh Nopember (ITS)',
    'Universitas Airlangga (UNAIR)',
    'Universitas Padjadjaran (UNPAD)',
    'Universitas Diponegoro (UNDIP)',
    'Universitas Brawijaya (UB)',
    'IPB University',
  ];

  UTBK.TO_PLATFORMS = [
    'Pahamify',
    'Ruangguru',
    'Cerebrum',
    'Alternatifa',
    'Edulab',
    'Zenius',
    'BTA / Bimbel',
    'Tryout Mandiri',
  ];
})(window.UTBK);
