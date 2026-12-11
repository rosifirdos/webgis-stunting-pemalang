import { ringkas, kuadranRingkas, angka } from "../data/stats.js";
import { MEDIAN_SANITASI } from "../data/classify.js";

/**
 * KPI & angka utama.
 *
 * Aturan yang dipegang di sini: setiap angka yang tampil harus bisa
 * ditelusuri ke data mentah. Tidak ada angka yang ditulis tangan di HTML -
 * semuanya dihitung dari 14 baris yang sama yang menggambar peta.
 *
 * Tiga kartu di bawah hero menjawab tiga pertanyaan berbeda: berapa beban
 * kabupaten, di mana kuadran prioritas utama, dan berapa kecamatan dengan
 * cakupan sanitasi layak di bawah median. Dua kartu terakhir mengikuti
 * pembacaan artikel - stunting sebagai fokus, sanitasi sebagai konteks
 * keterkaitan - bukan pemodelan sebab-akibat.
 *
 * Angka besar di hero memakai rerata prevalensi antar-kecamatan; catatan
 * di bawahnya menurunkan angka itu ke jumlah balita yang diukur.
 */

/** Tiga nama pertama dari daftar yang sudah terurut, sisanya diringkas. */
const namaSingkat = (rows, maks = 3) => {
  const nama = rows.slice(0, maks).map((r) => r.kecamatan);
  const sisa = rows.length - nama.length;
  return sisa > 0 ? `${nama.join(", ")}, +${angka(sisa)} lainnya` : nama.join(", ");
};

export function gambarKpi(rows) {
  const s = ringkas(rows);
  const k = kuadranRingkas(rows);

  const utama = rows
    .filter((r) => r.kuadran === "1 Prioritas Utama")
    .sort((a, b) => b.stunting_pct - a.stunting_pct);

  const sanitasiRendah = rows
    .filter((r) => Number(r.sanitasi_pct) < MEDIAN_SANITASI)
    .sort((a, b) => a.sanitasi_pct - b.sanitasi_pct);

  const hero = document.getElementById("hero-stunting");
  if (hero) hero.textContent = `${angka(s.rerataStunting, 1)}%`;

  const heroCatatan = document.getElementById("hero-catatan");
  if (heroCatatan) {
    heroCatatan.textContent =
      `${angka(s.totalKasus)} dari ${angka(s.totalBalita)} balita yang diukur ` +
      `tercatat stunting — ${angka(s.stuntingBerbobot, 1)}% secara keseluruhan.`;
  }

  const set = (id, teks) => {
    const el = document.getElementById(id);
    if (el) el.textContent = teks;
  };

  // 1. Rerata stunting — angka yang sama dengan hero, tetapi dengan satuan
  //    yang jelas di kartu tersendiri.
  set("kpi-rerata", `${angka(s.rerataStunting, 1)}%`);

  // 2. Prioritas Utama — kuadran stunting tinggi x sanitasi layak rendah.
  set("kpi-prioritas", `${angka(k["1 Prioritas Utama"])} kecamatan`);
  set("kpi-prioritas-nama", namaSingkat(utama));

  // 3. Sanitasi layak di bawah median (71,33%) — sisi sanitasi dari kuadran.
  set("kpi-sanitasi", `${angka(sanitasiRendah.length)} kecamatan`);
  set("kpi-sanitasi-nama", namaSingkat(sanitasiRendah));
}
