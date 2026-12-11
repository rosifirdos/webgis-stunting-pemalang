/**
 * Klasifikasi 5 kelas kuantil, kuadran prioritas, dan konstanta median.
 *
 * Semua break dan label kelas tinggal di satu modul ini supaya peta,
 * legenda, tabel, grafik, dan unduhan tidak pernah menunjuk kelas yang
 * berbeda. Nilanya HARUS identik dengan break QGIS - break yang sama dipakai
 * ekspor QGIS, sehingga warna di web dan di peta cetak cocok.
 *
 * Kelas dikembalikan sebagai ANGKA 1..5, bukan string. Ini disengaja: warna
 * ramp (--color-stunting-1..5) memakai angka yang sama sebagai indeks, jadi
 * tidak ada pemetaan nama->warna yang bisa melenceng.
 *
 * Label tetap berupa teks ("Kelas 1 — sangat rendah" dst.) agar warna bukan
 * satu-satunya pembeda kelas (aksesibilitas).
 *
 * Kuadran mengikuti artikel: stunting tinggi/rendah (median 8,60%) disilangkan
 * dengan sanitasi layak tinggi/rendah (median 71,33%). Sanitasi adalah konteks
 * keterkaitan, bukan variabel penjelas kausal; kuadran dipakai untuk menandai
 * wilayah prioritas, bukan untuk menyimpulkan sebab-akibat.
 */

export const BREAK_STUNTING = [5.294, 7.396, 9.132, 12.176];

/** Median yang dipakai membagi sumbu kuadran (dari analisis QGIS). */
export const MEDIAN_STUNTING = 8.6;
export const MEDIAN_SANITASI = 71.33;

/** Format angka gaya Indonesia dengan dua desimal (mis. 5.294 -> "5,29"). */
const desimal = (v) =>
  Number(v).toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/**
 * Kelas 1..5 dari daftar break.
 * Nilai di bawah break pertama masuk kelas 1, di atas break terakhir kelas 5.
 */
function kelasDariBreak(nilai, breaks) {
  const v = Number(nilai);
  if (!Number.isFinite(v)) return 1;
  for (let i = 0; i < breaks.length; i++) {
    if (v < breaks[i]) return i + 1;
  }
  return 5;
}

export function kelasStunting(pct) {
  return kelasDariBreak(pct, BREAK_STUNTING);
}

/**
 * Klasifikasi generik untuk layer indikator sanitasi.
 *
 * Sembilan indikator sanitasi yang punya nilai per kecamatan dipetakan dengan
 * satu mekanisme yang sama; tidak ada satu pun yang mendapat break tulis
 * tangan. Break kuantil dihitung dari nilai 14 kecamatan dengan metode yang
 * sama seperti renderer QGIS (kuantil tipe 7): untuk sanitasi layak hasilnya
 * persis 55,506 / 64,24 / 71,46 / 76,55 - jadi warna web tetap cocok dengan
 * peta cetak tanpa menaruh angka sanitasi di kode.
 */
export function breakKuantil(nilai, jumlahKelas = 5) {
  const urut = nilai
    .map(Number)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  if (urut.length < jumlahKelas) return [];

  const break_ = [];
  for (let i = 1; i < jumlahKelas; i++) {
    const pos = ((urut.length - 1) * i) / jumlahKelas;
    const bawah = Math.floor(pos);
    const atas = Math.ceil(pos);
    const v =
      bawah === atas
        ? urut[bawah]
        : urut[bawah] + (urut[atas] - urut[bawah]) * (pos - bawah);
    break_.push(Number(v.toFixed(4)));
  }
  return break_;
}

/** Kelas 1..5 untuk nilai apa pun terhadap break hasil breakKuantil(). */
export function kelasDariKuantil(nilai, breaks) {
  return kelasDariBreak(nilai, breaks);
}

const LABEL_KUANTIL = [
  "Kelas 1 — terendah",
  "Kelas 2 — rendah",
  "Kelas 3 — sedang",
  "Kelas 4 — tinggi",
  "Kelas 5 — tertinggi",
];

/**
 * Lima kelas + teks rentangnya untuk sebuah indikator sanitasi. Label sengaja
 * netral ("terendah"–"tertinggi"), bukan "buruk/baik": arah tiap indikator
 * berbeda, dan legenda tidak boleh menghakimi variabel yang tidak sedang
 * dibahas.
 */
export function susunKelasDeterminan(
  breaks,
  { satuan = "%", angkaDesimal = 2 } = {}
) {
  const fmt = (v) =>
    Number(v).toLocaleString("id-ID", {
      minimumFractionDigits: angkaDesimal,
      maximumFractionDigits: angkaDesimal,
    });

  const rentang = (i) => {
    if (i === 0) return `< ${fmt(breaks[0])}${satuan}`;
    if (i === breaks.length) return `≥ ${fmt(breaks[breaks.length - 1])}${satuan}`;
    return `${fmt(breaks[i - 1])} – ${fmt(breaks[i])}${satuan}`;
  };

  return LABEL_KUANTIL.map((label, i) => ({
    tingkat: i + 1,
    label,
    min: i === 0 ? null : breaks[i - 1],
    max: i === breaks.length ? null : breaks[i],
    keterangan: rentang(i),
  }));
}

/** Teks rentang tiap kelas, dibangun dari break agar tidak bisa melenceng. */
function rentang(i, breaks) {
  if (i === 0) return `< ${desimal(breaks[0])}%`;
  if (i === breaks.length) return `≥ ${desimal(breaks[breaks.length - 1])}%`;
  return `${desimal(breaks[i - 1])} – ${desimal(breaks[i])}%`;
}

const LABEL_STUNTING = [
  "Kelas 1 — sangat rendah",
  "Kelas 2 — rendah",
  "Kelas 3 — sedang",
  "Kelas 4 — tinggi",
  "Kelas 5 — sangat tinggi",
];

function susunKelas(labels, breaks, rentangFn = rentang) {
  return labels.map((label, i) => ({
    tingkat: i + 1,
    label,
    min: i === 0 ? null : breaks[i - 1],
    max: i === breaks.length ? null : breaks[i],
    keterangan: rentangFn(i, breaks),
  }));
}

export const KELAS_STUNTING = susunKelas(LABEL_STUNTING, BREAK_STUNTING);

/** Label tanpa awalan "Kelas n — " untuk ruang sempit (popup, tooltip). */
export function labelSingkat(tingkat, daftar = KELAS_STUNTING) {
  const k = daftar[Number(tingkat) - 1];
  return k ? k.label.replace(/^Kelas \d+ — /, "") : "";
}

/* --------------------------------------------------------------------------
   Kuadran prioritas (median split)
   --------------------------------------------------------------------------
   Empat kuadran dari silangan median prevalensi stunting (8,60%) dan median
   cakupan sanitasi layak (71,33%). Ini yang dipakai artikel sebagai dasar
   penentuan wilayah prioritas - bukan pemodelan sebab-akibat.
   -------------------------------------------------------------------------- */
export const KUADRAN = [
  {
    nilai: "1 Prioritas Utama",
    label: "Prioritas Utama",
    nama: "Stunting tinggi · sanitasi layak rendah",
    ket: "stunting ≥ 8,60% dan sanitasi layak < 71,33%",
    warna: "#b2182b",
  },
  {
    nilai: "2 Stunting Tinggi",
    label: "Stunting Tinggi",
    nama: "Stunting tinggi · sanitasi layak tinggi",
    ket: "stunting ≥ 8,60% dan sanitasi layak ≥ 71,33%",
    warna: "#f4a582",
  },
  {
    nilai: "3 Waspada",
    label: "Waspada",
    nama: "Stunting rendah · sanitasi layak rendah",
    ket: "stunting < 8,60% dan sanitasi layak < 71,33%",
    warna: "#92c5de",
  },
  {
    nilai: "4 Relatif Aman",
    label: "Relatif Aman",
    nama: "Stunting rendah · sanitasi layak tinggi",
    ket: "stunting < 8,60% dan sanitasi layak ≥ 71,33%",
    warna: "#2166ac",
  },
];

/** Kuadran sebuah kecamatan dari stunting_pct dan sanitasi_pct. */
export function kuadran(row) {
  const st = Number(row?.stunting_pct);
  const sa = Number(row?.sanitasi_pct);
  const stTinggi = st >= MEDIAN_STUNTING;
  const saTinggi = sa >= MEDIAN_SANITASI;
  if (stTinggi && !saTinggi) return KUADRAN[0].nilai;
  if (stTinggi && saTinggi) return KUADRAN[1].nilai;
  if (!stTinggi && !saTinggi) return KUADRAN[2].nilai;
  return KUADRAN[3].nilai;
}

/** Definisi kuadran lengkap untuk sebuah baris. */
export function definisiKuadran(row) {
  const nilai = kuadran(row);
  return KUADRAN.find((k) => k.nilai === nilai) ?? KUADRAN[KUADRAN.length - 1];
}

/** Kalimat alasan kuadran, mis. "stunting 16,69% ≥ median 8,60%; sanitasi ...". */
export function alasanKuadran(row) {
  const st = Number(row?.stunting_pct);
  const sa = Number(row?.sanitasi_pct);
  const stTag = st >= MEDIAN_STUNTING ? "≥" : "<";
  const saTag = sa >= MEDIAN_SANITASI ? "≥" : "<";
  return (
    `stunting ${desimal(st)}% ${stTag} median ${desimal(MEDIAN_STUNTING)}%; ` +
    `sanitasi layak ${desimal(sa)}% ${saTag} median ${desimal(MEDIAN_SANITASI)}%`
  );
}
