import {
  KELAS_STUNTING,
  KUADRAN,
  MEDIAN_STUNTING,
  MEDIAN_SANITASI,
} from "../data/classify.js";
import { ringkasanSanitasi, korelasiSanitasi, angka } from "../data/stats.js";

/**
 * Panel Info.
 *
 * Semua tabel di sini dirender dari konstanta klasifikasi dan dari 14 baris
 * yang sama yang menggambar peta, sehingga HTML, panel Info, dan peta tidak
 * pernah bisa berbeda. Ringkasan sembilan indikator sanitasi mengikuti
 * Tabel 1 artikel; korelasi dilaporkan eksploratif (Pearson + koreksi
 * Benjamini-Hochberg) tanpa klaim sebab-akibat.
 */

const el = (id) => document.getElementById(id);

function isiDefinisiKelas() {
  const wadah = el("info-kelas-definisi");
  if (!wadah) return;

  wadah.replaceChildren(
    ...KELAS_STUNTING.map((k) => {
      const baris = document.createElement("span");
      baris.className = "flex justify-between gap-3";

      const label = document.createElement("span");
      label.textContent = k.label;

      const rentang = document.createElement("span");
      rentang.className = "tnum shrink-0 text-[var(--color-ink-3)]";
      rentang.textContent = k.keterangan;

      baris.append(label, rentang);
      return baris;
    })
  );
}

/** Empat kuadran prioritas, dari KUADRAN di src/data/classify.js. */
function isiKuadran() {
  const wadah = el("info-kuadran");
  if (!wadah) return;

  const catatan = document.createElement("p");
  catatan.className = "mb-2 text-xs leading-relaxed text-[var(--color-ink-3)]";
  catatan.textContent =
    `Kuadran dibagi pada median prevalensi stunting ${angka(MEDIAN_STUNTING, 2)}% ` +
    `dan median cakupan sanitasi layak ${angka(MEDIAN_SANITASI, 2)}%.`;

  const daftar = KUADRAN.map((k) => {
    const baris = document.createElement("div");
    baris.className = "flex items-start gap-2.5";

    const titik = document.createElement("span");
    titik.className = "mt-1 h-3 w-3 shrink-0 rounded-[3px] border";
    titik.style.background = k.warna;
    titik.style.borderColor = "var(--color-hairline)";
    titik.setAttribute("aria-hidden", "true");

    const teks = document.createElement("span");
    teks.className = "min-w-0";
    const nama = document.createElement("span");
    nama.className = "block font-medium text-[var(--color-ink)]";
    nama.textContent = k.label;
    const ket = document.createElement("span");
    ket.className = "block text-xs text-[var(--color-ink-3)]";
    ket.textContent = k.ket;
    teks.append(nama, ket);

    baris.append(titik, teks);
    return baris;
  });

  wadah.replaceChildren(catatan, ...daftar);
}

const persen2 = (v) => `${angka(v, 2)}%`;

/** Ringkasan min/maks/rerata sembilan indikator sanitasi (Tabel 1 artikel). */
export function isiSanitasiRingkas(rows) {
  const wadah = el("info-sanitasi-ringkas");
  if (!wadah || !rows?.length) return;

  const data = ringkasanSanitasi(rows);
  wadah.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <caption class="sr-only">Rentang sembilan indikator sanitasi per kecamatan, Kabupaten Pemalang 2024</caption>
        <thead>
          <tr class="border-b border-[var(--color-hairline)] text-left text-xs text-[var(--color-ink-2)]">
            <th scope="col" class="py-2 pr-3 font-medium">Indikator</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">Min</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">Maks</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">Rata-rata</th>
            <th scope="col" class="py-2 pr-3 font-medium">Tertinggi</th>
            <th scope="col" class="py-2 font-medium">Terendah</th>
          </tr>
        </thead>
        <tbody>
          ${data
            .map(
              (d) => `
            <tr class="border-b border-[var(--color-hairline)] align-top last:border-0">
              <td class="py-2 pr-3">${d.nama}</td>
              <td class="tnum py-2 pr-3 text-right">${persen2(d.min)}</td>
              <td class="tnum py-2 pr-3 text-right">${persen2(d.max)}</td>
              <td class="tnum py-2 pr-3 text-right">${persen2(d.rata)}</td>
              <td class="py-2 pr-3 text-[var(--color-ink-2)]">${d.kecTertinggi}</td>
              <td class="py-2 text-[var(--color-ink-2)]">${d.kecTerendah}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
}

/** Korelasi Pearson stunting x tiap indikator sanitasi, dengan koreksi BH. */
export function isiKorelasi(rows) {
  const wadah = el("info-korelasi");
  if (!wadah || !rows?.length) return;

  const data = korelasiSanitasi(rows);
  const qMin = Math.min(...data.map((d) => d.q));
  const adaSignifikan = data.some((d) => d.signifikan);

  const catatan = adaSignifikan
    ? `q terkecil ${angka(qMin, 3)}.`
    : `Tidak ada indikator yang signifikan setelah koreksi Benjamini–Hochberg; q terkecil ${angka(
        qMin,
        3
      )}.`;

  wadah.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <caption class="sr-only">Korelasi Pearson prevalensi stunting dengan sembilan indikator sanitasi</caption>
        <thead>
          <tr class="border-b border-[var(--color-hairline)] text-left text-xs text-[var(--color-ink-2)]">
            <th scope="col" class="py-2 pr-3 font-medium">Indikator</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">r</th>
            <th scope="col" class="py-2 pr-3 text-right font-medium">p</th>
            <th scope="col" class="py-2 font-medium">q (BH)</th>
          </tr>
        </thead>
        <tbody>
          ${data
            .map(
              (d) => `
            <tr class="border-b border-[var(--color-hairline)] last:border-0">
              <td class="py-2 pr-3">${d.nama}</td>
              <td class="tnum py-2 pr-3 text-right">${angka(d.r, 3)}</td>
              <td class="tnum py-2 pr-3 text-right text-[var(--color-ink-3)]">${angka(d.p, 3)}</td>
              <td class="tnum py-2 text-right ${
                d.signifikan ? "font-medium" : "text-[var(--color-ink-3)]"
              }">${angka(d.q, 3)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
    <p class="mt-3 text-xs leading-relaxed text-[var(--color-ink-3)]">
      n = 14 kecamatan; r = koefisien Pearson. ${catatan} Hubungan ini
      eksploratif — bukan bukti sebab-akibat.
    </p>`;
}

/**
 * Ringkasan korelasi untuk halaman Home. Narasinya digenerate dari hitungan
 * korelasiSanitasi() yang sama dengan tabel panel Info, supaya dua halaman
 * tidak bisa berbeda. Korelasi dilaporkan eksploratif tanpa klaim
 * sebab-akibat.
 */
export function isiKorelasiRingkas(rows) {
  const wadah = el("home-korelasi");
  if (!wadah || !rows?.length) return;

  const data = korelasiSanitasi(rows);
  const layak = data.find((d) => d.field === "sanitasi_pct") ?? data[0];
  // korelasiSanitasi mengurutkan menaik menurut p, jadi baris pertama
  // adalah asosiasi terkuat di antara sembilan indikator.
  const terkuat = data[0];
  const qMin = Math.min(...data.map((d) => d.q));

  const kekuatan = (r) => {
    const a = Math.abs(r);
    return a < 0.3 ? "lemah" : a < 0.5 ? "sedang" : "kuat";
  };
  const arahTeks =
    layak.r < 0
      ? "kecamatan dengan cakupan sanitasi layak lebih tinggi cenderung memiliki prevalensi stunting lebih rendah"
      : "kecamatan dengan cakupan sanitasi layak lebih tinggi cenderung memiliki prevalensi stunting lebih tinggi";

  const ketSignifikan = data.some((d) => d.signifikan)
    ? `Indikator dengan q &lt; 0,05 ditandai tebal pada tabel lengkap di halaman Info.`
    : `Tidak ada indikator yang signifikan setelah koreksi Benjamini–Hochberg (q terkecil ${angka(
        qMin,
        3
      )}), sehingga kesembilannya dibaca sebagai konteks keterkaitan, bukan faktor penyebab.`;

  wadah.innerHTML = `
    <p class="text-sm leading-relaxed text-[var(--color-ink-2)]">
      Korelasi <span class="font-medium text-[var(--color-ink)]">sanitasi layak</span>
      terhadap prevalensi stunting sebesar
      <span class="tnum font-medium text-[var(--color-ink)]">r = ${angka(layak.r, 3)}</span>
      — hubungan ${kekuatan(layak.r)} berarah ${layak.r < 0 ? "negatif" : "positif"}:
      ${arahTeks}.
    </p>
    <p class="mt-2 text-sm leading-relaxed text-[var(--color-ink-2)]">
      Asosiasi terkuat di antara sembilan indikator ada pada
      <span class="font-medium text-[var(--color-ink)]">${terkuat.nama}</span>
      (<span class="tnum">r = ${angka(terkuat.r, 3)}</span>).
      ${ketSignifikan}
    </p>`;
}

/** Bagian statis panel Info (tidak bergantung pada data). */
export function initInfo() {
  isiDefinisiKelas();
  isiKuadran();
}

/** Bagian panel Info yang baru bisa diisi setelah GeoJSON termuat. */
export function gambarInfo(rows) {
  isiSanitasiRingkas(rows);
  isiKorelasi(rows);
}
