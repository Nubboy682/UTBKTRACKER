// Parametric & Authentic Pattern-Based UTBK Question Engine
// Built directly from 4 Official Reference PDFs:
//  1) TO-4 Prosus INTEN T.A. 2026/2027 (Saintek)
//  2) Mega Kompilasi PM SNBT 2026 — 149 Soal Asli FR (Justin Leonardo, S.T., M.Si.)
//  3) Try Out 3 PK Pahamify 2026 — 20 Soal CBT (Justin Leonardo, S.T., M.Si.)
//  4) TO-5 Prosus INTEN T.A. 2026/2027 (Pola UTBK)
// LIP (Literasi Ilmu Pengetahuan) is split 50/50 into: LIP Saintek & LIP Soshum.
(function (UTBK) {
  UTBK.PDF_SOURCES = [
    { id: 'ALL', label: 'Semua 4 PDF Referensi', short: '4 PDF Asli' },
    { id: 'TO4_INTEN', label: 'TO-4 Prosus INTEN (Saintek)', short: 'TO-4 INTEN' },
    { id: 'FR_PM_149', label: 'Mega Kompilasi 149 FR PM', short: '149 FR PM' },
    { id: 'TO3_PAHAMIFY', label: 'TO-3 PK Pahamify 2026', short: 'TO-3 PK Pahamify' },
    { id: 'TO5_INTEN', label: 'TO-5 Prosus INTEN (Pola UTBK)', short: 'TO-5 INTEN' },
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    return b === 0 ? a : gcd(b, a % b);
  }

  function fracStr(num, den) {
    var g = gcd(num, den);
    var n = Math.round(num / g);
    var d = Math.round(den / g);
    return d === 1 ? String(n) : n + '/' + d;
  }

  function formatRp(num) {
    return 'Rp' + Math.round(num).toLocaleString('id-ID') + ',00';
  }

  function shuffleOptions(correctText, distractors) {
    var unique = [];
    var seen = {};
    seen[String(correctText)] = true;
    unique.push({ text: String(correctText), isCorrect: true });
    for (var i = 0; i < distractors.length; i++) {
      var d = String(distractors[i]);
      if (!seen[d]) {
        seen[d] = true;
        unique.push({ text: d, isCorrect: false });
      }
      if (unique.length === 5) break;
    }
    for (var j = unique.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = unique[j];
      unique[j] = unique[k];
      unique[k] = tmp;
    }
    return {
      options: unique.map(function (x) { return x.text; }),
      correctIndex: unique.findIndex(function (x) { return x.isCorrect; }),
    };
  }

  // =========================================================================
  // GENERATORS — MIRRORING EXACT PATTERNS OF ALL 4 PDFs
  // =========================================================================
  var GENERATORS = [

    // ==================== 1. PENALARAN UMUM (PU) ====================
    function genPU_KualitasSimpulan() {
      // Pola TO-4 INTEN PU #4: Evaluasi Kualitas Simpulan (Pasti Benar / Mungkin Benar / Pasti Salah / Mungkin Salah / Tidak Relevan)
      var cases = [
        {
          passage: 'Setiap gunung berapi berstatus Awas selalu memicu radius evakuasi minimal 7 km di lereng sekitarnya. Badan Geologi menetapkan aturan bahwa gunung mana pun yang memicu radius evakuasi minimal 7 km di zona permukiman wajib diaktifkan sistem peringatan dini tingkat satu. Diketahui Gunung Meranti memicu radius evakuasi 7 km di zona permukiman minggu ini. Sementara itu, Gunung Loka tidak pernah memicu peringatan dini tingkat satu.\n\nSimpulan yang diajukan: "Gunung Meranti tidak diaktifkan sistem peringatan dini tingkat satu dan berstatus Awas."',
          correctIdx: 2, // Pasti salah!
          steps: [
            'Aturan 1: Status Awas → Evakuasi ≥ 7 km.',
            'Aturan 2: Evakuasi ≥ 7 km di permukiman → WAJIB peringatan dini tingkat satu.',
            'Fakta: Gunung Meranti memicu evakuasi 7 km di zona permukiman → maka PASTI wajib diaktifkan peringatan dini tingkat satu.',
            'Simpulan menyatakan Gunung Meranti "tidak diaktifkan" (salah) DAN "berstatus Awas" (belum tentu). Pada konjungsi (p ∧ q), jika salah satu komponen pasti salah, maka keseluruhan simpulan PASTI SALAH.',
          ],
          trapNote: 'Pola khas TO-4 INTEN PU #4: hati-hati pada kata hubung "dan" dalam simpulan. Cukup satu bagian bertentangan langsung dengan premis, seluruh simpulan bernilai PASTI SALAH!',
        },
        {
          passage: 'Semua proyek infrastruktur berskala nasional wajib melalui audit lingkungan berlapis sebelum pencairan dana tahap pertama. Kementerian menetapkan bahwa setiap proyek yang telah mencairkan dana tahap pertama pasti telah mengantongi izin analisis dampak lingkungan. Proyek Tol Samudra diketahui telah mencairkan dana tahap pertama bulan ini.\n\nSimpulan yang diajukan: "Proyek Tol Samudra pasti merupakan proyek infrastruktur berskala nasional."',
          correctIdx: 1, // Mungkin benar!
          steps: [
            'Premis 1: Skala Nasional → Audit berlapis sebelum cair tahap 1.',
            'Premis 2: Cair tahap 1 → Mengantongi izin amdal.',
            'Fakta: Tol Samudra cair tahap 1 → pasti mengantongi izin amdal, tetapi tidak ada premis yang menyatakan HANYA proyek nasional yang bisa cair tahap 1.',
            'Karena tidak bertentangan namun juga tidak dijamin pasti, kualitas simpulannya adalah MUNGKIN BENAR.',
          ],
          trapNote: 'Jangan terjebak konvers (p → q tidak berarti q → p). Jika tidak bertentangan tetapi tidak cukup bukti untuk pasti benar, pilih "Simpulan tersebut mungkin benar".',
        },
      ];
      var c = pick(cases);
      var opts = [
        'Simpulan tersebut pasti benar.',
        'Simpulan tersebut mungkin benar.',
        'Simpulan tersebut pasti salah.',
        'Simpulan tersebut mungkin salah.',
        'Simpulan tidak relevan dengan informasi yang diberikan.',
      ];
      return {
        subtest: 'PU',
        sourceId: 'TO4_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-4 Prosus INTEN PU #4 • Kualitas Simpulan Logika',
        passage: c.passage,
        question: 'Manakah pernyataan yang PALING TEPAT mengenai kualitas simpulan tersebut?',
        options: opts,
        correctIndex: c.correctIdx,
        steps: c.steps,
        trapNote: c.trapNote,
      };
    },

    function genPU_KuantorNegatif() {
      // Pola TO-4 INTEN PU #2: Tidak ada A yang B; Sebagian A adalah C -> Sebagian C bukan B
      var sets = [
        {
          A: 'kapal kargo yang berlayar di selat dangkal',
          B: 'armada berbobot lebih dari 50.000 ton',
          C: 'kapal logistik berbahan bakar LNG',
        },
        {
          A: 'tanaman gurun berdaun jarum',
          B: 'tumbuhan yang membutuhkan kelembapan udara di atas 80%',
          C: 'spesies flora yang menyimpan cadangan air di batang',
        },
      ];
      var s = pick(sets);
      var correct = 'Sebagian ' + s.C + ' bukan ' + s.B + '.';
      var res = shuffleOptions(correct, [
        'Semua ' + s.C + ' adalah ' + s.A + '.',
        'Tidak ada ' + s.B + ' yang merupakan ' + s.C + '.',
        'Sebagian ' + s.B + ' adalah ' + s.C + '.',
        'Sebagian ' + s.B + ' bukan ' + s.C + '.',
      ]);
      return {
        subtest: 'PU',
        sourceId: 'TO4_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-4 Prosus INTEN PU #2 • Silogisme Kuantor Negatif',
        passage: 'Premis 1: Tidak ada ' + s.A + ' merupakan ' + s.B + '.\nPremis 2: Sebagian ' + s.A + ' ternyata adalah ' + s.C + '.',
        question: 'Manakah simpulan yang PASTI BENAR?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Premis 1: Himpunan A dan himpunan B saling lepas (A ∩ B = ∅).',
          'Premis 2: Ada irisan antara A dan C (sebagian A adalah C → sebagian C adalah A).',
          'Irisan A ∩ C tersebut pasti berada di dalam A, sehingga mustahil masuk ke B.',
          'Maka kesimpulan sah: "' + correct + '".',
        ],
        trapNote: 'Pola TO-4 INTEN PU #2: "Sebagian C bukan B" TIDAK sama dengan "Sebagian B bukan C"! Gambar diagram Venn cepat agar posisi himpunan tidak terbalik.',
      };
    },

    function genPU_ModusTollensDeMorgan() {
      // Pola TO-5 INTEN PU #7 & #16: (p ∧ q) → r, ~r ∧ q ⊢ ~p
      var cases = [
        {
          passage: 'Jika seorang pelamar memiliki skor TOEFL minimal 550 dan menguasai analisis data SQL, maka ia lolos seleksi tahap akhir beasiswa riset. Dimas tidak lolos seleksi tahap akhir beasiswa riset, padahal ia terbukti menguasai analisis data SQL.',
          correct: 'Skor TOEFL Dimas di bawah 550.',
          distractors: [
            'Skor TOEFL Dimas minimal 550 tetapi ia tidak menguasai SQL.',
            'Dimas tidak memiliki skor TOEFL minimal 550 dan tidak menguasai SQL.',
            'Dimas menguasai SQL namun terlambat mendaftar beasiswa.',
            'Tidak dapat ditarik kesimpulan yang sah.',
          ],
          steps: [
            'Model logika: (p ∧ q) → r, dengan p = TOEFL ≥ 550, q = kuasai SQL, r = lolos tahap akhir.',
            'Diketahui ~r (tidak lolos). Dengan Modus Tollens diperoleh ~(p ∧ q) ≡ (~p ∨ ~q).',
            'Karena diketahui q benar (menguasai SQL), maka ~q salah sehingga wajib ~p benar!',
            'Kesimpulan sah: Skor TOEFL Dimas di bawah 550.',
          ],
          trapNote: 'Pola TO-5 INTEN PU #7: Gunakan Hukum De Morgan ~(p ∧ q) ≡ ~p ∨ ~q, lalu eliminasi cabang yang salah menggunakan fakta kedua.',
        },
        {
          passage: 'Jika divisi desain tidak merilis purwarupa baru, maka tim produk akan mengadakan uji pasar tertutup sehingga peluncuran resmi ditunda. Di sisi lain, jika tim pemasaran mengubah target pasar, maka kampanye digital direvisi sehingga jadwal tayang bergeser. Diketahui bahwa jika peluncuran resmi ditunda atau jadwal tayang bergeser, maka konferensi pers tahunan dibatalkan. Ternyata konferensi pers tahunan TIDAK dibatalkan.',
          correct: 'Divisi desain merilis purwarupa baru dan tim pemasaran tidak mengubah target pasar.',
          distractors: [
            'Divisi desain tidak merilis purwarupa baru dan tim pemasaran mengubah target pasar.',
            'Divisi desain merilis purwarupa baru, tetapi tim pemasaran mengubah target pasar.',
            'Divisi desain tidak merilis purwarupa baru, sedangkan kampanye digital tidak direvisi.',
            'Tim produk mengadakan uji pasar tertutup meskipun konferensi pers tetap berjalan.',
          ],
          steps: [
            'Rantai 1: ~A → B (tidak rilis purwarupa → peluncuran ditunda). Rantai 2: C → D (ubah target → jadwal bergeser).',
            'Premis gabungan: (B ∨ D) → E (konferensi dibatalkan).',
            'Fakta: ~E (konferensi TIDAK dibatalkan). Dengan Modus Tollens: ~(B ∨ D) ≡ (~B ∧ ~D).',
            'Dari ~B diperoleh ~(~A) = A (merilis purwarupa baru), dan dari ~D diperoleh ~C (tidak mengubah target pasar).',
          ],
          trapNote: 'Pola HOTS TO-5 INTEN PU #16: Negasi dari disjungsi (B ∨ D) menjadi KONJUNGSI (~B ∧ ~D) — artinya KEDUA cabang harus dinegasikan!',
        },
      ];
      var c = pick(cases);
      var res = shuffleOptions(c.correct, c.distractors);
      return {
        subtest: 'PU',
        sourceId: 'TO5_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-5 Prosus INTEN PU #7 & #16 • Modus Tollens & De Morgan',
        passage: c.passage,
        question: 'Kesimpulan yang PASTI BENAR berdasarkan informasi di atas adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: c.steps,
        trapNote: c.trapNote,
      };
    },

    function genPU_EvaluasiArgumen() {
      // Pola TO-5 INTEN PU #2, #4, #5: Memperlemah / Asumsi / Tidak Relevan
      var cases = [
        {
          diff: 'Standar UTBK',
          passage: 'Sebuah toko buku mencatat penjualan buku sains populer melonjak 45% setelah seluruh raknya dipindahkan tepat ke dekat meja kasir. Manajer toko menyimpulkan bahwa posisi rak yang dekat kasir merupakan faktor utama pemicu kenaikan penjualan tersebut.',
          question: 'Manakah yang merupakan ASUMSI yang mendasari kesimpulan manajer toko tersebut?',
          correct: 'Tidak ada potongan harga besar-besaran atau kampanye viral media sosial untuk buku sains populer yang berlangsung bersamaan dengan pemindahan rak.',
          distractors: [
            'Pembeli yang datang ke toko buku tersebut mayoritas adalah mahasiswa sains.',
            'Rak bagian belakang kini diisi oleh koleksi kamus dan ensiklopedia.',
            'Toko buku pesaing di kota yang sama tidak menjual buku sains populer.',
            'Pelanggan awalnya tidak pernah berniat membeli buku apa pun saat masuk toko.',
          ],
          steps: [
            'Manajer mengklaim: pemindahan rak ke dekat kasir → penjualan naik 45%.',
            'Asumsi wajib agar klaim sebab-akibat sah adalah menyingkirkan faktor penyebab lain yang terjadi di waktu bersamaan (confounding factor).',
            'Jika saat itu ada diskon besar/promo viral, maka posisi rak belum tentu faktor utamanya.',
          ],
          trapNote: 'Pola TO-5 INTEN PU #4: Untuk soal ASUMSI kausalitas, cari opsi yang menyatakan "tidak ada faktor pengganggu lain pada periode yang sama".',
        },
        {
          diff: 'Standar UTBK',
          passage: 'Survei terhadap 1.200 siswa SMA menunjukkan bahwa siswa yang rutin tidur 7–8 jam per malam memiliki skor tes fokus 22% lebih tinggi dibandingkan siswa yang tidur di bawah 5 jam. Peneliti menyimpulkan bahwa durasi tidur cukup secara langsung meningkatkan daya konsentrasi belajar.',
          question: 'Pernyataan manakah yang PALING MEMPERLEMAH kesimpulan peneliti tersebut?',
          correct: 'Siswa yang tidur 7–8 jam per malam umumnya telah memiliki jadwal belajar terstruktur dan pendampingan tutor sejak awal semester.',
          distractors: [
            'Sebagian siswa yang tidur kurang dari 5 jam tetap berprestasi di bidang olahraga.',
            'Biaya pemeriksaan kualitas tidur di klinik spesialis relatif mahal.',
            'Survei dilakukan pada siswa kelas 12 dari sepuluh sekolah negeri.',
            'Banyak guru kini menggunakan papan tulis interaktif di dalam kelas.',
          ],
          steps: [
            'Klaim peneliti: tidur 7–8 jam (sebab) → skor fokus naik 22% (akibat).',
            'Faktor pembanding alternatif yang paling memperlemah adalah perbedaan sistematis lain pada kelompok tidur cukup, yaitu jadwal belajar terstruktur & pendampingan tutor.',
          ],
          trapNote: 'Pola TO-5 INTEN PU #2: Cari variabel perancu (confounding variable) yang hanya dimiliki salah satu kelompok sehingga menggugurkan klaim sebab-akibat tunggal.',
        },
      ];
      var c = pick(cases);
      var res = shuffleOptions(c.correct, c.distractors);
      return {
        subtest: 'PU',
        sourceId: 'TO5_INTEN',
        difficulty: c.diff,
        referenceTag: 'Ref: TO-5 Prosus INTEN PU #2 & #4 • Asumsi & Memperlemah Argumen',
        passage: c.passage,
        question: c.question,
        options: res.options,
        correctIndex: res.correctIndex,
        steps: c.steps,
        trapNote: c.trapNote,
      };
    },

    function genPU_PemurnianPersen() {
      // Pola TO-4 INTEN PU #9: Pengolahan bijih -> buang x% pengotor, lalu y% sisa jadi produk akhir
      var impurityPct = pick([2, 4, 5]); // % dibuang
      var yieldPct = pick([25, 30, 40]); // % dari sisa yang dipakai
      var targetKg = pick([6, 9, 12]);
      // targetKg = awal * (1 - impurityPct/100) * (yieldPct/100)
      var factor = (1 - impurityPct / 100) * (yieldPct / 100);
      var rawAns = targetKg / factor;
      var ansStr = rawAns.toFixed(2).replace('.', ',') + ' kg';
      var trapNoImpurity = (targetKg / (yieldPct / 100)).toFixed(2).replace('.', ',') + ' kg';
      var trapAddPct = (targetKg / ((yieldPct - impurityPct) / 100)).toFixed(2).replace('.', ',') + ' kg';
      var trapSub = (rawAns * 0.85).toFixed(2).replace('.', ',') + ' kg';
      var trapOver = (rawAns * 1.15).toFixed(2).replace('.', ',') + ' kg';
      var res = shuffleOptions(ansStr, [trapNoImpurity, trapAddPct, trapSub, trapOver]);
      return {
        subtest: 'PU',
        sourceId: 'TO4_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-4 Prosus INTEN PU #9 • Penalaran Kuantitatif Persentase Bertingkat',
        passage: 'Pada proses pemurnian bijih nikel menjadi logam baterai, tahap awal membuang ' + impurityPct + '% massa zat pengotor dari bijih mentah. Selanjutnya, hanya ' + yieldPct + '% dari logam tersisa yang layak diolah menjadi katoda murni.',
        question: 'Jika pabrik menargetkan produksi ' + targetKg + ' kg katoda murni, berapa massa bijih mentah awal yang dibutuhkan?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Misalkan massa bijih awal = M kg.',
          'Setelah membuang ' + impurityPct + '% pengotor, sisa massa = ' + (100 - impurityPct) + '% × M = ' + (1 - impurityPct / 100) + 'M.',
          'Dari sisa tersebut, ' + yieldPct + '% menjadi katoda murni: ' + (yieldPct / 100) + ' × ' + (1 - impurityPct / 100) + 'M = ' + targetKg + '.',
          'M = ' + targetKg + ' / ' + factor.toFixed(4) + ' ≈ ' + ansStr + '.',
        ],
        trapNote: 'Pola TO-4 INTEN PU #9: Persentase tahap kedua dihitung dari SISA tahap pertama (perkalian berantai), bukan dikurangkan langsung (' + yieldPct + '% - ' + impurityPct + '%)!',
      };
    },

    function genPU_PersentaseKomposit() {
      // Pola TO-5 INTEN PU #23: 60% perempuan, a% perempuan berkacamata, b% laki-laki berkacamata -> % tidak berkacamata
      var pctF = pick([40, 50, 60]);
      var pctM = 100 - pctF;
      var glassF = pick([20, 25, 30]);
      var glassM = pick([40, 50, 60]);
      var noGlassF = (pctF * (100 - glassF)) / 100;
      var noGlassM = (pctM * (100 - glassM)) / 100;
      var totalNoGlass = noGlassF + noGlassM;
      var totalGlass = 100 - totalNoGlass;
      var res = shuffleOptions(totalNoGlass + '%', [
        totalGlass + '%',
        Math.round((100 - glassF + 100 - glassM) / 2) + '%',
        (totalNoGlass - 10) + '%',
        (totalNoGlass + 10) + '%',
      ]);
      return {
        subtest: 'PU',
        sourceId: 'TO5_INTEN',
        difficulty: 'Dasar',
        referenceTag: 'Ref: TO-5 Prosus INTEN PU #23 • Persentase Gabungan Subpopulasi',
        passage: null,
        question: 'Di sebuah sekolah, ' + pctF + '% dari seluruh siswa adalah perempuan. Jika ' + glassF + '% siswa perempuan dan ' + glassM + '% siswa laki-laki mengikuti klub sains, berapakah persentase total seluruh siswa yang TIDAK mengikuti klub sains?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Asumsikan total siswa = 100 orang agar cepat → Perempuan = ' + pctF + ' orang, Laki-laki = ' + pctM + ' orang.',
          'Perempuan tidak ikut klub sains = ' + (100 - glassF) + '% × ' + pctF + ' = ' + noGlassF + ' orang.',
          'Laki-laki tidak ikut klub sains = ' + (100 - glassM) + '% × ' + pctM + ' = ' + noGlassM + ' orang.',
          'Total tidak ikut = ' + noGlassF + ' + ' + noGlassM + ' = ' + totalNoGlass + ' orang → ' + totalNoGlass + '%.',
        ],
        trapNote: 'Pola TO-5 INTEN PU #23: Jangan langsung merata-rata persentase tanpa bobot populasi, dan perhatikan kata "TIDAK" pada pertanyaan!',
      };
    },

    function genPU_DeretPolaBerganti() {
      // Pola TO-5 INTEN PU #27: 64, 32, 48, 24, 36, 18, ... (÷2 lalu ×1,5)
      var start = pick([64, 96, 128]);
      var s1 = start;
      var s2 = s1 / 2;
      var s3 = (s2 * 3) / 2;
      var s4 = s3 / 2;
      var s5 = (s4 * 3) / 2;
      var s6 = s5 / 2;
      var ans = (s6 * 3) / 2;
      var res = shuffleOptions(String(ans), [
        String(s6 / 2),
        String(ans + 3),
        String(ans - 6),
        String(s6 + 6),
      ]);
      return {
        subtest: 'PU',
        sourceId: 'TO5_INTEN',
        difficulty: 'Dasar',
        referenceTag: 'Ref: TO-5 Prosus INTEN PU #27 • Pola Barisan Operasi Berganti',
        passage: 'Untuk menghemat energi saat puncak beban listrik, pengelola gedung mengatur batas daya harian (kWh) mengikuti pola berikut: ' + [s1, s2, s3, s4, s5, s6].join(', ') + ', ...',
        question: 'Berapakah batas daya yang ditetapkan pada hari berikutnya?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Amati pola rasio antar suku berurutan:',
          s1 + ' → ' + s2 + ' (dibagi 2), lalu ' + s2 + ' → ' + s3 + ' (dikali 1,5 atau ditambah setengahnya).',
          s3 + ' → ' + s4 + ' (dibagi 2), ' + s4 + ' → ' + s5 + ' (dikali 1,5), ' + s5 + ' → ' + s6 + ' (dibagi 2).',
          'Maka suku ke-7 = ' + s6 + ' × 1,5 = ' + ans + '.',
        ],
        trapNote: 'Pola TO-5 INTEN PU #27: Saat angka turun-naik membentuk rasio konstan (÷2, ×3/2), cek juga sub-barisan lompat 1 suku (masing-masing dikali 3/4).',
      };
    },

    // ==================== 2. PENGETAHUAN & PEMAHAMAN UMUM (PPU) ====================
    function genPPU_BahasaPanda() {
      // Pola TO-5 INTEN PPU #20: Bahasa Buatan (Aktif -> Pasif dengan pertukaran posisi & sufiks)
      var themes = [
        {
          subj1: 'Arsitek', verb1Act: 'merancang', obj1: 'jembatan',
          subj2: 'Insinyur', verb2Act: 'menguji', obj2: 'turbin',
          s1: 'Mora', p1: 'ti', v1: 'kela', o1: 'darun',
          s2: 'Veno', p2: 'ra', v2: 'sopi', o2: 'luma',
          askObj: 'turbin', askVerbPas: 'diuji', askSubj: 'arsitek',
          // Rule: Aktif = [S] [partikel] [V] [O]; Pasif = [S_asal] [O_mod] [V+partikel]
          // Pattern mirroring TO-5 PPU #20:
          // "Teknisi menginstal aplikasi" = "Setsebi se kenya ts'ebeliso"
          // "Paman memperbaiki laptop"   = "Malome o lokisa so'lamoea"
          // "Aplikasi diinstal Paman"    = "Setsebi se'lamoea kenyase" -> [Pelaku baru? Wait: Look closely at TO-5 #20!]
          // In TO-5 #20:
          // S1=Teknisi(Setsebi), marker=se, V1=kenya, O1=ts'ebeliso
          // S2=Paman(Malome), marker=o, V2=lokisa, O2=so'lamoea
          // "Aplikasi diinstal Paman" -> "Setsebi se'lamoea kenyase" (pattern: [O_prefix/root] [S_marker] [V+marker])
        },
      ];
      // Clean, unambiguous deterministic rule mirroring TO-5 INTEN PPU #20:
      // Active:  Subjek(S) + partikel(p) + KataKerja(V) + Objek(O)
      // Passive: Objek(O) + KataKerja(V)+"-na" + Subjek(S)
      var sets = [
        {
          ex1ID: 'Koki memanggang roti', ex1Lang: 'Bora ke nali tuma',
          ex2ID: 'Petani memanen jagung', ex2Lang: 'Dero mi voka seli',
          ex3ID: 'Roti dipanggang petani', ex3Lang: 'Tuma nalike dero',
          askID: 'Jagung dipanen koki',
          ans: 'Seli vokami bora',
          distractors: [
            'Seli vokake bora',
            'Bora mi voka seli',
            'Seli nalimi bora',
            'Tuma vokami dero',
          ],
          steps: [
            'Bandingkan kalimat 1 (aktif) dan kalimat 3 (pasif):',
            '• "Koki" = Bora, "memanggang" = ke nali (partikel aktif "ke" + akar "nali"), "roti" = tuma.',
            '• "Petani" = Dero, "memanen" = mi voka (partikel aktif "mi" + akar "voka"), "jagung" = seli.',
            'Perhatikan transformasi kalimat 3 ("Roti dipanggang petani" = "Tuma nalike dero"): pola pasif = [Objek] + [akar kata kerja + partikelnya] + [Pelaku].',
            'Maka "Jagung dipanen koki" = Seli + voka + mi + bora = "Seli vokami bora".',
          ],
        },
        {
          ex1ID: 'Teknisi menginstal aplikasi', ex1Lang: 'Karo se rina pelu',
          ex2ID: 'Dokter memeriksa pasien', ex2Lang: 'Mila to guna sora',
          ex3ID: 'Aplikasi diinstal dokter', ex3Lang: 'Pelu rinase mila',
          askID: 'Pasien diperiksa teknisi',
          ans: 'Sora gunato karo',
          distractors: [
            'Sora gunase karo',
            'Karo to guna sora',
            'Sora rinato karo',
            'Pelu gunato mila',
          ],
          steps: [
            'Urai kosakata dari kalimat 1 & 2: Teknisi = Karo, menginstal = se rina, aplikasi = pelu; Dokter = Mila, memeriksa = to guna, pasien = sora.',
            'Amati pola pasif pada kalimat 3 ("Aplikasi diinstal dokter" = "Pelu rinase mila"): urutan berubah menjadi [Objek] + [akar verba + partikel asalnya] + [Pelaku].',
            'Terapkan pada "Pasien diperiksa teknisi": Objek = Sora, diperiksa = guna + to (gunato), Pelaku = karo → "Sora gunato karo".',
          ],
        },
      ];
      var s = pick(sets);
      var res = shuffleOptions(s.ans, s.distractors);
      return {
        subtest: 'PPU',
        sourceId: 'TO5_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-5 Prosus INTEN PPU #20 • Bahasa Buatan (Bahasa Panda)',
        passage: 'Perhatikan terjemahan kalimat dalam bahasa buatan berikut:\n• ' + s.ex1ID + ' = "' + s.ex1Lang + '"\n• ' + s.ex2ID + ' = "' + s.ex2Lang + '"\n• ' + s.ex3ID + ' = "' + s.ex3Lang + '"',
        question: 'Bagaimanakah cara mengatakan "' + s.askID + '" dalam bahasa buatan tersebut?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: s.steps,
        trapNote: 'Pola favorit SNBT & TO-5 INTEN PPU #20: selalu identifikasi posisi Subjek, Objek, dan pergeseran imbuhan/partikel kata kerja saat kalimat diubah dari aktif menjadi pasif!',
      };
    },

    function genPPU_Keparalelan() {
      // Pola TO-5 INTEN PPU #9: Perbaikan keparalelan rincian verba aktif/pasif
      var res = shuffleOptions(
        'mengurangi plastik sekali pakai, memilah sampah rumah tangga, dan memanfaatkan kembali wadah kaca.',
        [
          'kurangi plastik sekali pakai, memilah sampah rumah tangga, dan dimanfaatkan kembali wadah kaca.',
          'dikurangi plastik sekali pakai, memilah sampah rumah tangga, dan memanfaatkan kembali wadah kaca.',
          'mengurangi plastik sekali pakai, dipilah sampah rumah tangga, dan memanfaatkan kembali wadah kaca.',
          'mengurangi plastik sekali pakai, pilah sampah rumah tangga, dan dimanfaatkan kembali wadah kaca.',
        ]
      );
      return {
        subtest: 'PPU',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN PPU #9 • Keparalelan Bentuk Kata (PPU)',
        passage: 'Setiap warga kota memiliki peran strategis dalam menekan krisis sampah dengan mengurangi plastik sekali pakai, memilah sampah rumah tangga, dan dimanfaatkan kembali wadah kaca.',
        question: 'Ungkapan "mengurangi plastik sekali pakai, memilah sampah rumah tangga, dan dimanfaatkan kembali wadah kaca" dapat disempurnakan menjadi ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Cek kesejajaran (keparalelan) imbuhan dalam rincian berderet setelah kata "dengan":',
          'Unsur 1 memakai verba aktif me- ("mengurangi"), unsur 2 memakai verba aktif me- ("memilah"), sedangkan unsur 3 tiba-tiba pasif di- ("dimanfaatkan").',
          'Agar sejajar/paralel, ubah unsur 3 menjadi bentuk aktif me- ("memanfaatkan").',
        ],
        trapNote: 'Pola TO-5 INTEN PPU #9: Dalam perincian berurutan (A, B, dan C), pastikan jenis kata & imbuhannya seragam (semua me- atau semua di- atau semua pe-an).',
      };
    },

    function genPPU_ImbuhanPeAn() {
      // Pola TO-5 INTEN PPU #7: Makna imbuhan pe-an yang TIDAK sama
      var res = shuffleOptions(
        'permukiman (tempat bermukim)',
        [
          'pemantauan (proses memantau)',
          'penutupan (proses menutup)',
          'pemutakhiran (proses memutakhirkan)',
          'pengamatan (proses mengamati)',
        ]
      );
      return {
        subtest: 'PPU',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN PPU #7 • Makna Imbuhan pe-an',
        passage: 'Kalimat acuan: "Sekarang, PENUNJUKAN ketua panitia dapat dilakukan secara daring."',
        question: 'Bentuk imbuhan pe-an pada kata "penunjukan" dalam kalimat acuan mempunyai makna yang TIDAK SAMA dengan kata ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Identifikasi makna "penunjukan": berasal dari verba "menunjuk" → menyatakan PROSES / PERBUATAN menunjuk.',
          'Uji opsi lain: pemantauan (proses memantau), penutupan (proses menutup), pemutakhiran (proses memutakhirkan), pengamatan (proses mengamati) — semuanya menyatakan PROSES.',
          'Sementara "permukiman" menyatakan TEMPAT bermukim (bukan proses/cara memukimkan; prosesnya adalah "pemukiman").',
        ],
        trapNote: 'Pola TO-5 INTEN PPU #7 & PBM #10: Bedakan "pemukiman" (proses memukimkan) vs "permukiman" (tempat tinggal/kawasan mukim)!',
      };
    },

    function genPPU_AnalogiHipernim() {
      // Pola TO-5 INTEN PPU #10 & #13: Analogi budaya & Hipernim (makna lebih luas)
      var bank = [
        {
          passage: 'Hari raya Nyepi umat Hindu identik dengan pawai ogoh-ogoh yang melambangkan pembersihan unsur negatif sebelum tahun baru Saka.',
          question: 'Hubungan kata "Nyepi" dengan "ogoh-ogoh" dalam teks di atas paling sejajar dengan hubungan kata "Imlek" dengan ...',
          correct: 'barongsai',
          distractors: ['warna merah', 'lampion', 'angpau', 'kue bulan'],
          steps: [
            'Analisis relasi acuan: Nyepi (hari raya) — ogoh-ogoh (atraksi seni patung/pertunjukan arak-arakan khas hari raya tersebut).',
            'Padanan paling spesifik untuk Imlek yang juga berupa atraksi seni pertunjukan arak-arakan tradisional adalah "barongsai".',
          ],
          trapNote: 'Pola TO-5 INTEN PPU #13: Angpau dan kue bulan memang terkait Imlek, tetapi bukan seni pertunjukan arak-arakan seperti ogoh-ogoh!',
        },
        {
          passage: 'Melalui kampanye visual di stasiun, komunitas literasi mengajak penumpang untuk menyisihkan lima belas menit membaca buku.',
          question: 'Kata yang memiliki makna LEBIH LUAS (hipernim) dari kata "mengajak" pada kalimat di atas adalah ...',
          correct: 'memengaruhi',
          distractors: ['membujuk', 'menghasut', 'mengundang', 'menyuruh'],
          steps: [
            'Hipernim adalah kata bermakna umum yang memayungi berbagai kata bermakna khusus (hiponim).',
            '"Mengajak", "membujuk", "menghasut", dan "menyuruh" semuanya merupakan cara spesifik untuk "memengaruhi" sikap/tindakan orang lain.',
            'Jadi hipernim yang paling tepat adalah "memengaruhi".',
          ],
          trapNote: 'Pola TO-5 INTEN PPU #10: Hati-hati tertukar antara sinonim ("membujuk/mengundang") dengan hipernim ("memengaruhi" yang cakupan maknanya paling luas).',
        },
      ];
      var b = pick(bank);
      var res = shuffleOptions(b.correct, b.distractors);
      return {
        subtest: 'PPU',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN PPU #10 & #13 • Analogi & Hipernim',
        passage: b.passage,
        question: b.question,
        options: res.options,
        correctIndex: res.correctIndex,
        steps: b.steps,
        trapNote: b.trapNote,
      };
    },

    function genPPU_PemisahanParagraf() {
      // Pola TO-5 INTEN PPU #6: Memisahkan 1 teks menjadi 2 paragraf yang padu
      var res = shuffleOptions('(1-2-3) dan (4-5-6-7)', [
        '(1-2) dan (3-4-5-6-7)',
        '(1-2-3-4) dan (5-6-7)',
        '(1-2-3-4-5) dan (6-7)',
        '(1-2-3-4-5-6) dan (7)',
      ]);
      return {
        subtest: 'PPU',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN PPU #6 • Pemisahan Dua Paragraf Padu',
        passage: '(1) Aktivitas erupsi Gunung Lokon di Sulawesi Utara masih terpantau meningkat sejak dini hari. (2) Pengamatan seismik menunjukkan adanya embusan abu vulkanik setinggi 1.500 meter disertai suara gemuruh. (3) Sebaran abu tersebut mulai mengganggu jarak pandang serta keselamatan jalur penerbangan domestik. (4) Berdasarkan pembaruan otoritas bandara pukul 08.00 WITA, tiga bandara regional ditutup sementara demi keselamatan penumpang. (5) Bandara Sam Ratulangi ditutup mulai pukul 08.30 hingga 14.00 WITA. (6) Sementara itu, dua bandara perintis di sekitarnya menunda seluruh jadwal keberangkatan hingga visibilitas membaik. (7) Penumpang diimbau terus memantau pengumuman resmi maskapai sebelum menuju terminal.',
        question: 'Apabila gagasan pada bacaan tersebut dipisahkan menjadi DUA paragraf yang padu dan utuh, pengelompokan kalimat yang paling tepat adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Identifikasi topik kalimat (1)–(3): kondisi aktivitas erupsi gunung dan dampak umumnya terhadap ruang udara.',
          'Identifikasi perpindahan fokus di kalimat (4)–(7): rincian kebijakan penutupan operasional bandara, jadwal penutupan, dan imbauan bagi penumpang.',
          'Maka batas pemisahan paragraf yang paling padu adalah (1-2-3) dan (4-5-6-7).',
        ],
        trapNote: 'Pola TO-5 INTEN PPU #6: Cari kalimat transisi yang membuka subtopik baru ("Berdasarkan pembaruan otoritas bandara...") sebagai awal paragraf ke-2!',
      };
    },

    // ==================== 3. PEMAHAMAN BACAAN & MENULIS (PBM) ====================
    function genPBM_PerbaikanKalimatEYD() {
      // Pola TO-4 INTEN IND #1: Hilangkan preposisi awal subjek + ejaan Kementerian + angka satu kata ("tiga") + konjungsi "dan" huruf kecil
      var res = shuffleOptions(
        'Data Kementerian Kesehatan dan Kesejahteraan Sosial menyebutkan bahwa kurang tidur merupakan salah satu dari tiga pemicu utama stres remaja.',
        [
          'Dari data Kementrian Kesehatan Dan Kesejahteraan Sosial menyebutkan bahwa kurang tidur merupakan salah satu dari 3 pemicu utama stres remaja.',
          'Dari data Kementerian Kesehatan dan Kesejahteraan Sosial menyebutkan bahwa kurang tidur merupakan salah satu dari tiga pemicu utama stres remaja.',
          'Data Kementrian Kesehatan Dan Kesejahteraan Sosial disebutkan bahwa kurang tidur merupakan salah satu dari tiga pemicu utama stres remaja.',
          'Data Kementerian Kesehatan Dan Kesejahteraan Sosial menyebutkan bahwa kurang tidur merupakan salah satu dari 3 pemicu utama stres remaja.',
        ]
      );
      return {
        subtest: 'PBM',
        sourceId: 'TO4_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-4 Prosus INTEN IND #1 • Perbaikan Kalimat Efektif & EYD V',
        passage: 'Kalimat (1): "Dari data Kementrian Kesehatan Dan Kesejahteraan Sosial menyebutkan bahwa kurang tidur merupakan salah satu dari 3 pemicu utama stres remaja."',
        question: 'Perbaikan yang PALING TEPAT untuk kalimat (1) tersebut adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Cek 4 kesalahan EYD V & keefektifan kalimat sekaligus:',
          '1) Hilangkan preposisi "Dari" di awal kalimat agar "Data Kementerian..." menjadi Subjek yang sah bagi predikat aktif "menyebutkan".',
          '2) Ejaan baku adalah "Kementerian" (bukan "Kementrian").',
          '3) Konjungsi "dan" pada nama lembaga ditulis huruf kecil ("dan", bukan "Dan").',
          '4) Bilangan yang dapat dinyatakan dengan satu kata ditulis dengan huruf ("tiga", bukan angka "3").',
        ],
        trapNote: 'Pola khas TO-4 INTEN IND #1: Soal perbaikan kalimat UTBK sering menggabungkan 3–4 jebakan EYD sekaligus (Subjek, ejaan baku, kapital konjungsi, dan penulisan angka)!',
      };
    },

    function genPBM_KonjungsiKorelatif() {
      // Pola TO-5 INTEN PBM #15: "tidak hanya ..., tetapi juga ..." vs "bukan ..., melainkan ..."
      var res = shuffleOptions(
        'Teknologi panel surya atap ini tidak hanya menurunkan tagihan listrik, tetapi juga menekan emisi karbon rumah tangga.',
        [
          'Teknologi panel surya atap ini tidak hanya menurunkan tagihan listrik, melainkan juga menekan emisi karbon rumah tangga.',
          'Teknologi panel surya atap ini bukan hanya menurunkan tagihan listrik, tetapi juga menekan emisi karbon rumah tangga.',
          'Teknologi panel surya atap ini tidak hanya menurunkan tagihan listrik, tapi menekan emisi karbon rumah tangga.',
          'Teknologi panel surya atap ini bukan sekadar menurunkan tagihan listrik, melainkan lebih ke menekan emisi karbon rumah tangga.',
        ]
      );
      return {
        subtest: 'PBM',
        sourceId: 'TO5_INTEN',
        difficulty: 'Dasar',
        referenceTag: 'Ref: TO-5 Prosus INTEN PBM #15 • Konjungsi Korelatif Baku',
        passage: 'Kalimat asli: "Teknologi panel surya atap ini tidak hanya menurunkan tagihan listrik, melainkan juga menekan emisi karbon rumah tangga."',
        question: 'Manakah perbaikan baku yang PALING TEPAT untuk kalimat di atas?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Hafalkan pasangan konjungsi korelatif baku dalam EYD V:',
          '• "tidak hanya ..., tetapi juga ..." (untuk menyangkal verba/adjektiva: "menurunkan").',
          '• "bukan ..., melainkan ..." (untuk menyangkal nomina/kata benda).',
          'Karena kata yang diikuti adalah verba ("menurunkan"), pasangan wajibnya adalah "tidak hanya ..., tetapi juga ...".',
        ],
        trapNote: 'Pola TO-5 INTEN PBM #15: Jangan mencampur pasangan ("tidak hanya ... melainkan") atau memakai bentuk tak baku ("tapi").',
      };
    },

    function genPBM_PleonasmeDanPenggabungan() {
      // Pola TO-5 INTEN PBM #17 & #18: Kalimat efektif bebas pleonasme ("berbagai transformasi-transformasi")
      var res = shuffleOptions(
        'Dalam perkembangannya, sistem pembayaran nasional mengalami berbagai inovasi.',
        [
          'Seiring perkembangan waktu, sistem pembayaran nasional mengalami inovasi-inovasi.',
          'Dalam perjalanannya, sistem pembayaran nasional mengalami berbagai bermacam-macam inovasi.',
          'Seiring berjalannya waktu, sistem pembayaran nasional yang mengalami berbagai inovasi.',
          'Perkembangan waktu yang berjalan, sistem pembayaran nasional mengalami beragam inovasi-inovasi.',
        ]
      );
      return {
        subtest: 'PBM',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN PBM #17 • Menghindari Pleonasme & Kalimat Rumpang Predikat',
        passage: 'Kalimat asli: "Seiring berjalannya waktu, sistem pembayaran nasional yang mengalami berbagai inovasi-inovasi."',
        question: 'Kalimat manakah yang merupakan bentuk PALING EFEKTIF dari kalimat di atas?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Temukan 2 cacat kalimat asli: (1) kata "yang" di depan predikat membuat kalimat tidak punya predikat utama; (2) "berbagai inovasi-inovasi" bersifat pleonasme (jamak ganda).',
          'Hilangkan "yang" dan cukup gunakan "berbagai inovasi" tanpa pengulangan kata.',
          'Opsi "Dalam perkembangannya, sistem pembayaran nasional mengalami berbagai inovasi." singkat, baku, ber-S-P-O lengkap, dan bebas pemborosan.',
        ],
        trapNote: 'Pola TO-5 INTEN PBM #17: Kata "berbagai", "beragam", "para", dan "banyak" TIDAK boleh diikuti kata ulang jamak!',
      };
    },

    function genPBM_UrutanParagraf() {
      // Pola TO-5 INTEN PBM #20: Mengurutkan 5 kalimat acak menjadi paragraf padu
      var res = shuffleOptions('2, 4, 1, 5, 3', [
        '2, 5, 3, 1, 4',
        '2, 3, 4, 5, 1',
        '2, 1, 3, 4, 5',
        '2, 4, 5, 1, 3',
      ]);
      return {
        subtest: 'PBM',
        sourceId: 'TO5_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-5 Prosus INTEN PBM #20 • Pengurutan 5 Kalimat Padu',
        passage: 'Perhatikan 5 kalimat acak berikut:\n1. Teknologi konstruksi cetak 3D dan modul beton pracetak kini mulai diuji coba di beberapa kota.\n2. Dari segi waktu pengerjaan, metode pembangunan hunian yang cepat akan menekan biaya konstruksi secara signifikan.\n3. Penerapan kedua inovasi tersebut diharapkan mampu mengatasi kekurangan hunian terjangkau.\n4. Menurut asosiasi insinyur sipil, pembangunan rumah sederhana kini dapat dirampungkan dalam waktu kurang dari dua pekan.\n5. Tidak tertutup kemungkinan, pengembangan kedua metode itu akan diadopsi secara massal oleh pengembang lokal.',
        question: 'Urutan kalimat yang PALING TEPAT agar membentuk paragraf yang padu adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Kalimat (2) adalah pernyataan umum (gagasan utama tentang kecepatan & efisiensi biaya konstruksi).',
          'Kalimat (4) memberi bukti konkret kecepatan waktu (< 2 pekan) → pas setelah (2).',
          'Kalimat (1) memperkenalkan DUA jenis teknologi ("cetak 3D" dan "modul beton pracetak").',
          'Kalimat (5) merujuk balik dengan frasa "kedua metode itu" → wajib muncul setelah (1)!',
          'Kalimat (3) menutup paragraf dengan dampak/harapan dari "kedua inovasi tersebut". Urutan sah: 2, 4, 1, 5, 3.',
        ],
        trapNote: 'Pola TO-5 INTEN PBM #20: Kunci tercepat soal urut kalimat adalah melacak kata rujukan ("kedua metode itu", "inovasi tersebut") lalu memastikan antesedennya muncul tepat sebelumnya!',
      };
    },

    function genPBM_KataBakuSurat() {
      // Pola TO-4 INTEN IND #6 & #10: pemrosesan (bukan pemprosesan), dilegalisasi (bukan dilegalisir), fotokopi (serangkai)
      var res = shuffleOptions(
        'Penulisan kata "dilegalisir" seharusnya diubah menjadi "dilegalisasi" dan kata "pemprosesan" menjadi "pemrosesan".',
        [
          'Penulisan kata "fotokopi" seharusnya ditulis terpisah menjadi "foto kopi".',
          'Kata "memosisikan" tidak baku karena seharusnya ditulis "memposisikan".',
          'Huruf kapital di awal setiap rincian setelah tanda titik koma (;) sudah tepat.',
          'Penulisan kata "ekstra" pada "informasi ekstra" harus diserangkaikan menjadi "ekstrainformasi".',
        ]
      );
      return {
        subtest: 'PBM',
        sourceId: 'TO4_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-4 Prosus INTEN IND #6 & #10 + TO-5 PBM #2 • Kata Baku & Peluluhan K-T-S-P',
        passage: 'Kutipan berkas administrasi:\n"Dalam pemprosesan dokumen lamaran, pelamar wajib melampirkan fotokopi ijazah yang telah dilegalisir. Panitia memosisikan kelengkapan berkas sebagai syarat utama."',
        question: 'Pernyataan kebahasaan yang PALING TEPAT sesuai kaidah KBBI & EYD V terkait kutipan di atas adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Cek peluluhan huruf p pada "proses": awalan pe-N + proses → "pemrosesan" (luluh! Bukan "pemprosesan").',
          'Cek serapan akhiran -isasi (bukan -isir): bentuk baku adalah "dilegalisasi" (bukan "dilegalisir").',
          'Cek "memosisikan" (me-N + posisi → p luluh menjadi memosisikan → SUDAH BAKU!) dan "fotokopi" (serangkai → SUDAH BAKU!).',
        ],
        trapNote: 'Pola TO-4 IND #6, #10 & TO-5 PBM #2: Konsonan P pada "posisi" luluh (memosisikan), dan akhiran serapan Belanda -isir (legalisir, koordinir) selalu salah — bentuk bakunya -isasi!',
      };
    },

    // ==================== 4. PENGETAHUAN KUANTITATIF (PK) ====================
    function genPK_FlowchartAlgoritma() {
      // Pola TO-3 PK Pahamify #8: Penelusuran Algoritma Diagram Alir (Flowchart Percabangan)
      // Flow: input x -> if x kelipatan 3: y = x/3 + 5 else y = 3x - 2
      //       -> if y genap: z = 3y + a else z = y^2 - b -> w = 2z
      // Pick clean Pythagorean (a, b) = (3, 4) or (6, 8) or (5, 12)
      var triple = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      var a = triple[0], b = triple[1], hyp = triple[2];
      // Input 1: x1 = -6 (multiple of 3) -> y1 = -6/3 + 5 = 3 (odd!) -> z1 = 3^2 - b = 9 - b -> w1 = 2*(9 - b)
      var x1 = -6;
      var y1 = x1 / 3 + 5; // 3 (ganjil)
      var z1 = y1 * y1 - b;
      var w1 = 2 * z1;
      // Input 2: x2 = 2 (not mult of 3) -> y2 = 3(2) - 2 = 4 (genap!) -> z2 = 3(4) + a = 12 + a -> w2 = 2*(12 + a)
      var x2 = 2;
      var y2 = 3 * x2 - 2; // 4 (genap)
      var z2 = 3 * y2 + a;
      var w2 = 2 * z2;

      var res = shuffleOptions(String(hyp), [
        String(a + b),
        String(Math.abs(a - b) + 2),
        String(hyp + 2),
        String(hyp - 1),
      ]);
      return {
        subtest: 'PK',
        sourceId: 'TO3_PAHAMIFY',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-3 PK Pahamify #8 • Penelusuran Algoritma Flowchart Percabangan',
        passage: 'Suatu algoritma flowchart memproses bilangan bulat x sebagai berikut:\n1) Cek apakah x kelipatan 3?\n   • Jika YA: hitung y = (x / 3) + 5\n   • Jika TIDAK: hitung y = 3x - 2\n2) Cek apakah y bilangan genap?\n   • Jika YA: hitung z = 3y + a\n   • Jika TIDAK: hitung z = y² - b\n3) Output akhir: w = 2z.\n\nDiketahui input x = ' + x1 + ' menghasilkan w = ' + w1 + ', dan input x = ' + x2 + ' menghasilkan w = ' + w2 + '.',
        question: 'Berdasarkan algoritma tersebut, nilai dari √(a² + b²) adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Telusuri input x = ' + x1 + ': karena ' + x1 + ' kelipatan 3 (YA) → y = (' + x1 + '/3) + 5 = ' + y1 + '.',
          'Karena y = ' + y1 + ' bukan genap (TIDAK) → z = ' + y1 + '² - b = 9 - b. Output w = 2(9 - b) = ' + w1 + ' → 9 - b = ' + z1 + ' → b = ' + b + '.',
          'Telusuri input x = ' + x2 + ': bukan kelipatan 3 (TIDAK) → y = 3(' + x2 + ') - 2 = ' + y2 + '.',
          'Karena y = ' + y2 + ' genap (YA) → z = 3(' + y2 + ') + a = 12 + a. Output w = 2(12 + a) = ' + w2 + ' → 12 + a = ' + z2 + ' → a = ' + a + '.',
          'Hitung √(a² + b²) = √(' + a + '² + ' + b + '²) = √' + (a * a + b * b) + ' = ' + hyp + '.',
        ],
        trapNote: 'Pola khas CBT SNBT & TO-3 PK Pahamify #8: Teliti pada bilangan negatif (-6 tetap kelipatan 3!) dan cek apakah cabang kedua memakai y genap atau ganjil.',
      };
    },

    function genPK_SalahSalinAkar() {
      // Pola TO-4 INTEN PK #2: A salah salin q (jadi r benar!), B salah salin r (jadi q benar!)
      // True roots: r1, r2 -> true q = -(r1+r2), true r = r1*r2
      var packs = [
        { r1: 8, r2: -1, a1: 4, a2: -2, b1: 5, b2: 2 },   // r=-8, q=-7 -> x^2-7x-8=(x-8)(x+1)
        { r1: 6, r2: -2, a1: 4, a2: -3, b1: 3, b2: 1 },   // r=-12, q=-4 -> x^2-4x-12=(x-6)(x+2)
        { r1: 9, r2: -2, a1: 6, a2: -3, b1: 5, b2: 2 },   // r=-18, q=-7 -> x^2-7x-18=(x-9)(x+2)
      ];
      var p = pick(packs);
      var trueR = p.a1 * p.a2; // equals p.r1 * p.r2
      var trueQ = -(p.b1 + p.b2); // equals -(p.r1 + p.r2)
      var correct = p.r1 + ' dan ' + p.r2;
      var res = shuffleOptions(correct, [
        (-p.r1) + ' dan ' + (-p.r2),
        (p.r1 - 1) + ' dan ' + p.r2,
        p.r1 + ' dan ' + (-p.r2),
        (-p.r1) + ' dan ' + p.r2,
      ]);
      return {
        subtest: 'PK',
        sourceId: 'TO4_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-4 Prosus INTEN PK #2 • Teorema Vieta (Salah Salin Koefisien)',
        passage: 'Andi dan Budi menyelesaikan persamaan kuadrat x² + qx + r = 0 dengan prosedur yang benar.\n• Andi salah menyalin suku tengah (q) sehingga memperoleh akar ' + p.a1 + ' dan ' + p.a2 + '.\n• Budi salah menyalin suku konstanta (r) sehingga memperoleh akar ' + p.b1 + ' dan ' + p.b2 + '.',
        question: 'Akar-akar yang benar dari persamaan kuadrat tersebut adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Ingat Teorema Vieta pada x² + qx + r = 0: x₁ + x₂ = -q dan x₁ · x₂ = r.',
          'Andi hanya salah menyalin q → artinya konstanta r yang dipakai Andi BENAR: r = (' + p.a1 + ') × (' + p.a2 + ') = ' + trueR + '.',
          'Budi hanya salah menyalin r → artinya koefisien q yang dipakai Budi BENAR: -q = ' + p.b1 + ' + ' + p.b2 + ' → q = ' + trueQ + '.',
          'Persamaan kuadrat asli: x² ' + (trueQ < 0 ? '- ' + Math.abs(trueQ) : '+ ' + trueQ) + 'x ' + (trueR < 0 ? '- ' + Math.abs(trueR) : '+ ' + trueR) + ' = 0 → (x - ' + p.r1 + ')(x + ' + Math.abs(p.r2) + ') = 0.',
          'Jadi akar-akar yang benar adalah ' + correct + '.',
        ],
        trapNote: 'Pola TO-4 INTEN PK #2: Jangan terbalik! Salah salin suku tengah berarti HASIL KALI akar (r) benar; salah salin konstanta berarti JUMLAH akar (-q) benar!',
      };
    },

    function genPK_KomposisiKuadrat() {
      // Pola TO-3 PK Pahamify #1: f(x)=2x+5, g(x)=x^2+3x+4, 5a+4=(f o g)(3) -> cari a
      var c1 = pick([2, 3]);
      var c2 = pick([3, 5]);
      var xVal = pick([2, 3]);
      var gx = xVal * xVal + 3 * xVal + 4;
      var fog = c1 * gx + c2;
      // Pick multiplier k so (fog - d) divisible by k cleanly
      var k = 5;
      var rem = fog % k;
      var d = rem === 0 ? 5 : rem;
      var aVal = (fog - d) / k;
      var res = shuffleOptions(String(aVal), [
        String(aVal + 2),
        String(aVal - 2),
        String(aVal + 4),
        String(gx),
      ]);
      return {
        subtest: 'PK',
        sourceId: 'TO3_PAHAMIFY',
        difficulty: 'Dasar',
        referenceTag: 'Ref: TO-3 PK Pahamify #1 • Komposisi Fungsi Kuadrat & Linear',
        passage: null,
        question: 'Diketahui fungsi f(x) = ' + c1 + 'x + ' + c2 + ' dan g(x) = x² + 3x + 4. Jika ' + k + 'a + ' + d + ' = (f ∘ g)(' + xVal + '), maka nilai a adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Hitung g(' + xVal + ') terlebih dahulu: g(' + xVal + ') = ' + xVal + '² + 3(' + xVal + ') + 4 = ' + (xVal * xVal) + ' + ' + (3 * xVal) + ' + 4 = ' + gx + '.',
          'Substitusi ke f: (f ∘ g)(' + xVal + ') = f(' + gx + ') = ' + c1 + '(' + gx + ') + ' + c2 + ' = ' + fog + '.',
          'Selesaikan persamaan linear: ' + k + 'a + ' + d + ' = ' + fog + ' → ' + k + 'a = ' + (fog - d) + ' → a = ' + aVal + '.',
        ],
        trapNote: 'Pola TO-3 PK Pahamify #1: Selalu kerjakan fungsi paling dalam g(x) dulu, baru masukkan ke fungsi luar f(x).',
      };
    },

    function genPK_Evaluasi4PernyataanKeterbagian() {
      // Pola TO-3 PK Pahamify #13: Bilangan ganjil 4 digit m47n habis dibagi 5
      var d2 = pick([3, 4, 6]);
      var d3 = pick([7, 8]);
      // u = m d2 d3 n, ganjil & habis dibagi 5 -> n MUST be 5!
      // m in {1..9} -> 9 kemungkinan bilangan u! (Bukan 10, karena m != 0!)
      // (1) n = 5 -> BENAR
      // (2) Terdapat 10 kemungkinan bilangan u -> SALAH (hanya 9: m=1..9)
      // (3) Jika u > 5000, nilai m + n terkecil adalah 10 -> BENAR (m=5 -> 5+5=10, karena 5d2d35 > 5000!)
      // (4) Jika u < 4000, hasil kali m dan n selalu ganjil -> SALAH (m bisa 2, 2×5=10 genap!)
      // Jadi yang benar: (1) dan (3) SAJA!
      var options = [
        '(1), (2), dan (3) SAJA',
        '(1) dan (3) SAJA',
        '(2) dan (4) SAJA',
        '(4) SAJA',
        'SEMUA PILIHAN',
      ];
      return {
        subtest: 'PK',
        sourceId: 'TO3_PAHAMIFY',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-3 PK Pahamify #13 • Evaluasi 4 Pernyataan Keterbagian 4 Digit',
        passage: 'Diketahui u merupakan bilangan GANJIL empat angka yang dinyatakan sebagai m' + d2 + d3 + 'n dan habis dibagi 5.\nPerhatikan 4 pernyataan berikut:\n(1) Nilai n = 5.\n(2) Terdapat 10 kemungkinan bilangan u.\n(3) Jika u > 5.000, nilai m + n terkecil yang mungkin adalah 10.\n(4) Jika u < 4.000, hasil kali m × n selalu ganjil.',
        question: 'Pernyataan mana saja yang bernilai BENAR berdasarkan informasi di atas?',
        options: options,
        correctIndex: 1,
        steps: [
          'Cek (1): Bilangan habis dibagi 5 berakhiran 0 atau 5. Karena u GANJIL, maka n PASTI 5 → (1) BENAR.',
          'Cek (2): Karena u bilangan 4 angka, digit pertama m ∈ {1,2,3,4,5,6,7,8,9} (m ≠ 0) → hanya 9 kemungkinan → (2) SALAH.',
          'Cek (3): Agar u = m' + d2 + d3 + '5 > 5.000, nilai m terkecil adalah m = 5 (sebab 5' + d2 + d3 + '5 > 5.000), sehingga m + n terkecil = 5 + 5 = 10 → (3) BENAR.',
          'Cek (4): Jika u < 4.000, m bisa bernilai 2 (genap), sehingga m × n = 2 × 5 = 10 (genap) → (4) SALAH.',
          'Jadi pernyataan yang benar adalah (1) dan (3) SAJA.',
        ],
        trapNote: 'Pola khas TO-3 PK Pahamify #13: Jebakan #1 adalah menganggap digit pertama m bisa 0 (10 kemungkinan) dan menganggap u > 5.000 harus m = 6 padahal m = 5 sudah > 5.000!',
      };
    },

    function genPK_KecukupanDataKuadrat() {
      // Pola TO-3 PK Pahamify #20: f(x) = -x^2 + kx - l dengan k != 0. Apakah memotong sumbu-x di 2 titik?
      // D = k^2 - 4(-1)(-l) = k^2 - 4l. Memotong 2 titik <=> D > 0 <=> k^2 - 4l > 0.
      // (1) k = 3 -> D = 9 - 4l (belum tahu tanda l -> tidak cukup!)
      // (2) l < 0 -> -4l > 0, dan karena k != 0 maka k^2 > 0, sehingga D = k^2 - 4l > 0 PASTI POSITIF -> (2) SAJA CUKUP!
      var kVal = pick([3, 4, 5]);
      var options = [
        'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.',
        'Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.',
        'DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.',
        'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.',
        'Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan.',
      ];
      return {
        subtest: 'PK',
        sourceId: 'TO3_PAHAMIFY',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-3 PK Pahamify #20 • Kecukupan Data Diskriminan Fungsi Kuadrat',
        passage: 'Diketahui fungsi kuadrat f(x) = -x² + kx - l dengan k ≠ 0.\nPertanyaan: Apakah grafik fungsi f(x) memotong sumbu-x di 2 titik berbeda?\n(1) k = ' + kVal + '\n(2) l < 0',
        question: 'Putuskan apakah pernyataan (1) dan (2) cukup untuk menjawab pertanyaan tersebut!',
        options: options,
        correctIndex: 1,
        steps: [
          'Syarat grafik memotong sumbu-x di 2 titik berbeda adalah Diskriminan D > 0.',
          'Hitung D = b² - 4ac = k² - 4(-1)(-l) = k² - 4l.',
          'Cek (1) SAJA: k = ' + kVal + ' → D = ' + (kVal * kVal) + ' - 4l. Karena nilai l tidak diketahui, D bisa positif atau negatif → (1) SAJA TIDAK CUKUP.',
          'Cek (2) SAJA: l < 0 → -4l > 0. Karena diketahui k ≠ 0 maka k² > 0. Jumlah dua bilangan positif (k² + (-4l)) PASTI > 0 → pasti memotong di 2 titik → (2) SAJA CUKUP!',
        ],
        trapNote: 'Pola TO-3 PK Pahamify #20: Perhatikan tanda negatif ganda pada -4(-1)(-l) = -4l! Banyak siswa keliru menulis +4l sehingga salah menyimpulkan.',
      };
    },

    function genPK_PerbandinganPQ_Invers() {
      // Pola TO-5 INTEN PK #15: f(x) = x + 2m, f^-1(1 + m^2) = 9 -> f(9) = 1 + m^2 -> 9 + 2m = 1 + m^2 -> m^2 - 2m - 8 = 0 -> m=4 atau m=-2
      // Compare P = m vs Q = -4 -> kedua nilai m (4 dan -2) lebih besar dari -4 => P > Q!
      var packs = [
        { k: 9, qVal: -4, roots: [4, -2], eq: 'm² - 2m - 8 = 0', rel: 'Kuantitas P lebih besar dari Q.' },
        { k: 16, qVal: -5, roots: [5, -3], eq: 'm² - 2m - 15 = 0', rel: 'Kuantitas P lebih besar dari Q.' },
      ];
      var p = pick(packs);
      var opts = [
        'Kuantitas P lebih besar dari Q.',
        'Kuantitas P lebih kecil dari Q.',
        'Kuantitas P sama dengan Q.',
        'Kuantitas P dua kali dari Q.',
        'Tidak dapat ditentukan hubungan antara kuantitas P dan Q.',
      ];
      return {
        subtest: 'PK',
        sourceId: 'TO5_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-5 Prosus INTEN PK #15 • Hubungan Kuantitas P vs Q (Fungsi Invers)',
        passage: 'Fungsi f dengan f(x) = x + 2m untuk x bilangan real memiliki fungsi invers f⁻¹ yang memenuhi persamaan f⁻¹(1 + m²) = ' + p.k + '.\n\nKuantitas P = m\nKuantitas Q = ' + p.qVal,
        question: 'Manakah hubungan yang tepat antara kuantitas P dan Q berdasarkan informasi yang diberikan?',
        options: opts,
        correctIndex: 0,
        steps: [
          'Gunakan sifat definisi invers: f⁻¹(A) = B ⟺ f(B) = A.',
          'Maka f(' + p.k + ') = 1 + m² → ' + p.k + ' + 2m = 1 + m² → ' + p.eq + '.',
          'Faktorkan: diperoleh dua solusi m = ' + p.roots[0] + ' atau m = ' + p.roots[1] + '.',
          'Bandingkan KEDUA solusi terhadap Q = ' + p.qVal + ': ' + p.roots[0] + ' > ' + p.qVal + ' DAN ' + p.roots[1] + ' > ' + p.qVal + '.',
          'Karena semua nilai m yang mungkin selalu lebih besar dari Q, maka PASTI P > Q!',
        ],
        trapNote: 'Pola HOTS TO-5 INTEN PK #15: Jangan langsung memilih "Tidak dapat ditentukan" hanya karena m memiliki 2 nilai! Cek dulu apakah KEDUA nilai m sama-sama > Q!',
      };
    },

    function genPK_ProgramLinear() {
      // Pola TO-3 PK Pahamify #11: 2x+y<=40, x+2y<=50, x>=0, y>=0 -> maks f(x,y) = ax + by
      var mult = pick([1, 2]);
      var c1 = 40 * mult;
      var c2 = 50 * mult;
      // Corners: (0,0), (20m, 0), (0, 25m), intersection: 2x+y=40m, x+2y=50m -> 3x=30m -> x=10m, y=20m
      var xInt = 10 * mult, yInt = 20 * mult;
      var a = 3, b = 4;
      // f(20m,0)=60m, f(0,25m)=100m, f(10m,20m)=30m+80m=110m (MAX!)
      var maxVal = a * xInt + b * yInt;
      var res = shuffleOptions(String(maxVal), [
        String(a * (20 * mult)),
        String(b * (25 * mult)),
        String(maxVal + 40 * mult),
        String(maxVal + 50 * mult),
      ]);
      return {
        subtest: 'PK',
        sourceId: 'TO3_PAHAMIFY',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-3 PK Pahamify #11 • Sistem Pertidaksamaan & Program Linear',
        passage: 'Daerah P pada koordinat Kartesius merupakan himpunan solusi sistem pertidaksamaan:\n• 2x + y ≤ ' + c1 + '\n• x + 2y ≤ ' + c2 + '\n• x ≥ 0, y ≥ 0',
        question: 'Nilai maksimum fungsi objektif f(x, y) = 3x + 4y pada daerah P adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Tentukan titik-titik pojok daerah P: (0, 0), (' + (20 * mult) + ', 0), (0, ' + (25 * mult) + '), dan titik potong kedua garis.',
          'Cari titik potong: dari 2(2x + y) - (x + 2y) = 3x = ' + (2 * c1 - c2) + ' → x = ' + xInt + ', substitusi diperoleh y = ' + yInt + '.',
          'Uji f(x, y) = 3x + 4y pada tiap titik pojok:\n  • f(' + (20 * mult) + ', 0) = ' + (60 * mult) + '\n  • f(0, ' + (25 * mult) + ') = ' + (100 * mult) + '\n  • f(' + xInt + ', ' + yInt + ') = 3(' + xInt + ') + 4(' + yInt + ') = ' + maxVal + '.',
          'Jadi nilai maksimumnya adalah ' + maxVal + '.',
        ],
        trapNote: 'Pola TO-3 PK Pahamify #11: Karena gradien fungsi objektif (-3/4) berada di antara gradien kedua garis batas (-2 dan -1/2), titik maksimum PASTI berada di titik potong kedua garis!',
      };
    },

    function genPK_PerbandinganPecahan() {
      // Pola TO-5 INTEN PK #1 & #3: Hubungan A, B, C, D (tambah, kurang, kali, bagi pecahan kecil) & Keterbagian 10
      var yr = pick([2026, 2027, 2028]);
      var den = pick([5202, 7202, 8104]);
      // D = yr / (1/den) = yr * den (largest), A = yr + 1/den, B = yr - 1/den, C = yr / den (< 1, smallest)
      var res = shuffleOptions('D > A > B > C', [
        'A > D > B > C',
        'D > C > A > B',
        'D > A > C > B',
        'A > D > C > B',
      ]);
      return {
        subtest: 'PK',
        sourceId: 'TO5_INTEN',
        difficulty: 'Dasar',
        referenceTag: 'Ref: TO-5 Prosus INTEN PK #1 • Estimasi & Urutan Operasi Pecahan',
        passage: 'Diketahui empat bilangan berikut:\n• A = ' + yr + ' + (1 / ' + den + ')\n• B = ' + yr + ' - (1 / ' + den + ')\n• C = ' + yr + ' × (1 / ' + den + ')\n• D = ' + yr + ' ÷ (1 / ' + den + ')',
        question: 'Urutan hubungan keempat bilangan di atas yang benar adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Tidak perlu menghitung detail! Bandingkan besar orde masing-masing:',
          '• D = ' + yr + ' × ' + den + ' (jutaan — PALING BESAR).',
          '• A = sedikit di atas ' + yr + '; B = sedikit di bawah ' + yr + ' → A > B.',
          '• C = ' + yr + ' / ' + den + ' < 1 (PALING KECIL).',
          'Urutan dari terbesar ke terkecil: D > A > B > C.',
        ],
        trapNote: 'Pola TO-5 INTEN PK #1: Membagi dengan pecahan kecil (1/' + den + ') sama dengan MENGALIKAN dengan ' + den + ', sehingga D jauh lebih besar daripada A!',
      };
    },

    // ==================== 5A. LIP — SAINTEK (Fisika, Kimia, Biologi, Bumi) ====================
    function genLIP_Saintek_Kapasitor() {
      // Pola TO-4 INTEN Fisika #1 & #4: Kapasitor keping sejajar C = e0*er*A/d
      var dMult = pick([2, 3]);
      // Want C constant when d' = dMult * d => er' * A' = dMult
      // e.g. dMult = 2 => er' = 4 dan A' = 1/2 (4 * 0.5 = 2!)
      // e.g. dMult = 3 => er' = 6 dan A' = 1/2 (6 * 0.5 = 3!)
      var erMult = dMult * 2;
      var correct = 'konstanta dielektrik dijadikan ' + erMult + ' kali dan luas keping dijadikan 1/2 kali';
      var res = shuffleOptions(correct, [
        'konstanta dielektrik dijadikan ' + dMult + ' kali dan luas keping dijadikan 2 kali',
        'konstanta dielektrik dijadikan ' + erMult + ' kali dan luas keping dijadikan 2 kali',
        'konstanta dielektrik dijadikan ' + dMult + ' kali dan luas keping dijadikan 1/2 kali',
        'konstanta dielektrik dijadikan 1/2 kali dan luas keping dijadikan ' + dMult + ' kali',
      ]);
      return {
        subtest: 'LIP',
        lipDomain: 'SAINTEK',
        sourceId: 'TO4_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-4 Prosus INTEN Fisika #1 • LIP Saintek (Kapasitor Keping Sejajar)',
        passage: 'Kapasitor keping sejajar berfungsi menyimpan muatan dan energi listrik dalam medan listrik di antara dua pelat logam yang dipisahkan bahan isolator (dielektrik). Besarnya kapasitansi dirumuskan:\nC = (ε₀ · εᵣ · A) / d\ndengan ε₀ = permitivitas ruang hampa, εᵣ = konstanta dielektrik relatif, A = luas penampang keping, dan d = jarak antar keping.',
        question: 'Seorang insinyur merancang ulang kapasitor keping sejajar dengan memperbesar jarak antar keping menjadi ' + dMult + ' kali semula, tetapi ingin nilai kapasitansinya TETAP SAMA. Kombinasi modifikasi yang paling tepat adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Dari rumus C = (ε₀ · εᵣ · A) / d, agar C tetap konstan saat d dijadikan ' + dMult + 'd, maka hasil kali (εᵣ · A) harus ikut menjadi ' + dMult + ' kali semula.',
          'Uji opsi: εᵣ dijadikan ' + erMult + ' kali dan A dijadikan 1/2 kali → ' + erMult + ' × (1/2) = ' + dMult + '.',
          'Maka C\' = (' + dMult + ' · ε₀ · εᵣ · A) / (' + dMult + 'd) = C (tetap konstan!).',
        ],
        trapNote: 'Pola TO-4 INTEN Fisika #1: Cek perkalian pembilang (εᵣ × A) dibagi penyebut (d) — jangan terkecoh opsi yang malah menggandakan keduanya menjadi ' + (dMult * 2) + ' kali!',
      };
    },

    function genLIP_Saintek_GayaLorentz() {
      // Pola TO-4 INTEN Fisika #10: R = mv/(qB), v naik a%, B turun b% -> rasio R'/R
      var cases = [
        { vUp: 20, bDown: 10, ratio: '1,33', num: '1,2 / 0,9' },
        { vUp: 25, bDown: 20, ratio: '1,56', num: '1,25 / 0,8' },
        { vUp: 50, bDown: 25, ratio: '2,00', num: '1,5 / 0,75' },
      ];
      var c = pick(cases);
      var correct = 'Jari-jari lintasan membesar menjadi sekitar ' + c.ratio + ' kali jari-jari awal karena kenaikan kecepatan dan penurunan medan magnet sama-sama memperbesar R.';
      var res = shuffleOptions(correct, [
        'Jari-jari lintasan tetap sama karena kenaikan kecepatan diimbangi oleh penurunan medan magnet.',
        'Jari-jari lintasan mengecil menjadi 0,8 kali jari-jari awal karena gaya magnet melemah.',
        'Jari-jari lintasan menyusut menjadi setengah kali awal akibat fluktuasi termal.',
        'Jari-jari lintasan membesar tepat sebesar ' + (c.vUp + c.bDown) + '% karena perubahan dijumlahkan langsung.',
      ]);
      return {
        subtest: 'LIP',
        lipDomain: 'SAINTEK',
        sourceId: 'TO4_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-4 Prosus INTEN Fisika #10 • LIP Saintek (Gaya Lorentz & Proporsionalitas)',
        passage: 'Partikel bermassa m dan bermuatan q bergerak dengan kecepatan v tegak lurus medan magnet homogen B sehingga menempuh lintasan melingkar akibat kesetimbangan gaya Lorentz dan gaya sentripetal:\nq · B · v = (m · v²) / R\ndengan R adalah jari-jari lintasan melingkar partikel. Akibat gangguan termal, kecepatan partikel naik ' + c.vUp + '% sedangkan kuat medan magnet B turun ' + c.bDown + '%.',
        question: 'Bagaimanakah perubahan jari-jari lintasan R partikel tersebut?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Sederhanakan persamaan untuk mencari R: qBv = mv²/R → R = (m · v) / (q · B).',
          'Terlihat R berbanding lurus dengan v dan berbanding terbalik dengan B.',
          'Kondisi baru: v\' = ' + (1 + c.vUp / 100).toFixed(2) + 'v dan B\' = ' + (1 - c.bDown / 100).toFixed(2) + 'B.',
          'R\' / R = (' + c.num + ') ≈ ' + c.ratio + ' kali jari-jari awal.',
        ],
        trapNote: 'Pola TO-4 INTEN Fisika #10: Karena B berada di PENYEBUT, turunnya B justru MEMPERBESAR jari-jari R — bukan saling meniadakan dengan kenaikan v!',
      };
    },

    function genLIP_Saintek_TermokimiaBS() {
      // Pola TO-5 INTEN LBI Teks 7 (#24-#27): Termokimia Entalpi, Katalis & Evaluasi 5 Pernyataan B/S
      var eBurn = pick([240, 250, 300]);
      var mol = pick([3, 4]);
      var ans = eBurn * mol;
      var mode = pick(['calc', 'bs']);
      if (mode === 'calc') {
        var res = shuffleOptions(
          'Reaksi melepaskan energi sebesar ' + ans + ' kJ dan bersifat eksoterm (ΔH negatif).',
          [
            'Reaksi menyerap energi sebesar ' + ans + ' kJ dan bersifat endoterm (ΔH positif).',
            'Reaksi melepaskan energi sebesar ' + eBurn + ' kJ dan bersifat eksoterm.',
            'Reaksi menyerap energi sebesar ' + ans + ' kJ dan bersifat eksoterm.',
            'Penambahan katalis akan mengubah nilai ΔH menjadi positif agar reaksi lebih cepat.',
          ]
        );
        return {
          subtest: 'LIP',
          lipDomain: 'SAINTEK',
          sourceId: 'TO5_INTEN',
          difficulty: 'Dasar',
          referenceTag: 'Ref: TO-5 Prosus INTEN Teks 7 #24–#26 • LIP Saintek (Termokimia & Katalis)',
          passage: 'Perubahan entalpi (ΔH) menunjukkan energi yang menyertai reaksi kimia. Reaksi eksoterm melepaskan energi ke lingkungan (ΔH negatif), contohnya pembakaran bahan bakar, sedangkan reaksi endoterm menyerap energi (ΔH positif). Energi total bergantung secara proporsional pada jumlah mol zat yang bereaksi. Katalis mempercepat reaksi dengan menurunkan energi aktivasi, tetapi TIDAK mengubah nilai ΔH maupun jenis reaksi.',
          question: 'Jika pembakaran sempurna 1 mol bahan bakar menghasilkan energi ' + eBurn + ' kJ, kesimpulan yang paling tepat ketika ' + mol + ' mol bahan bakar dibakar sempurna adalah ...',
          options: res.options,
          correctIndex: res.correctIndex,
          steps: [
            'Pembakaran menghasilkan/melepaskan energi → reaksi EKSOTERM (ΔH bertanda negatif).',
            'Total energi untuk ' + mol + ' mol = ' + mol + ' × ' + eBurn + ' kJ = ' + ans + ' kJ.',
            'Katalis hanya menurunkan energi aktivasi, tidak mengubah ΔH.',
          ],
          trapNote: 'Pola TO-5 INTEN Teks 7: Jangan tertukar eksoterm (melepas panas, ΔH < 0) vs endoterm (menyerap panas, ΔH > 0).',
        };
      } else {
        var res2 = shuffleOptions('B - S - B - S - B', [
          'B - B - B - S - S',
          'B - S - B - B - S',
          'B - S - S - B - B',
          'S - B - B - B - S',
        ]);
        return {
          subtest: 'LIP',
          lipDomain: 'SAINTEK',
          sourceId: 'TO5_INTEN',
          difficulty: 'Standar UTBK',
          referenceTag: 'Ref: TO-5 Prosus INTEN Teks 7 #27 • LIP Saintek (Evaluasi 5 Pernyataan B/S)',
          passage: 'Berdasarkan teks Termokimia (ΔH & Katalis), cermati 5 pernyataan berikut:\n1) Reaksi eksoterm memiliki nilai ΔH negatif.\n2) Reaksi endoterm melepaskan energi ke lingkungan.\n3) Pembakaran bahan bakar merupakan contoh reaksi eksoterm.\n4) Penambahan katalis mengubah reaksi eksoterm menjadi endoterm.\n5) Bertambahnya jumlah mol zat yang bereaksi memengaruhi besar energi total yang dilepaskan atau diserap.',
          question: 'Urutan nilai kebenaran Benar (B) dan Salah (S) dari pernyataan 1) sampai 5) secara berurutan adalah ...',
          options: res2.options,
          correctIndex: res2.correctIndex,
          steps: [
            '1) Eksoterm memiliki ΔH negatif → BENAR (B).',
            '2) Endoterm menyerap energi, bukan melepaskan → SALAH (S).',
            '3) Pembakaran bahan bakar menghasilkan panas (eksoterm) → BENAR (B).',
            '4) Katalis tidak mengubah ΔH maupun jenis reaksi → SALAH (S).',
            '5) Energi total berbanding lurus dengan jumlah mol zat → BENAR (B).',
            'Urutan tepat: B - S - B - S - B.',
          ],
          trapNote: 'Pola tabel B/S TO-5 INTEN #27: Cek satu per satu dari pernyataan yang paling pasti (1 dan 2) untuk langsung mengeliminasi 3 opsi pengecoh!',
        };
      }
    },

    function genLIP_Saintek_Bioetanol() {
      // Pola TO-4 INTEN Kimia #9 & #10: Fermentasi Glukosa (Mr 180) -> 2 Etanol (Mr 46) dengan efisiensi e%
      // 1 mol glukosa (180 g) -> 2 mol etanol (92 g). For massG kg glukosa: theoretical = (massG/180)*92 kg
      var mult = pick([4, 5, 6]); // massG = 180 * mult kg (720, 900, 1080 kg)
      var massG = 180 * mult;
      var eff = pick([75, 80]);
      var theoretical = mult * 92;
      var actual = (theoretical * eff) / 100;
      var res = shuffleOptions(actual + ' kg', [
        theoretical + ' kg',
        (actual / 2) + ' kg',
        (actual * 2) + ' kg',
        Math.round(massG * (eff / 100) * 0.25) + ' kg',
      ]);
      return {
        subtest: 'LIP',
        lipDomain: 'SAINTEK',
        sourceId: 'TO4_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-4 Prosus INTEN Kimia #9 • LIP Saintek (Stoikiometri Bioetanol)',
        passage: 'Etanol (C₂H₅OH, Mr = 46 g/mol) diproduksi sebagai bioetanol melalui fermentasi glukosa (C₆H₁₂O₆, Mr = 180 g/mol) oleh ragi menurut persamaan reaksi setara:\nC₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂.\nCatatan WHO: untuk hand sanitizer, etanol berkadar 70–80% justru lebih efektif daripada 96% karena etanol 96% terlalu cepat menggumpalkan protein dinding sel luar sehingga menghalangi penetrasi ke dalam sel kuman.',
        question: 'Sebuah pabrik bioetanol memfermentasi ' + massG + ' kg glukosa. Jika efisiensi reaksi fermentasi hanya ' + eff + '%, massa etanol yang dihasilkan adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Hitung mol (kmol) glukosa = ' + massG + ' / 180 = ' + mult + ' kmol.',
          'Dari koefisien reaksi (1 : 2), mol etanol teoritis = 2 × ' + mult + ' = ' + (2 * mult) + ' kmol.',
          'Massa etanol teoritis = ' + (2 * mult) + ' × 46 = ' + theoretical + ' kg.',
          'Kalikan efisiensi ' + eff + '%: ' + (eff / 100) + ' × ' + theoretical + ' = ' + actual + ' kg.',
        ],
        trapNote: 'Pola TO-4 INTEN Kimia #9: Jangan lupa koefisien 2 pada 2 C₂H₅OH (menghasilkan ' + (actual / 2) + ' kg jika lupa dikali 2) dan jangan lupa faktor efisiensi ' + eff + '%!',
      };
    },

    function genLIP_Saintek_DNA_Fotosintesis() {
      // Pola TO-4 INTEN Biologi #4 & #9: Aturan Chargaff DNA untai ganda (Total N, jumlah G -> cari T)
      var totalN = pick([1000, 1200, 1600, 2000]);
      var gCount = pick([200, 250, 300, 350]);
      // Ensure 2*gCount < totalN
      if (2 * gCount >= totalN) gCount = 200;
      var cCount = gCount;
      var remAT = totalN - (gCount + cCount);
      var tCount = remAT / 2;
      var res = shuffleOptions(String(tCount), [
        String(gCount),
        String(remAT),
        String(tCount / 2),
        String(totalN - gCount),
      ]);
      return {
        subtest: 'LIP',
        lipDomain: 'SAINTEK',
        sourceId: 'TO4_INTEN',
        difficulty: 'Dasar',
        referenceTag: 'Ref: TO-4 Prosus INTEN Biologi #9 • LIP Saintek (Aturan Chargaff DNA)',
        passage: 'Pada struktur double helix DNA untai ganda, basa nitrogen dari dua rantai yang saling berhadapan dihubungkan oleh ikatan hidrogen secara berpasangan tetap: Adenin (A) selalu berpasangan dengan Timin (T), sedangkan Guanin (G) selalu berpasangan dengan Sitosin (C). Akibatnya, jumlah A = T dan G = C.',
        question: 'Sebuah molekul DNA untai ganda memiliki total ' + totalN + ' nukleotida. Jika diketahui jumlah basa Guanin (G) sebanyak ' + gCount + ', berapakah jumlah basa Timin (T) dalam molekul tersebut?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Menurut aturan pasangan basa Chargaff pada DNA untai ganda: G = C = ' + gCount + '.',
          'Total G + C = ' + gCount + ' + ' + cCount + ' = ' + (gCount + cCount) + ' nukleotida.',
          'Sisa nukleotida untuk A + T = ' + totalN + ' - ' + (gCount + cCount) + ' = ' + remAT + '.',
          'Karena A = T, maka jumlah Timin (T) = ' + remAT + ' ÷ 2 = ' + tCount + '.',
        ],
        trapNote: 'Pola TO-4 INTEN Biologi #9: Jangan lupa membagi 2 sisa (A + T), dan ingat bahwa DNA menggunakan Timin (T) sedangkan RNA menggunakan Urasil (U)!',
      };
    },

    function genLIP_Saintek_AktivitasMatahari() {
      // Pola TO-5 INTEN Teks 4 (#11-#14): Aktivitas Matahari — n(t) = A + B cos(wt) + C sin(wt) & GIC
      var res = shuffleOptions(
        'Nilai rata-rata jumlah noda surya selama satu siklus penuh, sedangkan hantaman partikel bermuatan saat solar maximum menginduksi arus listrik berlebih (GIC) yang dapat merusak transformator.',
        [
          'Amplitudo maksimum fluktuasi noda surya, sedangkan gelombang radio berfrekuensi rendah memantul dan melumpuhkan komputer.',
          'Laju perubahan medan magnet per satuan waktu, sedangkan sinar gamma membekukan minyak transformator.',
          'Frekuensi sudut rotasi inti matahari, sedangkan penurunan suhu bumi menaikkan hambatan kawat transmisi.',
          'Energi total gelombang elektromagnetik saat solar minimum, sedangkan medan magnet bumi hilang sepenuhnya.',
        ]
      );
      return {
        subtest: 'LIP',
        lipDomain: 'SAINTEK',
        sourceId: 'TO5_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-5 Prosus INTEN Teks 4 #13–#14 • LIP Saintek (Model Gelombang & Badai Matahari)',
        passage: 'Aktivitas matahari mengalami siklus berkala sekitar 11 tahun dari fase tenang (solar minimum) hingga puncak aktif (solar maximum). Banyaknya noda surya pada tahun ke-t dimodelkan secara kasar oleh fungsi:\nn(t) = A + B cos(ωt) + C sin(ωt), dengan ω = 2π/T.\nSaat fase solar maximum, lontaran massa koronal (CME) memicu Badai Matahari berupa hantaman partikel bermuatan yang menginduksi arus listrik berlebih (Geomagnetically Induced Current / GIC) pada jalur transmisi bumi, sehingga berpotensi merusak transformator.',
        question: 'Berdasarkan teks dan sifat fungsi periodik di atas, makna fisis konstanta A serta mekanisme gangguan jaringan listrik di bumi yang paling tepat adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Pada fungsi periodik n(t) = A + B cos(ωt) + C sin(ωt), nilai rata-rata suku cos(ωt) dan sin(ωt) selama satu periode penuh T adalah 0.',
          'Sehingga konstanta A menyatakan nilai rata-rata (baseline) jumlah noda surya selama satu siklus penuh, sedangkan √(B²+C²) adalah amplitudo fluktuasinya.',
          'Sesuai teks, gangguan listrik disebabkan hantaman partikel bermuatan yang menginduksi arus berlebih (GIC) pada jalur transmisi bumi.',
        ],
        trapNote: 'Pola HOTS TO-5 INTEN Teks 4: Jangan tertukar antara konstanta pergeseran vertikal A (rata-rata siklus) dengan amplitudo √(B² + C²)!',
      };
    },

    // ==================== 5B. LIP — SOSHUM (Sejarah, Ekonomi, Sosiologi, Humaniora) ====================
    function genLIP_Soshum_SejarahEkonomi() {
      // Pola TO-5 INTEN LBI Teks 1 (#1-#3): Transformasi Ekonomi Demokrasi Liberal 1950-1957
      var res = shuffleOptions(
        'Kemerdekaan politik tidak otomatis melahirkan kemandirian ekonomi karena instrumen proteksi pasar gagal merombak struktur modal kolonial, sehingga negara beralih ke pengambilalihan aset langsung.',
        [
          'Kedaulatan politik melalui KMB secara otomatis menghapus ketimpangan struktur ekonomi kolonial tanpa intervensi negara.',
          'Keberhasilan nasionalisasi bank sentral langsung mengakhiri seluruh dominasi korporasi asing di sektor perkebunan dan pelayaran.',
          'Stabilitas kabinet parlementer mempercepat peralihan kepemilikan modal dari korporasi besar ke petani subsisten.',
          'Program proteksi lisensi impor berhasil menumbuhkan pengusaha pribumi mandiri sehingga nasionalisasi perusahaan asing tidak diperlukan.',
        ]
      );
      return {
        subtest: 'LIP',
        lipDomain: 'SOSHUM',
        sourceId: 'TO5_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-5 Prosus INTEN Teks 1 #1–#3 • LIP Soshum (Sejarah Ekonomi Nasional)',
        passage: 'Pengakuan kedaulatan melalui KMB (1949) mengakhiri konflik militer, namun struktur ekonomi Indonesia awal 1950-an tetap didominasi korporasi besar Belanda di sektor perbankan, perkebunan ekspor, dan pelayaran. Untuk menumbuhkan pengusaha pribumi, pemerintah meluncurkan Program Benteng (1950) berupa alokasi kredit dan lisensi impor. Namun, keterbatasan modal dan pengalaman manajerial mendorong sebagian penerima menjual lisensi kepada pengusaha asing dalam praktik "Ali-Baba". Meskipun nasionalisasi De Javasche Bank menjadi Bank Indonesia (1953) mengamankan instrumen moneter, perubahan di sektor riil berjalan terlalu lambat di tengah silih bergantinya kabinet, sehingga akhir 1957 pemerintah mengambil langkah radikal berupa pengambilalihan langsung aset perusahaan Belanda.',
        question: 'Simpulan paling komprehensif mengenai paradoks transisi ekonomi Indonesia (1949–1957) yang tercermin dalam keseluruhan teks adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Identifikasi alur sebab-akibat 4 paragraf: (1) merdeka politik tapi ekonomi masih timpang; (2) Program Benteng menyimpang jadi Ali-Baba; (3) Bank Indonesia hanya kuasai moneter, belum sektor riil; (4) buntu secara bertahap → ambil alih langsung akhir 1957.',
          'Simpulan komprehensif harus merangkum keseluruhan busur argumen dari 1949 hingga 1957 tanpa distorsi fakta.',
        ],
        trapNote: 'Pola TO-5 INTEN LBI #3: Eliminasi opsi yang mengklaim "berhasil otomatis" atau "stabilitas kabinet" — teks justru menegaskan ketidakstabilan kabinet dan gagalnya perubahan bertahap.',
      };
    },

    function genLIP_Soshum_NeracaPerdagangan() {
      // Pola TO-5 INTEN LBI Teks 3 (#8 & #10): Neraca Perdagangan (Surplus Nonmigas - Defisit Migas & % pertumbuhan)
      var prevNonMigas = pick([3.20, 4.00, 5.00]);
      var growthPct = pick([25, 40, 50]);
      var curNonMigas = Number((prevNonMigas * (1 + growthPct / 100)).toFixed(2));
      var curDefisitMigas = pick([1.80, 2.20, 2.50]);
      var curTotalSurplus = Number((curNonMigas - curDefisitMigas).toFixed(2));
      var mode = pick(['pct', 'impact']);

      if (mode === 'pct') {
        var res = shuffleOptions(growthPct + '%', [
          Math.round(((curNonMigas - prevNonMigas) / curNonMigas) * 100) + '%',
          (growthPct - 10) + '%',
          (growthPct + 15) + '%',
          Math.round((curTotalSurplus / curNonMigas) * 100) + '%',
        ]);
        return {
          subtest: 'LIP',
          lipDomain: 'SOSHUM',
          sourceId: 'TO5_INTEN',
          difficulty: 'Standar UTBK',
          referenceTag: 'Ref: TO-5 Prosus INTEN Teks 3 #8 & #10 • LIP Soshum (Analisis Data Ekonomi Makro)',
          passage: 'Berdasarkan laporan BPS, neraca perdagangan nasional pada bulan Agustus mencatat surplus total sebesar ' + curTotalSurplus.toFixed(2).replace('.', ',') + ' miliar dolar AS. Surplus tersebut berasal dari surplus neraca perdagangan nonmigas sebesar ' + curNonMigas.toFixed(2).replace('.', ',') + ' miliar dolar AS (meningkat dari surplus bulan Juli sebesar ' + prevNonMigas.toFixed(2).replace('.', ',') + ' miliar dolar AS) dikurangi defisit neraca perdagangan migas sebesar ' + curDefisitMigas.toFixed(2).replace('.', ',') + ' miliar dolar AS.',
          question: 'Berapakah persentase pertumbuhan surplus neraca perdagangan NONMIGAS dari bulan Juli ke Agustus berdasarkan data tersebut?',
          options: res.options,
          correctIndex: res.correctIndex,
          steps: [
            'Hitung selisih kenaikan surplus nonmigas: ' + curNonMigas.toFixed(2) + ' - ' + prevNonMigas.toFixed(2) + ' = ' + (curNonMigas - prevNonMigas).toFixed(2) + ' miliar dolar AS.',
            'Bagi dengan nilai AWAL (bulan Juli = ' + prevNonMigas.toFixed(2) + '), lalu kalikan 100%:',
            '(' + (curNonMigas - prevNonMigas).toFixed(2) + ' / ' + prevNonMigas.toFixed(2) + ') × 100% = ' + growthPct + '%.',
          ],
          trapNote: 'Pola TO-5 INTEN Teks 3 #10: Penyebut persentase pertumbuhan WAJIB menggunakan nilai bulan AWAL (Juli), bukan nilai bulan akhir (Agustus)!',
        };
      } else {
        var res2 = shuffleOptions(
          'Depresiasi (pelemahan) nilai tukar Rupiah terhadap dolar AS',
          [
            'Meningkatnya kontribusi ekspor neto terhadap Produk Domestik Bruto (PDB)',
            'Memperkuat cadangan devisa negara',
            'Mendorong penciptaan lapangan kerja di sektor berorientasi ekspor',
            'Apresiasi (penguatan) nilai tukar Rupiah terhadap dolar AS',
          ]
        );
        return {
          subtest: 'LIP',
          lipDomain: 'SOSHUM',
          sourceId: 'TO5_INTEN',
          difficulty: 'Dasar',
          referenceTag: 'Ref: TO-5 Prosus INTEN Teks 3 #9 • LIP Soshum (Dampak Surplus Perdagangan)',
          passage: 'Peningkatan surplus neraca perdagangan (nilai ekspor lebih besar daripada impor) dipandang Bank Indonesia sebagai penopang penting bagi ketahanan eksternal perekonomian nasional.',
          question: 'Di bawah ini yang BUKAN merupakan dampak positif dari surplus neraca perdagangan Indonesia adalah ...',
          options: res2.options,
          correctIndex: res2.correctIndex,
          steps: [
            'Surplus perdagangan berarti aliran masuk valuta asing (devisa) dari ekspor melebihi pengeluaran impor.',
            'Hal ini menaikkan PDB (komponen X − M positif), memperkuat cadangan devisa, menyerap tenaga kerja, dan mendorong APRESIASI (penguatan) Rupiah.',
            'Maka "depresiasi (pelemahan) nilai tukar Rupiah" BUKAN merupakan dampak surplus perdagangan.',
          ],
          trapNote: 'Pola TO-5 INTEN #9: Jangan tertukar istilah ekonomi makro: Apresiasi = mata uang menguat; Depresiasi = mata uang melemah.',
        };
      }
    },

    function genLIP_Soshum_SosiologiGlobalisasi() {
      // Pola TO-5 INTEN LBI Teks 6 (#21-#23): Sosiologi Globalisasi, Alienasi, Pemerataan Ekonomi
      var bank = [
        {
          passage: 'Penyelenggaraan festival musik internasional di ibu kota menarik 24.000 penonton mancanegara dari Australia, Singapura, dan Malaysia, menciptakan perputaran ekonomi ratusan miliar rupiah bagi sektor hotel, transportasi, dan UMKM. Namun, seorang penampil utama justru tampil sendirian memakai topeng tanpa menyapa penonton selama dua jam, digambarkan kritikus sebagai "planet sunyi berpenghuni satu orang" yang mencerminkan keterasingan psikologis di tengah keramaian modern.',
          question: 'Dalam perspektif sosiologi, dua konsep yang PALING RELEVAN untuk mengkaji kehadiran puluhan ribu penonton lintas negara serta simbol keterasingan penampil tersebut berturut-turut adalah ...',
          correct: 'Globalisasi (ekspansi relasi sosial-ekonomi lintas negara) dan Alienasi (keterasingan individu).',
          distractors: [
            'Disorganisasi sosial dan Solidaritas mekanik.',
            'Eksklusivitas budaya dan Teori siklus sosial.',
            'Diferensiasi sosial dan Asimilasi struktural.',
            'Homogenisasi mutlak dan Konflik kelas tradisional.',
          ],
          steps: [
            'Mobilitas 24.000 wisatawan mancanegara yang terhubung dalam satu perputaran ekonomi dan budaya lintas batas merupakan wujud nyata GLOBALISASI.',
            'Keterasingan psikologis individu meski berada di tengah keramaian massa dalam kajian sosiologi dikenal dengan konsep ALIENASI.',
          ],
          trapNote: 'Pola TO-5 INTEN #21 & #22: Bedakan "alienasi" (keterasingan psikologis/sosial) dengan "solidaritas mekanik" (ikatan masyarakat tradisional homogen).',
        },
        {
          passage: 'Sebuah perhelatan olahraga internasional berhasil meningkatkan pendapatan industri perhotelan dan pusat perbelanjaan kelas atas hingga 60%. Akan tetapi, pedagang kaki lima di pinggiran kota melaporkan omzet yang stagnan karena pengalihan arus lalu lintas.',
          question: 'Fenomena tersebut menunjukkan pentingnya kajian sosiologis terhadap ...',
          correct: 'Hubungan antara pertumbuhan ekonomi makro dan pemerataan distribusi manfaat pembangunan.',
          distractors: [
            'Hilangnya seluruh identitas budaya lokal akibat masuknya atlet asing.',
            'Terbentuknya integrasi sosial otomatis setiap kali pendapatan kota meningkat.',
            'Menurunnya minat masyarakat terhadap olahraga tradisional.',
            'Homogenisasi total seluruh lapisan masyarakat perkotaan.',
          ],
          steps: [
            'Teks memperlihatkan kontras jelas: sektor besar/hotel untung besar, sementara pedagang kecil/pinggiran tidak merasakan manfaatnya.',
            'Dalam sosiologi pembangunan, ini menggarisbawahi isu ketimpangan/pemerataan distribusi hasil pertumbuhan ekonomi.',
          ],
          trapNote: 'Pola TO-5 INTEN #23: Fokus pada kontras "pertumbuhan tinggi vs manfaat tidak merata", hindari opsi ekstrem ("hilangnya seluruh budaya", "homogenisasi total").',
        },
      ];
      var b = pick(bank);
      var res = shuffleOptions(b.correct, b.distractors);
      return {
        subtest: 'LIP',
        lipDomain: 'SOSHUM',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN Teks 6 #21–#23 • LIP Soshum (Analisis Sosiologi)',
        passage: b.passage,
        question: b.question,
        options: res.options,
        correctIndex: res.correctIndex,
        steps: b.steps,
        trapNote: b.trapNote,
      };
    },

    function genLIP_Soshum_SastraHumaniora() {
      // Pola TO-5 INTEN LBI Teks 5.1 & 5.2 (#15-#19): Majas/Citraan & Konflik Batin Prosa
      var bank = [
        {
          passage: 'Penggalan puisi:\n"Ada lentera-lentera kecil di lorong ingatan. Selalu menyala, menuntun langkah di malam sepi... Namun kau menyerah, dan seperti piring porselen yang terhempas ke ubin, rencana kita tinggal kepingan."',
          question: 'Majas dominan pada frasa "lentera-lentera kecil di lorong ingatan" serta citraan pada baris "seperti piring porselen yang terhempas ke ubin, rencana kita tinggal kepingan" berturut-turut adalah ...',
          correct: 'Metafora (mengibaratkan kenangan secara langsung sebagai lentera) serta citraan gerak dan penglihatan yang menggambarkan kehancuran harapan.',
          distractors: [
            'Hiperbola (melebih-lebihkan kesedihan) serta citraan pengecapan yang menggambarkan kegetiran.',
            'Ironi (menyindir dengan halus) serta citraan perabaan tentang luka fisik.',
            'Litotes (merendah diri) serta citraan penciuman tentang masa lalu.',
            'Eufemisme serta citraan pendengaran yang menunjukkan kegembiraan.',
          ],
          steps: [
            'Kenangan disebut langsung sebagai "lentera-lentera kecil" tanpa kata pembanding (seperti/bagai) → METAFORA.',
            '"Terhempas ke ubin" (gerak) dan "tinggal kepingan" (penglihatan) memvisualisasikan kehancuran cita-cita bersama secara dramatis.',
          ],
          trapNote: 'Pola TO-5 INTEN #15 & #17: Metafora = perbandingan langsung tanpa kata "seperti/bagai"; Simile = memakai kata "seperti/bagai".',
        },
        {
          passage: 'Penggalan novel:\nDi tangan kiri Rina tergeletak surat penerimaan riset doktoral di luar negeri yang ia perjuangkan lima tahun. Di tangan kanan, pesan kakaknya baru masuk: "Usaha keluarga sedang goyah, Ibu butuh bantuanmu menata keuangan di rumah." Rina terdiam lama, menatap kedua kertas itu bergantian. "Jika aku berangkat, siapa yang menopang Ibu? Namun jika aku tinggal, apakah mimpiku akan terkubur selamanya?"',
          question: 'Tujuan utama penulis menampilkan konflik batin tokoh Rina tersebut adalah ...',
          correct: 'Menegaskan bahwa keputusan besar dalam hidup kerap menuntut pilihan sulit di antara dua nilai yang sama-sama berharga sehingga memicu tekanan batin.',
          distractors: [
            'Menunjukkan bahwa Rina adalah pribadi plin-plan yang tidak berani mengambil keputusan.',
            'Menyatakan bahwa cita-cita akademik jauh lebih penting daripada kondisi keluarga.',
            'Membuktikan bahwa kakak Rina sengaja menghalangi keberhasilan pendidikan adiknya.',
            'Menggambarkan tokoh Rina yang pasif dan tidak memiliki rencana masa depan.',
          ],
          steps: [
            'Analisis dua kutub dilema Rina: tanggung jawab keluarga (berharga) vs cita-cita pendidikan 5 tahun (juga sangat berharga).',
            'Penulis tidak menghakimi Rina sebagai "plin-plan" atau "egois", melainkan menyoroti kompleksitas dilema manusiawi saat dua nilai luhur berbenturan.',
          ],
          trapNote: 'Pola TO-5 INTEN #18 & #19: Hindari opsi yang menghakimi tokoh secara sepihak ("egois", "penakut", "plin-plan") bila teks menggambarkannya penuh pertimbangan!',
        },
      ];
      var b = pick(bank);
      var res = shuffleOptions(b.correct, b.distractors);
      return {
        subtest: 'LIP',
        lipDomain: 'SOSHUM',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN Teks 5.1 & 5.2 #15–#19 • LIP Soshum (Analisis Sastra)',
        passage: b.passage,
        question: b.question,
        options: res.options,
        correctIndex: res.correctIndex,
        steps: b.steps,
        trapNote: b.trapNote,
      };
    },

    // ==================== 6. LITERASI BAHASA INGGRIS (LBE) ====================
    function genLBE_ProgressionAndConcession() {
      // Pola TO-5 INTEN LBE #1-#4: Needle-free medicine (progression of paragraphs + purpose of concession)
      var res = shuffleOptions(
        'Paragraph 2 explains the scientific obstacles in designing needle-free delivery, whereas Paragraph 3 presents clinical proof of its efficacy and extra benefits.',
        [
          'Paragraph 2 argues that traditional injections should be banned, whereas Paragraph 3 proposes nasal sprays as the sole replacement.',
          'Paragraph 2 compares drug prices across countries, whereas Paragraph 3 focuses on why patients fear hospitals.',
          'Paragraph 2 lists reasons oral pills fail in every disease, whereas Paragraph 3 rejects clinical trials.',
          'Paragraph 2 summarizes historical vaccines, whereas Paragraph 3 warns that inhaled insulin is unsafe for children.',
        ]
      );
      return {
        subtest: 'LBE',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN LBE #3 & #4 • Paragraph Progression & Concession',
        passage: 'Paragraph 1: For decades, emergency allergy treatments relied on auto-injectors, yet needle phobia causes many patients to delay care. Newer needle-free options—including nasal sprays and inhalers—are emerging.\n\nParagraph 2: However, converting injectable drugs into needle-free forms is complex. Many active molecules are destroyed by stomach acid or blocked by tightly sealed nasal membranes that slow absorption.\n\nParagraph 3: Despite these hurdles, clinical trials confirm that epinephrine nasal sprays achieve bloodstream levels comparable to injections. Furthermore, inhaled mealtime insulin can act faster than injected insulin and has recently earned approval for pediatric use.\n\nParagraph 4: Still, needle-free does not mean sensation-free, and injections will remain necessary for certain drugs. Even so, expanding alternatives helps needle-phobic patients receive timely care.',
        question: 'Which statement best describes the progression of ideas between Paragraph 2 and Paragraph 3?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Spot transition markers: Paragraph 2 opens with "However, ... is complex" (technical/biological barriers to absorption).',
          'Paragraph 3 opens with "Despite these hurdles, clinical trials confirm..." (evidence of effectiveness + "Furthermore" additional advantage of faster inhaled insulin).',
          'Match the option capturing Challenges (P2) → Clinical Evidence & Extra Benefits (P3).',
        ],
        trapNote: 'Pola TO-5 INTEN LBE #3: Always track discourse markers ("However", "Despite these hurdles", "Furthermore", "Still") — they literally map the structure of the passage!',
      };
    },

    function genLBE_PairedPassagesWater() {
      // Pola TO-5 INTEN LBE Text A & Text B (#6-#10): Problem + Tech Solution Synthesis & Critique
      var res = shuffleOptions(
        'The new technology may expand supply, yet without reducing unnecessary consumption and improving management policies, it fails to address key drivers of scarcity.',
        [
          'Governments should reject all water technologies because desalination always destroys every marine habitat.',
          'Reducing urban water consumption becomes completely unnecessary once desalination plants are built.',
          'Water shortages stem exclusively from a lack of advanced engineering infrastructure.',
          'Investing heavily in desalination guarantees equal and affordable water access for every community.',
        ]
      );
      return {
        subtest: 'LBE',
        sourceId: 'TO5_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-5 Prosus INTEN LBE Text A & B #6–#10 • Paired Passages Synthesis',
        passage: 'Text A:\nRapid urbanization, irrigation-heavy farming, and erratic rainfall are straining limited freshwater reserves worldwide. Over-pumping groundwater lowers water tables and accelerates saltwater intrusion along coastlines. Addressing scarcity demands cutting waste, boosting efficiency, and protecting freshwater ecosystems—not merely hunting for new sources.\n\nText B:\nModern technologies—such as desalination, wastewater recycling, soil-moisture sensors, and pipe leak detectors—can help relieve water stress. However, these systems demand substantial energy, capital, and maintenance, and poorly managed desalination brine can harm marine life. Hence, technology alone cannot resolve the crisis unless paired with responsible usage and sound governance.',
        question: 'A city plans to spend 90% of its water budget on building desalination plants while ignoring conservation rules and pipe-leak repairs. Based on BOTH texts, what is the strongest criticism of this plan?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Synthesize both authors\' shared thesis: Text A says solving scarcity requires more than new sources; Text B concludes "technology alone cannot solve the water crisis".',
          'Applying this to the city\'s 90%-desalination plan: it expands supply slightly but leaves wasteful consumption and distribution leaks unresolved.',
          'Eliminate extreme options ("always destroys", "completely unnecessary", "guarantees equal access").',
        ],
        trapNote: 'Pola HOTS TO-5 INTEN LBE #10: On paired-passage application questions, pick the balanced synthesis supported by BOTH texts rather than an extreme rejection of technology.',
      };
    },

    function genLBE_TableDataReasoning() {
      // Pola TO-5 INTEN LBE #12 & #13: Projected Employment Changes (Growth % vs Absolute Base)
      var aiBase = pick([120000, 150000, 200000]);
      var facBase = pick([600000, 800000, 1000000]);
      var aiPct = 40;
      var facPct = 5;
      var aiGain = Math.round((aiBase * aiPct) / 100);
      var facLoss = Math.round((facBase * facPct) / 100);
      var correct = 'AI specialists increase by ' + aiGain.toLocaleString('en-US') + ', while factory workers decrease by ' + facLoss.toLocaleString('en-US') + '.';
      var res = shuffleOptions(correct, [
        'AI specialists increase by ' + facLoss.toLocaleString('en-US') + ', while factory workers decrease by ' + aiGain.toLocaleString('en-US') + '.',
        'AI specialists increase by ' + Math.round(aiGain / 2).toLocaleString('en-US') + ', while factory workers decrease by ' + facLoss.toLocaleString('en-US') + '.',
        'AI specialists increase by ' + aiGain.toLocaleString('en-US') + ', while factory workers decrease by ' + Math.round(facLoss / 2).toLocaleString('en-US') + '.',
        'AI specialists increase by ' + Math.round(aiGain * 1.5).toLocaleString('en-US') + ', while factory workers decrease by ' + Math.round(facLoss * 1.5).toLocaleString('en-US') + '.',
      ]);
      return {
        subtest: 'LBE',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 Prosus INTEN LBE #13 • Infographic & Quantitative Reading',
        passage: 'Projected 5-Year Workforce Changes (Global Jobs Report):\n• AI & Machine Learning Specialists: +40% (Growth)\n• Information Security Analysts: +31% (Growth)\n• Education Roles: +10% (Growth)\n• Assembly & Factory Workers: -5% (Decline)\n\nNote: Percentage growth alone does not determine which field adds the highest absolute number of jobs without knowing each occupation\'s initial employment base.',
        question: 'Suppose a country initially employs ' + aiBase.toLocaleString('en-US') + ' AI Specialists and ' + facBase.toLocaleString('en-US') + ' Factory Workers. If the projected rates materialize, which outcome matches the table?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Calculate AI Specialists gain: +40% × ' + aiBase.toLocaleString('en-US') + ' = +' + aiGain.toLocaleString('en-US') + '.',
          'Calculate Factory Workers decline: -5% × ' + facBase.toLocaleString('en-US') + ' = -' + facLoss.toLocaleString('en-US') + '.',
          'Match the exact pair of numbers in the answer choices.',
        ],
        trapNote: 'Pola TO-5 INTEN LBE #12–#13: Notice how a small percentage (-5%) of a huge workforce can nearly rival a huge percentage (+40%) of a smaller niche!',
      };
    },

    function genLBE_GrammarClozeAndConditional() {
      // Pola TO-4 INTEN ENG #8-#10 & TO-5 INTEN LBE #17-#19: Future Perfect / Conditional Type 3 / Noun Clause
      var bank = [
        {
          passage: 'Sentence: "To stay competitive, 77% of surveyed employers _____ their workforce reskilling frameworks by the end of 2030."',
          question: 'Which verb form best completes the blank according to standard academic English grammar?',
          correct: 'will have finalized',
          distractors: ['finalize', 'had finalized', 'have finalized', 'were finalizing'],
          steps: [
            'Spot the future deadline marker: "by the end of 2030" ("by + future time").',
            'Actions completed BEFORE a specified point in the future require Future Perfect Tense: will + have + V3 ("will have finalized").',
          ],
          trapNote: 'Pola TO-5 INTEN LBE #17: Time signal "by + [future year]" is the textbook cue for Future Perfect ("will have + V3")!',
        },
        {
          passage: 'Sentence: "If she hadn\'t enabled two-factor authentication, the hacker would have drained her digital wallet."',
          question: 'Which statement accurately expresses the factual meaning of the sentence above?',
          correct: 'Her digital wallet remained safe because she enabled two-factor authentication.',
          distractors: [
            'The hacker successfully stole all the money from her digital wallet.',
            'She forgot to enable two-factor authentication on her account.',
            'She will enable two-factor authentication next week to stop hackers.',
            'Her digital wallet was drained despite two-factor authentication.',
          ],
          steps: [
            'Identify Conditional Sentence Type 3 (Past Unreal): "If + Past Perfect, would have + V3".',
            'Type 3 expresses the OPPOSITE of what actually happened in the past.',
            '"Hadn\'t enabled" → fact: she DID enable it. "Would have drained" → fact: the hacker did NOT drain it (her wallet stayed safe).',
          ],
          trapNote: 'Pola TO-4 INTEN ENG #9: Always flip the polarity (negative ↔ positive) when extracting the real-world fact from Conditional Type 3!',
        },
      ];
      var b = pick(bank);
      var res = shuffleOptions(b.correct, b.distractors);
      return {
        subtest: 'LBE',
        sourceId: 'TO4_INTEN',
        difficulty: 'Dasar',
        referenceTag: 'Ref: TO-4 ENG #9 & TO-5 LBE #17 • Grammar in Context & Conditional Type 3',
        passage: b.passage,
        question: b.question,
        options: res.options,
        correctIndex: res.correctIndex,
        steps: b.steps,
        trapNote: b.trapNote,
      };
    },

    // ==================== 7. PENALARAN MATEMATIKA (PM) ====================
    function genPM_SPLTVKombinasiLinear() {
      // Pola Mega Kompilasi 149 FR PM Bab 2 Teks 2 (Toko Cat):
      // 2K + 3T + 1B = P1  dan  1K + 2B = P2  => jumlahkan: 3K + 3T + 3B = P1 + P2 => 1K + 1T + 1B = (P1 + P2) / 3!
      var K = pick([38000, 42000, 46000]);
      var T = pick([64000, 72000, 78000]);
      var B = pick([28000, 32000, 36000]);
      var P1 = 2 * K + 3 * T + 1 * B;
      var P2 = 1 * K + 2 * B;
      var sumOneEach = K + T + B; // exact === (P1 + P2) / 3!
      var res = shuffleOptions(formatRp(sumOneEach), [
        formatRp(sumOneEach - 6000),
        formatRp(sumOneEach + 6000),
        formatRp(sumOneEach + 12000),
        formatRp(sumOneEach - 12000),
      ]);
      return {
        subtest: 'PM',
        sourceId: 'FR_PM_149',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: Mega Kompilasi 149 FR PM Bab 2 #4 • Trik Kombinasi Linear SPLTV',
        passage: 'Di sebuah toko bangunan, harga jual 2 kaleng cat kayu, 3 kaleng cat tembok, dan 1 kaleng cat besi adalah ' + formatRp(P1) + '. Sementara itu, harga 1 kaleng cat kayu dan 2 kaleng cat besi adalah ' + formatRp(P2) + '.',
        question: 'Jika Pak Rendra membeli 1 kaleng cat kayu, 1 kaleng cat tembok, dan 1 kaleng cat besi di toko tersebut, total yang harus ia bayar adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Tulis dua persamaan dengan 3 variabel (K, T, B):\n  (1) 2K + 3T + B = ' + P1.toLocaleString('id-ID') + '\n  (2) K + 2B = ' + P2.toLocaleString('id-ID'),
          'JANGAN mencari K, T, B satu per satu (tidak cukup persamaan!). Gunakan trik Kombinasi Linear: JUMLAHKAN (1) + (2)!',
          '3K + 3T + 3B = ' + P1.toLocaleString('id-ID') + ' + ' + P2.toLocaleString('id-ID') + ' = ' + (P1 + P2).toLocaleString('id-ID') + '.',
          'Bagi kedua ruas dengan 3 → K + T + B = ' + formatRp(sumOneEach) + '.',
        ],
        trapNote: 'Pola emas FR PM Bab 2 #4: Jika hanya ada 2 persamaan untuk 3 variabel, target soal SELALU bisa dibentuk dari kombinasi penjumlahan/pengurangan m·P₁ + n·P₂!',
      };
    },

    function genPM_KombinatorikaPengurus() {
      // Pola TO-4 INTEN MAT #1 & Mega Kompilasi 149 FR PM Bab 3 & Bab 9:
      // N orang (termasuk X dan Y), pilih 3 jabatan berbeda (Ketua, Sekretaris, Bendahara), X dan Y tidak boleh terpilih bersamaan!
      // Total = P(N, 3) = N*(N-1)*(N-2)
      // X dan Y keduanya terpilih: pilih 1 orang lagi dari (N-2) orang -> (N-2), lalu susun 3 orang ke 3 jabatan -> 3! = 6. Jadi = 6*(N-2).
      // Valid = N*(N-1)*(N-2) - 6*(N-2).
      var N = pick([6, 7, 8]);
      var total = N * (N - 1) * (N - 2);
      var both = 6 * (N - 2);
      var ans = total - both;
      var res = shuffleOptions(String(ans), [
        String(total),
        String(total - 2 * (N - 2)),
        String(ans - 15),
        String(ans + 15),
      ]);
      return {
        subtest: 'PM',
        sourceId: 'TO4_INTEN',
        difficulty: 'HOTS',
        referenceTag: 'Ref: TO-4 Prosus INTEN MAT #1 & 149 FR PM Bab 9 • Permutasi & Komplemen',
        passage: 'Sebanyak ' + N + ' anggota komunitas (dua di antaranya adalah X dan Y) akan memilih pengurus inti yang terdiri atas 1 ketua, 1 sekretaris, dan 1 bendahara (jabatan berbeda, tanpa rangkap jabatan).',
        question: 'Jika X dan Y TIDAK BOLEH terpilih secara bersamaan sebagai pengurus inti, banyaknya susunan pengurus yang dapat dibentuk adalah ...',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Gunakan prinsip Komplemen: Banyak cara = Total tanpa syarat − Banyak cara X dan Y terpilih bersamaan.',
          'Total tanpa syarat (Permutasi 3 jabatan dari ' + N + ' orang): P(' + N + ', 3) = ' + N + ' × ' + (N - 1) + ' × ' + (N - 2) + ' = ' + total + '.',
          'Kejadian lawan (X dan Y KEDUANYA terpilih): pilih 1 orang tambahan dari ' + (N - 2) + ' sisa orang = ' + (N - 2) + ' cara, lalu susun 3 orang ke 3 jabatan berbeda = 3! = 6 cara → ' + (N - 2) + ' × 6 = ' + both + '.',
          'Banyak susunan valid = ' + total + ' - ' + both + ' = ' + ans + ' susunan.',
        ],
        trapNote: 'Pola TO-4 MAT #1 & FR PM Bab 9: Jabatan bertingkat (Ketua ≠ Sekretaris ≠ Bendahara) memakai PERMUTASI (× 3!), bukan sekadar kombinasi!',
      };
    },

    function genPM_FraktalSierpinski() {
      // Pola Mega Kompilasi 149 FR PM Bab 4 #19–#20 (Karpet Sierpinski) & TO-5 PM Teks 1 (Fraktal Segitiga)
      var mode = pick(['sierpinski', 'triangle']);
      if (mode === 'sierpinski') {
        var kLow = pick([2, 3]);
        var diffStep = pick([2, 3]);
        var kHigh = kLow + diffStep;
        var num = Math.pow(8, diffStep);
        var den = Math.pow(9, diffStep);
        var correct = num + ' : ' + den;
        var res = shuffleOptions(correct, [
          Math.pow(8, diffStep - 1) + ' : ' + Math.pow(9, diffStep - 1),
          '8 : 9',
          Math.pow(2, diffStep) + ' : ' + Math.pow(3, diffStep),
          Math.pow(7, diffStep) + ' : ' + Math.pow(9, diffStep),
        ]);
        return {
          subtest: 'PM',
          sourceId: 'FR_PM_149',
          difficulty: 'Standar UTBK',
          referenceTag: 'Ref: Mega Kompilasi 149 FR PM Bab 4 #20 • Barisan Geometri Fraktal Sierpinski',
          passage: 'Sebuah studio desain membuat karpet fraktal berpola Karpet Sierpinski. Pada pola awal (K₁), karpet berbentuk persegi utuh berluas 81 m². Pada pola berikutnya (K₂), persegi dibagi menjadi 9 sub-persegi sama besar dan 1 bagian tengah dikosongkan sehingga menyisakan 8/9 bagian berwarna. Proses rekursif ini berlanjut pada tiap sub-persegi tersisa (K₃, K₄, ..., Kₙ).',
          question: 'Perbandingan luas bagian yang berwarna pada pola ke-' + kHigh + ' (K' + kHigh + ') terhadap pola ke-' + kLow + ' (K' + kLow + ') adalah ...',
          options: res.options,
          correctIndex: res.correctIndex,
          steps: [
            'Setiap naik 1 tahap, luas bagian berwarna dikalikan rasio r = 8/9 → Lₙ = L₁ · (8/9)^(n-1).',
            'Maka rasio L(' + kHigh + ') / L(' + kLow + ') = (8/9)^(' + kHigh + ' - ' + kLow + ') = (8/9)^' + diffStep + '.',
            'Hitung pangkat: 8^' + diffStep + ' : 9^' + diffStep + ' = ' + correct + '.',
          ],
          trapNote: 'Pola khas FR PM Bab 4 #20: Tidak perlu menghitung luas L₁ (81 m²) karena luas awal saling mencoret dalam perbandingan Lₘ / Lₖ = r^(m-k)!',
        };
      } else {
        // TO-5 PM Teks 1: Persegi S x S, T1 kaki S (luas S^2/2), T2 kaki S/2 (luas S^2/8), sisa setelah T1 dan T2
        var S = pick([40, 60, 80]);
        var totalArea = S * S;
        var areaT1 = (S * S) / 2;
        var areaT2 = ((S / 2) * (S / 2)) / 2;
        var remArea = totalArea - areaT1 - areaT2;
        var res2 = shuffleOptions(remArea + ' cm²', [
          (totalArea - areaT1) + ' cm²',
          (areaT1 + areaT2) + ' cm²',
          (remArea - 100) + ' cm²',
          (areaT2 * 2) + ' cm²',
        ]);
        return {
          subtest: 'PM',
          sourceId: 'TO5_INTEN',
          difficulty: 'Dasar',
          referenceTag: 'Ref: TO-5 Prosus INTEN PM Teks 1 #2 • Fraktal Segitiga Siku-Siku Rekursif',
          passage: 'Sebuah lahan miniatur berbentuk persegi berukuran ' + S + ' cm × ' + S + ' cm diisi taman segitiga siku-siku sama kaki secara rekursif. Segitiga pertama (T₁) memiliki panjang kaki ' + S + ' cm (menempati setengah persegi). Segitiga kedua (T₂) dibuat di area sisa dengan panjang kaki setengah dari kaki T₁ (' + (S / 2) + ' cm), dan seterusnya.',
          question: 'Jika area T₁ dan T₂ ditanami rumput, berapakah luas SISA lahan persegi yang belum terpakai?',
          options: res2.options,
          correctIndex: res2.correctIndex,
          steps: [
            'Luas total persegi = ' + S + ' × ' + S + ' = ' + totalArea + ' cm².',
            'Luas T₁ = ½ × ' + S + ' × ' + S + ' = ' + areaT1 + ' cm².',
            'Luas T₂ = ½ × ' + (S / 2) + ' × ' + (S / 2) + ' = ' + areaT2 + ' cm².',
            'Luas sisa lahan = ' + totalArea + ' - (' + areaT1 + ' + ' + areaT2 + ') = ' + remArea + ' cm².',
          ],
          trapNote: 'Pola TO-5 PM Teks 1 #2: Setiap panjang kaki mengecil ½ kali, maka LUAS segitiga mengecil menjadi (½)² = ¼ kali luas segitiga sebelumnya!',
        };
      }
    },

    function genPM_ParabolaDurasi() {
      // Pola Mega Kompilasi 149 FR PM Bab 6 #20–#21 (Pistol Suar) & TO-5 PM Teks 2:
      // h(t) = k(t - tp)^2 + p. At t=0: h(0) = h0; max height = p at t = tp.
      // Choose clean integers: tp = 4, k = -0.5, p = 10.5 => h(0) = -0.5(16)+10.5 = 2.5.
      // Ask duration for h(t) >= Hmin where p - Hmin = 0.5 * c^2 => choose c = 2 or 3!
      var tp = pick([4, 5]);
      var c = pick([2, 3]); // half-duration -> total duration = 2c!
      var kAbs = 0.5;
      var h0 = pick([2, 3]);
      var pMax = h0 + kAbs * tp * tp; // since h(0) = -0.5*tp^2 + pMax = h0
      var hMin = pMax - kAbs * c * c;
      var dur = 2 * c;
      var res = shuffleOptions(dur + ' detik', [
        (tp + c) + ' detik',
        c + ' detik',
        (tp - c) + ' detik',
        (dur + 2) + ' detik',
      ]);
      return {
        subtest: 'PM',
        sourceId: 'FR_PM_149',
        difficulty: 'HOTS',
        referenceTag: 'Ref: Mega Kompilasi 149 FR PM Bab 6 #20–#21 • Fungsi Kuadrat & Durasi Parabola',
        passage: 'Seorang petugas penyelamat menembakkan pistol suar (flare gun) dengan model ketinggian h(t) = k(t - ' + tp + ')² + p (dalam meter, t dalam detik). Saat baru ditembakkan (t = 0), suar berada di ketinggian ' + h0 + ' meter, dan mencapai titik puncak pada ketinggian ' + pMax + ' meter.',
        question: 'Jika suar hanya terlihat jelas oleh tim penyelamat saat ketinggiannya minimal ' + hMin + ' meter, berapakah TOTAL DURASI waktu suar tersebut terlihat?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Dari bentuk puncak h(t) = k(t - ' + tp + ')² + p, tinggi maksimum adalah p = ' + pMax + ' pada t = ' + tp + '.',
          'Cari k menggunakan h(0) = ' + h0 + ': k(0 - ' + tp + ')² + ' + pMax + ' = ' + h0 + ' → ' + (tp * tp) + 'k = -' + (pMax - h0) + ' → k = -0,5.',
          'Syarat terlihat: -0,5(t - ' + tp + ')² + ' + pMax + ' ≥ ' + hMin + ' → (t - ' + tp + ')² ≤ ' + (c * c) + '.',
          'Diperoleh interval ' + (tp - c) + ' ≤ t ≤ ' + (tp + c) + '. Total durasi Δt = t₂ - t₁ = ' + (tp + c) + ' - ' + (tp - c) + ' = ' + dur + ' detik!',
        ],
        trapNote: 'Jebakan Klasik #1 PM (FR Bab 6): Durasi adalah Δt = t₂ - t₁ = 2c (' + dur + ' detik), BUKAN titik akhir t₂ (' + (tp + c) + ' detik) maupun separuhnya c (' + c + ' detik)!',
      };
    },

    function genPM_TrapesiumHarmonik() {
      // Pola Mega Kompilasi 149 FR PM Bab 6 #10: Garis melalui titik potong diagonal sejajar alas a, b -> L_P = 2ab/(a+b)
      var pairs = [
        [30, 60, 40],   // 2*30*60/90 = 40
        [20, 60, 30],   // 2*20*60/80 = 30
        [30, 50, 37.5], // 2*30*50/80 = 37.5 (exact FR Bab 6!)
        [40, 60, 48],   // 2*40*60/100 = 48
      ];
      var pr = pick(pairs);
      var a = pr[0], b = pr[1], ans = pr[2];
      var avgTrap = (a + b) / 2;
      var ansText = String(ans).replace('.', ',') + ' m';
      var res = shuffleOptions(ansText, [
        String(avgTrap).replace('.', ',') + ' m',
        String(ans + 2.5).replace('.', ',') + ' m',
        String(ans - 2.5).replace('.', ',') + ' m',
        String(a + 5) + ' m',
      ]);
      return {
        subtest: 'PM',
        sourceId: 'FR_PM_149',
        difficulty: 'HOTS',
        referenceTag: 'Ref: Mega Kompilasi 149 FR PM Bab 6 #10 • Kesebangunan Trapesium (Rata-Rata Harmonik)',
        passage: 'Sebidang tanah berbentuk trapesium ACDE memiliki sepasang sisi sejajar AC = ' + a + ' meter dan ED = ' + b + ' meter. Kedua diagonal AD dan CE berpotongan di titik P. Pengembang akan membangun jalan lurus melalui titik P yang sejajar dengan sisi AC dan ED.',
        question: 'Berapakah panjang jalan lurus yang melalui titik P tersebut?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Gunakan rumus kilat Kesebangunan Trapesium untuk ruas garis sejajar alas yang melalui titik potong diagonal P:',
          'L_P = (2 · a · b) / (a + b) (Rata-rata Harmonik dari kedua sisi sejajar).',
          'Substitusi a = ' + a + ' dan b = ' + b + ': L_P = (2 × ' + a + ' × ' + b + ') / (' + a + ' + ' + b + ') = ' + (2 * a * b) + ' / ' + (a + b) + ' = ' + ansText + '.',
        ],
        trapNote: 'Pola HOTS FR PM Bab 6 #10: Jangan keliru memakai rata-rata aritmetika (a+b)/2 = ' + avgTrap + ' m! Rumus (a+b)/2 hanya berlaku untuk garis tengah, bukan garis melalui titik potong diagonal!',
      };
    },

    function genPM_AngsuranBungaTunggal() {
      // Pola Mega Kompilasi 149 FR PM Bab 2 #9 & Bab 6 #3:
      // Harga label H, DP 20% dari H -> sisa utang = 0.8H, bunga tunggal 12% per tahun, tenor 12 bulan -> angsuran per bulan
      var H = pick([10000000, 12000000, 15000000]);
      var dpPct = 20;
      var ratePct = pick([12, 15]);
      var sisa = H * (1 - dpPct / 100);
      var bunga = (sisa * ratePct) / 100; // 1 tahun = 12 bulan
      var totalBayar = sisa + bunga;
      var monthly = totalBayar / 12;
      var trapNoDP = (H * (1 + ratePct / 100)) / 12;
      var trapNoInt = sisa / 12;
      var res = shuffleOptions(formatRp(monthly), [
        formatRp(trapNoInt),
        formatRp(trapNoDP),
        formatRp(monthly + 40000),
        formatRp(monthly - 30000),
      ]);
      return {
        subtest: 'PM',
        sourceId: 'FR_PM_149',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: Mega Kompilasi 149 FR PM Bab 6 #3 • Aritmetika Sosial Bunga Tunggal',
        passage: 'Sebuah toko elektronik menjual laptop flagship dengan harga label ' + formatRp(H) + '. Untuk pembelian secara kredit, konsumen wajib membayar uang muka (DP) minimal ' + dpPct + '% dari harga label, dan sisa utangnya dikenakan bunga tunggal ' + ratePct + '% per tahun.',
        question: 'Jika pembeli memilih uang muka minimal dengan tenor cicilan 1 tahun (12 bulan sama besar), berapakah besar angsuran per bulannya?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Hitung DP = ' + dpPct + '% × ' + formatRp(H) + ' = ' + formatRp(H - sisa) + '.',
          'Sisa utang pokok = ' + formatRp(H) + ' - ' + formatRp(H - sisa) + ' = ' + formatRp(sisa) + '.',
          'Bunga tunggal 1 tahun = ' + ratePct + '% × ' + formatRp(sisa) + ' = ' + formatRp(bunga) + '.',
          'Total cicilan 12 bulan = ' + formatRp(totalBayar) + ' → per bulan = ' + formatRp(totalBayar) + ' ÷ 12 = ' + formatRp(monthly) + '.',
        ],
        trapNote: 'Pola FR PM Bab 6 #3: Bunga dihitung dari SISA UTANG setelah dikurangi uang muka (DP), bukan dari harga label utuh!',
      };
    },

    function genPM_Eksperimen2Bola() {
      // Pola Mega Kompilasi 149 FR PM Bab 6 #5–#8 & TO-5 PM Teks 3 (#9–#12):
      // 15 Biru, 10 Merah (atau 12 Biru, 8 Merah) -> ambil 2 sekaligus -> Peluang beda warna & Frekuensi Harapan
      var blue = pick([15, 12]);
      var red = blue === 15 ? 10 : 8;
      var total = blue + red;
      // C(total, 2) = total*(total-1)/2
      var cTotal = (total * (total - 1)) / 2;
      var diffWays = blue * red;
      var sameBlue = (blue * (blue - 1)) / 2;
      var sameRed = (red * (red - 1)) / 2;
      var pDiff = fracStr(diffWays, cTotal);
      var trials = 120;
      var fhDiff = Math.round((diffWays / cTotal) * trials);
      var ratioBM = fracStr(sameBlue, sameRed).replace('/', ' : ');

      var res = shuffleOptions(
        'Peluang 1 biru & 1 merah = ' + pDiff + ', dan rasio peluang keduanya biru terhadap keduanya merah adalah ' + ratioBM + '.',
        [
          'Peluang 1 biru & 1 merah = ' + fracStr(sameBlue, cTotal) + ', dan rasio peluang keduanya biru terhadap keduanya merah adalah ' + blue + ' : ' + red + '.',
          'Peluang 1 biru & 1 merah = ' + pDiff + ', dan rasio peluang keduanya biru terhadap keduanya merah adalah ' + blue + ' : ' + red + '.',
          'Peluang 1 biru & 1 merah = ' + fracStr(sameBlue + sameRed, cTotal) + ', dan rasio keduanya biru terhadap merah adalah ' + ratioBM + '.',
          'Frekuensi harapan terambil 1 biru & 1 merah dari ' + trials + ' percobaan adalah ' + (fhDiff - 18) + ' kali.',
        ]
      );
      return {
        subtest: 'PM',
        sourceId: 'TO5_INTEN',
        difficulty: 'Standar UTBK',
        referenceTag: 'Ref: TO-5 PM Teks 3 #9–#12 & 149 FR PM Bab 6 #5–#8 • Peluang Pengambilan 2 Bola',
        passage: 'Di dalam sebuah kotak tertutup terdapat ' + blue + ' bola biru dan ' + red + ' bola merah yang berukuran dan bermassa identik. Dilakukan eksperimen pengambilan 2 bola sekaligus secara acak dari kotak tersebut.',
        question: 'Berdasarkan eksperimen tersebut, pernyataan manakah yang BENAR?',
        options: res.options,
        correctIndex: res.correctIndex,
        steps: [
          'Ruang sampel C(' + total + ', 2) = (' + total + ' × ' + (total - 1) + ')/2 = ' + cTotal + '.',
          'Peluang tepat 1 biru & 1 merah = (' + blue + ' × ' + red + ') / ' + cTotal + ' = ' + diffWays + '/' + cTotal + ' = ' + pDiff + '.',
          'Peluang keduanya biru : keduanya merah = C(' + blue + ', 2) : C(' + red + ', 2) = ' + sameBlue + ' : ' + sameRed + ' = ' + ratioBM + '.',
        ],
        trapNote: 'Pola TO-5 PM #12 & FR PM Bab 6 #8: Rasio peluang keduanya biru vs keduanya merah adalah C(B,2) : C(M,2) = ' + ratioBM + ', BUKAN sekadar B : M (' + blue + ' : ' + red + ')!',
      };
    },

    function genPM_BarisanBertingkatDanStarsBars() {
      // Pola TO-5 PM Teks 5 (#17-#18): Baris 1=2, Baris 2=3, Baris 3=5, Baris 4=8, ... (+1, +2, +3, ...) -> K_n = n(n-1)/2 + 2
      var mode = pick(['bertingkat', 'starsbars']);
      if (mode === 'bertingkat') {
        var base = pick([2, 3, 4]);
        // K_n = base + n(n-1)/2 -> n=1: base, n=2: base+1, n=3: base+3, n=4: base+6
        var nAsk = pick([7, 8, 9]);
        var ans = base + (nAsk * (nAsk - 1)) / 2;
        var res = shuffleOptions(ans + ' buah', [
          (ans - nAsk + 1) + ' buah',
          (ans + nAsk) + ' buah',
          (base + nAsk * 2) + ' buah',
          (ans - 3) + ' buah',
        ]);
        return {
          subtest: 'PM',
          sourceId: 'TO5_INTEN',
          difficulty: 'Standar UTBK',
          referenceTag: 'Ref: TO-5 Prosus INTEN PM Teks 5 #17–#19 • Barisan Aritmetika Bertingkat',
          passage: 'Sebuah papan pajangan memiliki 10 baris gantungan koleksi pin. Baris ke-1 berisi ' + base + ' pin, baris ke-2 berisi ' + (base + 1) + ' pin, baris ke-3 berisi ' + (base + 3) + ' pin, baris ke-4 berisi ' + (base + 6) + ' pin, dan seterusnya mengikuti pola penambahan yang sama.',
          question: 'Berapakah banyak koleksi pin pada baris ke-' + nAsk + '?',
          options: res.options,
          correctIndex: res.correctIndex,
          steps: [
            'Amati beda tingkat 1: +1, +2, +3, ... (beda tingkat 2 konstan c = 1).',
            'Rumus umum barisan aritmetika bertingkat: Kₙ = ' + base + ' + (1 + 2 + ... + (n - 1)) = ' + base + ' + n(n - 1)/2.',
            'Substitusi n = ' + nAsk + ': K(' + nAsk + ') = ' + base + ' + (' + nAsk + ' × ' + (nAsk - 1) + ')/2 = ' + base + ' + ' + ((nAsk * (nAsk - 1)) / 2) + ' = ' + ans + ' buah.',
          ],
          trapNote: 'Pola TO-5 PM Teks 5: Cek rumus cepat pada n = 1, 2, 3, 4 untuk memastikan tidak salah tanda (n²/2 − n/2 + ' + base + ')!',
        };
      } else {
        // Pola Mega Kompilasi 149 FR PM Bab 8 #8: Stars & Bars — memilih r tangkai dari n jenis warna dengan pengulangan
        var nTypes = pick([4, 5]);
        var rPick = pick([3, 4]);
        // C(n + r - 1, r)
        function comb(n, r) {
          var num = 1, den = 1;
          for (var i = 0; i < r; i++) { num *= (n - i); den *= (i + 1); }
          return Math.round(num / den);
        }
        var ans = comb(nTypes + rPick - 1, rPick);
        var trapNoRep = comb(nTypes, Math.min(nTypes, rPick));
        var res2 = shuffleOptions(ans + ' kombinasi', [
          trapNoRep + ' kombinasi',
          Math.pow(nTypes, rPick) + ' kombinasi',
          (nTypes * rPick) + ' kombinasi',
          (ans + 10) + ' kombinasi',
        ]);
        return {
          subtest: 'PM',
          sourceId: 'FR_PM_149',
          difficulty: 'HOTS',
          referenceTag: 'Ref: Mega Kompilasi 149 FR PM Bab 8 #8 • Kombinasi Berulang (Stars & Bars)',
          passage: 'Seorang penjual bunga memiliki stok bunga Gerbera dalam ' + nTypes + ' pilihan warna berbeda dengan persediaan sangat banyak. Seorang pelanggan ingin membeli ' + rPick + ' tangkai untuk dirangkai menjadi satu buket (boleh memilih warna yang sama lebih dari satu kali, urutan tidak diperhatikan).',
          question: 'Berapa banyak kombinasi warna berbeda yang dapat dipilih pelanggan tersebut?',
          options: res2.options,
          correctIndex: res2.correctIndex,
          steps: [
            'Karena urutan tidak penting dan pengulangan warna DIPERBOLEHKAN, gunakan rumus Kombinasi dengan Pengulangan (Stars & Bars):',
            'Banyak cara = C(n + r - 1, r) dengan n = ' + nTypes + ' jenis warna dan r = ' + rPick + ' tangkai.',
            'Hitung C(' + (nTypes + rPick - 1) + ', ' + rPick + ') = ' + ans + ' kombinasi.',
          ],
          trapNote: 'Pola HOTS FR PM Bab 8 #8: Jangan memakai C(' + nTypes + ',' + rPick + ') = ' + trapNoRep + ' (itu tanpa pengulangan) maupun ' + nTypes + '^' + rPick + ' (itu memperhatikan urutan)!',
        };
      }
    },
  ];

  // Generate a quiz session filtered by subtest, LIP domain (ALL|SAINTEK|SOSHUM), PDF source, count, and difficulty
  UTBK.generatePracticeSession = function (options) {
    var subtestFilter = (options && options.subtest) || 'ALL';
    var lipDomainFilter = (options && options.lipDomain) || 'ALL'; // 'ALL' | 'SAINTEK' | 'SOSHUM'
    var sourceFilter = (options && options.sourceId) || 'ALL';
    var difficultyFilter = (options && options.difficulty) || 'ALL';
    var count = Math.max(1, Math.min(20, Number((options && options.count) || 5)));

    function buildPool(relaxDiff, relaxSource) {
      var rawPool = [];
      var loops = subtestFilter === 'ALL' ? 2 : 6;
      for (var l = 0; l < loops; l++) {
        for (var i = 0; i < GENERATORS.length; i++) {
          var q = GENERATORS[i]();
          q.id = UTBK.uid('q');
          var matchSub = subtestFilter === 'ALL' || q.subtest === subtestFilter;
          var matchLip = q.subtest !== 'LIP' || lipDomainFilter === 'ALL' || q.lipDomain === lipDomainFilter;
          var matchSrc = relaxSource || sourceFilter === 'ALL' || q.sourceId === sourceFilter;
          var matchDiff = relaxDiff || difficultyFilter === 'ALL' || q.difficulty === difficultyFilter;
          if (matchSub && matchLip && matchSrc && matchDiff) {
            rawPool.push(q);
          }
        }
      }
      return rawPool;
    }

    var pool = buildPool(false, false);
    if (pool.length < count) pool = pool.concat(buildPool(true, false));
    if (pool.length < count) pool = pool.concat(buildPool(true, true));

    // Shuffle pool
    for (var s = pool.length - 1; s > 0; s--) {
      var r = Math.floor(Math.random() * (s + 1));
      var tmp = pool[s];
      pool[s] = pool[r];
      pool[r] = tmp;
    }

    // Deduplicate identical prompts
    var seen = {};
    var unique = [];
    for (var u = 0; u < pool.length; u++) {
      var key = pool[u].question + '||' + (pool[u].passage || '');
      if (!seen[key]) {
        seen[key] = true;
        unique.push(pool[u]);
      }
    }

    // Special 50:50 balanced selection when user specifically practices LIP Campuran (Saintek + Soshum)
    if (subtestFilter === 'LIP' && lipDomainFilter === 'ALL') {
      var saintek = unique.filter(function (q) { return q.lipDomain === 'SAINTEK'; });
      var soshum = unique.filter(function (q) { return q.lipDomain === 'SOSHUM'; });
      var balanced = [];
      var maxLen = Math.max(saintek.length, soshum.length);
      for (var b = 0; b < maxLen && balanced.length < count; b++) {
        if (saintek[b] && balanced.length < count) balanced.push(saintek[b]);
        if (soshum[b] && balanced.length < count) balanced.push(soshum[b]);
      }
      return balanced.slice(0, count);
    }

    return unique.slice(0, count);
  };

  // Ready-to-copy External AI Prompt anchored directly on the 4 PDF patterns & LIP Saintek/Soshum split
  UTBK.buildAIPrompt = function (opts) {
    var subCode = (opts && opts.subtest) || 'ALL';
    var lipDomain = (opts && opts.lipDomain) || 'ALL';
    var count = (opts && opts.count) || 5;
    var diff = (opts && opts.difficulty && opts.difficulty !== 'ALL') ? opts.difficulty : 'Standar UTBK hingga HOTS';
    var refText = (opts && opts.referenceQuestion && opts.referenceQuestion.trim()) || '';

    var subInfo = subCode === 'ALL'
      ? 'Campuran 7 Subtes Resmi UTBK-SNBT (PU, PPU, PBM, PK, LIP — dibagi 50% Saintek & 50% Soshum, LBE, dan PM)'
      : subCode === 'LIP'
      ? 'LIP — Literasi Ilmu Pengetahuan (' + (lipDomain === 'SAINTEK' ? 'Khusus Bidang SAINTEK: Fisika, Kimia, Biologi, Geologi berbasis teks & data' : lipDomain === 'SOSHUM' ? 'Khusus Bidang SOSHUM: Sejarah, Ekonomi Makro, Sosiologi, Analisis Teks Humaniora' : 'Dibagi seimbang 50% SAINTEK & 50% SOSHUM') + ')'
      : subCode + ' — ' + (UTBK.SUBTEST_MAP[subCode] ? UTBK.SUBTEST_MAP[subCode].name : subCode);

    var lines = [
      'Bertindaklah sebagai pembuat soal resmi UTBK-SNBT Indonesia yang ahli, akurat, dan mengikuti pola asli TO Prosus INTEN (TO-4 & TO-5), Try Out PK Pahamify, serta 149 Soal FR Penalaran Matematika SNBT 2026.',
      '',
      'TUGAS:',
      '1. Buatkan ' + count + ' soal BARU untuk subtes: ' + subInfo + ' dengan tingkat kesulitan: ' + diff + '.',
      '2. WAJIB ikuti gaya format soal asli pada 4 PDF referensi:',
      '   - PU: evaluasi kualitas simpulan (Pasti Benar/Mungkin Benar/Pasti Salah), Modus Tollens + De Morgan, memperlemah/asumsi argumen, persentase bertingkat, deret operasi berganti.',
      '   - PPU: Bahasa Panda (bahasa buatan aktif→pasif), keparalelan verba, makna pe-an, hipernim/analogi, pemisahan 2 paragraf padu.',
      '   - PBM: perbaikan kalimat efektif + EYD V (hilangkan preposisi awal subjek, ejaan baku, angka), konjungsi korelatif, bebas pleonasme, urutan 5 kalimat padu.',
      '   - PK: penelusuran flowchart percabangan, perbandingan P vs Q, kecukupan data (1) & (2), evaluasi 4 pernyataan (1)(2)(3)(4), teorema Vieta, program linear.',
      '   - LIP: dibagi 2 rumpun — SAINTEK (Fisika kapasitor/Lorentz/gelombang, Kimia entalpi/katalis/bioetanol, Biologi DNA/fotosintesis) & SOSHUM (Sejarah ekonomi, Neraca perdagangan, Sosiologi globalisasi/alienasi, analisis teks sastra).',
      '   - LBE: paragraph progression, concession purpose, paired passages (Text A & Text B), quantitative table/infographic reasoning, grammar cloze.',
      '   - PM: kombinasi linear SPLTV, Restricted-First Rule & komplemen, fraktal geometri (Karpet Sierpinski / segitiga rekursif), durasi parabola Δt = 2c, trapesium harmonik 2ab/(a+b), Stars & Bars, bunga tunggal.',
      '3. Modifikasi konteks, cerita, objek, dan angka agar tidak menyalin mentah, namun pertahankan alur logika & jebakan khas UTBK.',
    ];

    if (refText) {
      lines.push('4. Gunakan soal referensi berikut sebagai pola utama:');
      lines.push('"""');
      lines.push(refText);
      lines.push('"""');
    }

    lines.push('');
    lines.push('FORMAT OUTPUT (JSON agar dapat langsung diimpor ke UTBK Tracker):');
    lines.push('```json');
    lines.push('[');
    lines.push('  {');
    lines.push('    "subtest": "' + (subCode === 'ALL' ? 'LIP' : subCode) + '",');
    if (subCode === 'LIP' || subCode === 'ALL') {
      lines.push('    "lipDomain": "' + (lipDomain === 'SOSHUM' ? 'SOSHUM' : 'SAINTEK') + '",');
    }
    lines.push('    "difficulty": "' + (diff === 'Standar UTBK hingga HOTS' ? 'HOTS' : diff) + '",');
    lines.push('    "referenceTag": "Ref: Pola TO-5 INTEN / 149 FR PM • [Topik] • Konteks Dimodifikasi",');
    lines.push('    "passage": "Teks stimulus / data jika ada (atau null)",');
    lines.push('    "question": "Pertanyaan lengkap...",');
    lines.push('    "options": ["Opsi A", "Opsi B", "Opsi C", "Opsi D", "Opsi E"],');
    lines.push('    "correctIndex": 0,');
    lines.push('    "steps": ["Langkah 1...", "Langkah 2...", "Kesimpulan..."],');
    lines.push('    "trapNote": "Penjelasan jebakan khas UTBK pada soal ini."');
    lines.push('  }');
    lines.push(']');
    lines.push('```');
    lines.push('Verifikasi semua perhitungan & logika 100% akurat sebelum menjawab.');

    return lines.join('\n');
  };

  UTBK.parseCustomAIQuestions = function (rawText) {
    try {
      var cleaned = String(rawText || '').trim();
      var fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
      if (fenceMatch && fenceMatch[1]) cleaned = fenceMatch[1].trim();
      var arr = JSON.parse(cleaned);
      if (!Array.isArray(arr)) arr = [arr];
      var valid = [];
      for (var i = 0; i < arr.length; i++) {
        var item = arr[i];
        if (!item || !item.question || !Array.isArray(item.options) || item.options.length < 2) continue;
        var code = UTBK.SUBTEST_MAP[item.subtest] ? item.subtest : 'PU';
        var ci = Number(item.correctIndex);
        if (isNaN(ci) || ci < 0 || ci >= item.options.length) ci = 0;
        valid.push({
          id: UTBK.uid('imp'),
          subtest: code,
          lipDomain: code === 'LIP' ? (item.lipDomain === 'SOSHUM' ? 'SOSHUM' : 'SAINTEK') : null,
          sourceId: item.sourceId || 'CUSTOM',
          difficulty: item.difficulty || 'Standar UTBK',
          referenceTag: item.referenceTag || 'Impor Soal Referensi AI • Pola 4 PDF',
          passage: item.passage || null,
          question: String(item.question),
          options: item.options.map(String),
          correctIndex: ci,
          steps: Array.isArray(item.steps) && item.steps.length ? item.steps.map(String) : ['Periksa kembali konsep utama dan eliminasi pilihan pengecoh.'],
          trapNote: item.trapNote || 'Perhatikan kata kunci pertanyaan agar tidak terkecoh distraktor.',
        });
      }
      if (!valid.length) {
        return { ok: false, error: 'Tidak ada soal valid yang ditemukan. Pastikan format JSON memiliki question dan options.' };
      }
      return { ok: true, questions: valid };
    } catch (e) {
      return { ok: false, error: 'Format JSON belum valid. Salin blok JSON dari AI atau gunakan tombol "Salin Prompt AI".' };
    }
  };
})(window.UTBK);
