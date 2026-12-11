/**
 * Registry sembilan indikator sanitasi yang punya nilai per kecamatan.
 *
 * Artikel menelaah prevalensi stunting (fokus utama) bersama sembilan indikator
 * sanitasi sebagai konteks keterkaitan: sanitasi layak, sanitasi aman, sanitasi
 * bersama, sanitasi belum layak, akses sanitasi total, jamban sendiri (SBS),
 * pengelolaan air limbah domestik rumah tangga, cuci tangan pakai sabun, dan
 * desa lima pilar STBM. Kesembilannya diperlakukan setara - satu kelas kuantil
 * dihitung dari datanya sendiri, tanpa satu pun yang dijadikan penjelas tunggal.
 *
 * `label` = nama ringkas untuk legenda/popup; `nama` = nama lengkap untuk
 * ringkasan (Tabel 1). `satuan`/`desimal` mengikuti ketelitian sumber supaya
 * tidak ada format angka yang ditulis ulang di tiap modul.
 */
export const SANITASI = [
  { field: "sanitasi_pct", label: "Sanitasi layak", nama: "Sanitasi layak", satuan: "%", desimal: 2 },
  { field: "sanitasi_aman_pct", label: "Sanitasi aman", nama: "Sanitasi aman", satuan: "%", desimal: 2 },
  { field: "sanitasi_bersama_pct", label: "Sanitasi bersama", nama: "Sanitasi bersama", satuan: "%", desimal: 2 },
  { field: "sanitasi_belum_layak_pct", label: "Sanitasi belum layak", nama: "Sanitasi belum layak", satuan: "%", desimal: 2 },
  { field: "total_akses_sanitasi_pct", label: "Akses sanitasi total", nama: "Akses sanitasi total", satuan: "%", desimal: 2 },
  { field: "kk_sbs_pct", label: "Jamban sendiri (SBS)", nama: "Jamban sendiri (SBS)", satuan: "%", desimal: 2 },
  { field: "kk_paldrt_pct", label: "Air limbah domestik (PALDRT)", nama: "Pengelolaan air limbah domestik rumah tangga", satuan: "%", desimal: 2 },
  { field: "kk_ctps_pct", label: "Cuci tangan (CTPS)", nama: "Cuci tangan pakai sabun", satuan: "%", desimal: 2 },
  { field: "pilar5_pct", label: "Desa lima pilar STBM", nama: "Desa lima pilar STBM", satuan: "%", desimal: 2 },
];

/** Indikator yang tampil saat layer sanitasi pertama kali dibuka. */
export const FIELD_BAWAAN = SANITASI[0].field;

/** Cari definisi indikator; jatuh ke variabel pertama bila field tak dikenal. */
export function sanitasiDari(field) {
  return SANITASI.find((d) => d.field === field) ?? SANITASI[0];
}
