import { getState } from "../state/store.js";
import {
  kelasStunting,
  KELAS_STUNTING,
  KUADRAN,
  breakKuantil,
  kelasDariKuantil,
  susunKelasDeterminan,
} from "../data/classify.js";
import { sanitasiDari } from "../data/sanitasi.js";

/**
 * Warna isi poligon disalin dari proyek QGIS 3.44.16
 * (../output/Pemalang_Stunting_Sanitasi_2024.qgz), bukan dari token tema:
 *   Prevalensi Stunting 2024        -> Reds   5 kelas kuantil
 *   Indikator sanitasi (konteks)    -> Blues  5 kelas kuantil
 *   Kuadran prioritas               -> 4 warna kategori (RdBu)
 * Karena ramp ini tetap di tema terang maupun gelap, satu kelas selalu
 * berwarna sama - tidak ada arti warna yang terbalik saat tema berganti -
 * dan peta di layar membaca sama dengan peta cetak.
 *
 * Layer "sanitasi" sengaja generik: sembilan indikator yang punya nilai per
 * kecamatan dipetakan dengan satu mekanisme yang sama. Tidak ada indikator
 * yang dijadikan pembanding atau diberi kelas tulis tangan - break kuantil
 * dihitung dari data, sehingga kesembilannya benar-benar setara. Sesuai
 * artikel, sanitasi adalah konteks keterkaitan, bukan variabel penjelas kausal.
 *
 * Grafik batang tetap memakai token --color-stunting-*, yang langkahnya
 * dipilih ulang untuk tema gelap.
 */
export const RAMP_QGIS = {
  stunting: ["#fff5f0", "#fcbea5", "#fb7050", "#d32020", "#67000d"],
  sanitasi: ["#f7fbff", "#c8dcf0", "#73b2d8", "#2979b9", "#08306b"],
};

/** Warna kelas 1..5 (rendah -> tinggi) untuk sebuah variabel peta. */
export function warnaKelas(nama, tingkat) {
  const ramp = RAMP_QGIS[nama] ?? RAMP_QGIS.stunting;
  const i = Math.min(Math.max(Math.round(tingkat), 1), ramp.length) - 1;
  return ramp[i];
}

/**
 * Legenda memakai urutan sesuai tampilan peta. Untuk kelas kuantil nilainya
 * disimpan rendah->tinggi lalu dibalik agar nilai besar di atas; untuk
 * kategori, urutan kuadran sudah bermakna dan tidak dibalik.
 */
const legenda = (daftar) =>
  [...daftar].reverse().map((k) => ({
    label: k.label,
    ket: k.keterangan,
    warnaIndeks: k.tingkat - 1,
  }));

const KELOMPOK_KUADRAN = KUADRAN.map((k) => ({
  label: k.label,
  ket: k.ket,
  warna: k.warna,
}));

export const PANEL = {
  stunting: {
    nama: "stunting",
    jenis: "kuantil",
    judul: "Peta Prevalensi Stunting",
    satuan: "%",
    field: "stunting_pct",
    kelas: legenda(KELAS_STUNTING),
    catatan:
      "Fokus studi. Lima kelas kuantil; batas dan warna kategori (Reds) sama dengan peta QGIS. Kelas tinggi = prevalensi tinggi.",
  },
  kuadran: {
    nama: "kuadran",
    jenis: "kategori",
    judul: "Kuadran Prioritas Intervensi",
    satuan: "",
    field: "kuadran",
    kelas: KELOMPOK_KUADRAN,
    catatan:
      "Kuadran membagi 14 kecamatan pada median prevalensi stunting (8,60%) dan median cakupan sanitasi layak (71,33%). Prioritas Utama = stunting tinggi dengan sanitasi layak rendah; ini penanda wilayah, bukan kesimpulan sebab-akibat.",
  },
};

/* ---------------------------------------------------------------------------
   Layer sanitasi: satu panel, sembilan indikator.
   ------------------------------------------------------------------------- */

let barisData = [];
const cachePanel = new Map();

/** Pasang baris statistik sekali setelah GeoJSON termuat. */
export function setDataPeta(rows) {
  barisData = rows ?? [];
  cachePanel.clear();
}

function panelSanitasi(field) {
  const d = sanitasiDari(field ?? getState().sanitasi);
  if (cachePanel.has(d.field)) return cachePanel.get(d.field);

  const breaks = breakKuantil(barisData.map((r) => Number(r[d.field])));
  const panel = {
    nama: "sanitasi",
    jenis: "kuantil",
    judul: `${d.label} (konteks sanitasi)`,
    satuan: d.satuan,
    field: d.field,
    desimal: d.desimal,
    breaks,
    kelas: legenda(susunKelasDeterminan(breaks, d)),
    catatan:
      breaks.length < 4
        ? "Data sanitasi belum termuat."
        : `Konteks keterkaitan: ${d.label.toLowerCase()} adalah satu dari sembilan indikator sanitasi yang ditelaah bersama stunting. Lima kelas kuantil dihitung dari nilai 14 kecamatan (bukan break tulis tangan), warna Blues sama dengan peta QGIS. Korelasi eksploratifnya ada di panel Info.`,
  };

  cachePanel.set(d.field, panel);
  return panel;
}

/** Panel sanitasi untuk indikator yang sedang dipilih. */
export function panelSanitasiAktif() {
  return panelSanitasi();
}

export function panelAktif() {
  const { layer } = getState();
  if (layer === "sanitasi") return panelSanitasi();
  return PANEL[layer] ?? PANEL.stunting;
}

/** Tingkat kelas 1..5 untuk sebuah baris pada panel kuantil. */
function tingkatKelas(row, panel) {
  if (panel.nama === "stunting") return kelasStunting(row.stunting_pct);
  return kelasDariKuantil(row[panel.field], panel.breaks);
}

/**
 * Warna isi polygon untuk sebuah kecamatan pada layer aktif.
 * Nilai di atas 100% tetap memakai langkah teratas, lalu ditandai pada
 * popup/legenda. Panel kategori memakai warna kuadrannya.
 */
export function warnaUntuk(row, panel = panelAktif()) {
  if (panel.jenis === "kategori") {
    return (
      KUADRAN.find((k) => k.nilai === row.kuadran)?.warna ?? "#9ca3af"
    );
  }
  return warnaKelas(panel.nama, tingkatKelas(row, panel));
}

/** Nilai yang ditulis di tooltip/popup, dengan penanda bila di luar skala. */
export function nilaiTeks(row, panel = panelAktif()) {
  if (panel.nama === "kuadran") {
    return { teks: row.kuadran, diLuarSkala: false };
  }

  const v = Number(row[panel.field]);
  const desimal = panel.desimal ?? 2;
  const teks = v.toLocaleString("id-ID", {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  });
  const luar = panel.satuan === "%" && v > 100;
  return { teks: `${teks}${panel.satuan ?? "%"}`, diLuarSkala: luar };
}
