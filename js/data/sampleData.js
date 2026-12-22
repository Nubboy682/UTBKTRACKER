// Optional Sample Tryout & Error Log Dataset (loaded ONLY when user clicks "Muat Data Contoh")
(function (UTBK) {
  UTBK.getSampleTryouts = function () {
    var rows = [
      {
        date: '2026-12-28',
        platform: 'Pahamify',
        scores: { PU: 565, PPU: 590, PBM: 610, PK: 495, LIP: 580, LBE: 625, PM: 485 },
      },
      {
        date: '2027-01-11',
        platform: 'Ruangguru',
        scores: { PU: 605, PPU: 615, PBM: 635, PK: 540, LIP: 610, LBE: 650, PM: 530 },
      },
      {
        date: '2027-01-25',
        platform: 'Cerebrum',
        scores: { PU: 635, PPU: 640, PBM: 655, PK: 585, LIP: 645, LBE: 675, PM: 575 },
      },
      {
        date: '2027-02-08',
        platform: 'Alternatifa',
        scores: { PU: 670, PPU: 660, PBM: 680, PK: 625, LIP: 675, LBE: 705, PM: 620 },
      },
      {
        date: '2027-02-22',
        platform: 'Pahamify',
        scores: { PU: 705, PPU: 690, PBM: 710, PK: 665, LIP: 715, LBE: 735, PM: 670 },
      },
    ];

    return rows.map(function (r) {
      var vals = UTBK.SUBTESTS.map(function (s) { return r.scores[s.code]; });
      var avg = Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length);
      return {
        id: UTBK.uid('to_sample'),
        date: r.date,
        platform: r.platform,
        scores: r.scores,
        average: avg,
        isSample: true,
      };
    });
  };

  UTBK.getSampleErrorLogs = function () {
    return [
      {
        id: UTBK.uid('err_sample'),
        date: '2027-02-08',
        subtest: 'PM',
        source: 'TO Alternatifa #4',
        topic: 'Peluang kombinasi pengambilan 2 objek beda warna tanpa pengembalian',
        tags: ['Salah Konsep', 'Kehabisan Waktu'],
        notes: 'Jangan lupa kalau pakai metode peluang berurutan harus dikali 2 (AB atau BA), lebih aman pakai rumus Kombinasi C(n, r).',
        resolved: false,
        isSample: true,
      },
      {
        id: UTBK.uid('err_sample'),
        date: '2027-02-08',
        subtest: 'PK',
        source: 'TO Alternatifa #4',
        topic: 'Pertidaksamaan kuadrat & syarat penyebut pecahan ≠ 0',
        tags: ['Kurang Teliti'],
        notes: 'Selalu cek syarat penyebut tidak boleh nol (bulatan kosong di garis bilangan) sebelum menulis himpunan penyelesaian.',
        resolved: false,
        isSample: true,
      },
      {
        id: UTBK.uid('err_sample'),
        date: '2027-02-22',
        subtest: 'LIP',
        source: 'TO Pahamify #5',
        topic: 'Interpretasi grafik ganda & perbedaan korelasi vs kausalitas',
        tags: ['Salah Konsep'],
        notes: 'Cek skala sumbu Y kiri dan kanan! Grafik yang naik bersamaan belum tentu membuktikan sebab-akibat tanpa uji kontrol.',
        resolved: true,
        isSample: true,
      },
      {
        id: UTBK.uid('err_sample'),
        date: '2027-02-22',
        subtest: 'PK',
        source: 'TO Pahamify #5',
        topic: 'Rumus cepat panjang garis tinggi segitiga siku-siku',
        tags: ['Tidak Tahu Rumus'],
        notes: 'Simpan rumus: t² = p × q, dan 1/t² = 1/a² + 1/b². Bisa hemat 1 menit penuh di soal geometri PK!',
        resolved: false,
        isSample: true,
      },
    ];
  };
})(window.UTBK);
