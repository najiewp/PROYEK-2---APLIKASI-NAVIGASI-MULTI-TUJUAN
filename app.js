/**
 * ============================================================================
 * PROYEK 2 — APLIKASI NAVIGASI MULTI TUJUAN (VERSI RINGKAS & MUDAH DIPELAJARI)
 * Mata Kuliah: Struktur Data dan Analisa Algoritma (EC234303)
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// 1. DATA LOKASI (Koordinat nyata di sekitar ITS & Surabaya Timur)
// ----------------------------------------------------------------------------
const LOKASI_ITS = [
  { id: "asrama_haji", name: "Asrama Haji", lat: -7.2874, lng: 112.7793 },
  { id: "galaxy_mall", name: "Galaxy Mall", lat: -7.2756, lng: 112.7812 },
  { id: "unair_c", name: "Kampus C Unair", lat: -7.2665, lng: 112.7847 },
  { id: "rs_unair", name: "RS Unair", lat: -7.2699, lng: 112.7844 },
  { id: "bundaran_its", name: "Bundaran ITS", lat: -7.2788, lng: 112.7897 },
  { id: "pens", name: "PENS", lat: -7.2758, lng: 112.7938 },
  { id: "perpustakaan", name: "Perpustakaan ITS", lat: -7.2819, lng: 112.7952 },
  { id: "masjid_manarul", name: "Masjid Manarul Ilmi", lat: -7.2827, lng: 112.7916 },
  { id: "tower2_its", name: "Tower 2 ITS", lat: -7.2852, lng: 112.7950 },
  { id: "asrama_its", name: "Asrama ITS", lat: -7.2896, lng: 112.7900 },
  { id: "hang_tuah", name: "Hang Tuah", lat: -7.2932, lng: 112.7935 },
  { id: "pasar_keputih", name: "Pasar Keputih", lat: -7.2898, lng: 112.7995 }
];

const WARNA_RUAS = ["#10b981", "#6366f1", "#f43f5e", "#f59e0b", "#06b6d4"];

// State aplikasi (data yang sedang dipilih pengguna)
let titikAwal = null;
let daftarTujuan = [];
let nomorTitikBebas = 1;

// ----------------------------------------------------------------------------
// 2. FUNGSI HITUNG JARAK (Rumus Haversine dalam kilometer)
// ----------------------------------------------------------------------------
function hitungJarak(a, b) {
  const R = 6371; // Jari-jari bumi (km)
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;

  const jarak = 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Number(jarak.toFixed(2));
}

// ----------------------------------------------------------------------------
// 3. DUA ALGORITMA PENENTUAN RUTE
// ----------------------------------------------------------------------------

// Cara 1: Sesuai Urutan (mengunjungi tujuan persis sesuai urutan input)
function ruteSesuaiUrutan(awal, tujuan) {
  const urutan = [awal, ...tujuan];
  const ruas = [];
  let total = 0;

  for (let i = 0; i < urutan.length - 1; i++) {
    const jarak = hitungJarak(urutan[i], urutan[i + 1]);
    ruas.push({ dari: urutan[i], ke: urutan[i + 1], jarak });
    total += jarak;
  }

  return { urutan, ruas, total: Number(total.toFixed(2)) };
}

// Cara 2: Otomatis / Greedy Algorithm (selalu pilih tujuan terdekat berikutnya)
function ruteGreedy(awal, tujuan) {
  const belumDikunjungi = [...tujuan];
  const urutan = [awal];
  const ruas = [];
  let posisiSekarang = awal;
  let total = 0;

  while (belumDikunjungi.length > 0) {
    // Cari titik dengan jarak terdekat dari posisiSekarang
    let indeksTerdekat = 0;
    let jarakTerdekat = hitungJarak(posisiSekarang, belumDikunjungi[0]);

    for (let i = 1; i < belumDikunjungi.length; i++) {
      const jarakKandidat = hitungJarak(posisiSekarang, belumDikunjungi[i]);
      if (jarakKandidat < jarakTerdekat) {
        jarakTerdekat = jarakKandidat;
        indeksTerdekat = i;
      }
    }

    // Pindahkan titik terdekat ke daftar urutan kunjungan
    const tujuanTerpilih = belumDikunjungi.splice(indeksTerdekat, 1)[0];
    urutan.push(tujuanTerpilih);
    ruas.push({ dari: posisiSekarang, ke: tujuanTerpilih, jarak: jarakTerdekat });

    total += jarakTerdekat;
    posisiSekarang = tujuanTerpilih;
  }

  return { urutan, ruas, total: Number(total.toFixed(2)) };
}

// ----------------------------------------------------------------------------
// 4. INISIALISASI PETA OPENSTREETMAP (LEAFLET)
// ----------------------------------------------------------------------------
const map = L.map("map", { zoomControl: false }).setView([-7.281, 112.790], 14);
L.control.zoom({ position: "bottomright" }).addTo(map);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const layerPin = L.layerGroup().addTo(map);
const layerRute = L.layerGroup().addTo(map);

// Klik di area kosong peta untuk menambah titik bebas
map.on("click", (e) => {
  const titikBaru = {
    id: `bebas_${nomorTitikBebas++}`,
    name: titikAwal ? `Tujuan Bebas ${daftarTujuan.length + 1}` : "Titik Awal Bebas",
    lat: e.latlng.lat,
    lng: e.latlng.lng
  };
  pilihTitik(titikBaru);
});

// ----------------------------------------------------------------------------
// 5. PENGENDALI INTERAKSI & TAMPILAN
// ----------------------------------------------------------------------------
const el = {
  teksAwal: document.getElementById("teks-awal"),
  daftarTujuan: document.getElementById("daftar-tujuan"),
  btnUrutan: document.getElementById("btn-urutan"),
  btnGreedy: document.getElementById("btn-greedy"),
  btnBandingkan: document.getElementById("btn-bandingkan"),
  btnReset: document.getElementById("btn-reset"),
  btnContoh: document.getElementById("btn-contoh"),
  judulHasil: document.getElementById("judul-hasil"),
  totalJarak: document.getElementById("total-jarak"),
  infoPerbandingan: document.getElementById("info-perbandingan"),
  urutanKunjungan: document.getElementById("urutan-kunjungan"),
  tabelRuas: document.getElementById("tabel-ruas")
};

function pilihTitik(titik) {
  if (titikAwal && titikAwal.id === titik.id) {
    titikAwal = null;
  } else if (daftarTujuan.some((t) => t.id === titik.id)) {
    daftarTujuan = daftarTujuan.filter((t) => t.id !== titik.id);
  } else if (!titikAwal) {
    titikAwal = titik;
  } else {
    daftarTujuan.push(titik);
  }
  bersihkanHasil();
  perbaruiTampilan();
}

function perbaruiTampilan() {
  // Perbarui teks titik awal & daftar tujuan di panel kiri
  el.teksAwal.textContent = titikAwal ? titikAwal.name : "Belum dipilih";
  el.teksAwal.className = titikAwal ? "" : "muted";

  el.daftarTujuan.innerHTML = "";
  daftarTujuan.forEach((t, idx) => {
    const row = document.createElement("div");
    row.className = "dest-item";
    row.innerHTML = `
      <div class="dest-left">
        <span class="badge">${idx + 1}</span>
        <span>${t.name}</span>
      </div>
      <button class="remove-btn" title="Hapus">&times;</button>
    `;
    row.querySelector(".remove-btn").onclick = () => {
      daftarTujuan.splice(idx, 1);
      bersihkanHasil();
      perbaruiTampilan();
    };
    el.daftarTujuan.appendChild(row);
  });

  // Aktifkan tombol jika ada 1 titik awal & minimal 2 titik tujuan
  const siap = Boolean(titikAwal && daftarTujuan.length >= 2);
  el.btnUrutan.disabled = !siap;
  el.btnGreedy.disabled = !siap;
  el.btnBandingkan.disabled = !siap;

  // Gambar ulang pin di peta (12 lokasi ITS + titik bebas jika ada)
  layerPin.clearLayers();
  const semuaPin = [...LOKASI_ITS];
  if (titikAwal && !semuaPin.some((p) => p.id === titikAwal.id)) semuaPin.push(titikAwal);
  daftarTujuan.forEach((t) => {
    if (!semuaPin.some((p) => p.id === t.id)) semuaPin.push(t);
  });

  semuaPin.forEach((lokasi) => {
    const isAwal = titikAwal && titikAwal.id === lokasi.id;
    const idxTujuan = daftarTujuan.findIndex((t) => t.id === lokasi.id);
    const kelas = isAwal ? "pin start" : idxTujuan !== -1 ? "pin dest" : "pin";
    const label = isAwal ? "A" : idxTujuan !== -1 ? idxTujuan + 1 : "";

    const marker = L.marker([lokasi.lat, lokasi.lng], {
      icon: L.divIcon({
        className: "",
        html: `<div class="${kelas}">${label}</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      })
    }).addTo(layerPin);

    marker.bindTooltip(lokasi.name, { direction: "top", offset: [0, -10] });
    marker.on("click", (e) => {
      L.DomEvent.stopPropagation(e);
      pilihTitik(lokasi);
    });
  });
}

function tampilkanHasil(hasil, judul) {
  // Gambar garis rute warna-warni di peta
  layerRute.clearLayers();
  hasil.ruas.forEach((r, idx) => {
    const warna = WARNA_RUAS[idx % WARNA_RUAS.length];
    L.polyline(
      [
        [r.dari.lat, r.dari.lng],
        [r.ke.lat, r.ke.lng]
      ],
      { color: warna, weight: 5, opacity: 0.9 }
    ).addTo(layerRute);
  });

  // Tampilkan judul, total jarak, dan urutan kunjungan
  el.judulHasil.textContent = judul;
  el.totalJarak.textContent = `${hasil.total} km`;
  el.urutanKunjungan.textContent = "Urutan: " + hasil.urutan.map((u) => u.name).join(" -> ");
  el.urutanKunjungan.classList.remove("hidden");

  // Isi tabel jarak tiap ruas
  el.tabelRuas.innerHTML = hasil.ruas
    .map(
      (r, idx) => `
      <tr>
        <td>
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${WARNA_RUAS[idx % WARNA_RUAS.length]};margin-right:6px;"></span>
          ${r.dari.name} -> ${r.ke.name}
        </td>
        <td class="num">${r.jarak.toFixed(2)}</td>
      </tr>`
    )
    .join("");
}

function bersihkanHasil() {
  layerRute.clearLayers();
  el.judulHasil.textContent = "Hasil Rute";
  el.totalJarak.textContent = "- km";
  el.infoPerbandingan.classList.add("hidden");
  el.urutanKunjungan.classList.add("hidden");
  el.tabelRuas.innerHTML = `<tr><td colspan="2" class="empty">Belum ada rute dijalankan.</td></tr>`;
}

// Event Listener Tombol
el.btnUrutan.onclick = () => {
  el.infoPerbandingan.classList.add("hidden");
  tampilkanHasil(ruteSesuaiUrutan(titikAwal, daftarTujuan), "Sesuai Urutan");
};

el.btnGreedy.onclick = () => {
  el.infoPerbandingan.classList.add("hidden");
  tampilkanHasil(ruteGreedy(titikAwal, daftarTujuan), "Otomatis (Greedy)");
};

el.btnBandingkan.onclick = () => {
  const seq = ruteSesuaiUrutan(titikAwal, daftarTujuan);
  const greedy = ruteGreedy(titikAwal, daftarTujuan);
  const selisih = Number((seq.total - greedy.total).toFixed(2));

  let kesimpulan = "Kedua metode menghasilkan jarak total yang sama.";
  if (selisih > 0) kesimpulan = `Greedy lebih hemat ${selisih} km.`;
  else if (selisih < 0) kesimpulan = `Sesuai Urutan lebih hemat ${Math.abs(selisih)} km.`;

  el.infoPerbandingan.innerHTML = `
    <strong>Sesuai Urutan:</strong> ${seq.total} km | <strong>Greedy:</strong> ${greedy.total} km<br />
    ${kesimpulan}
  `;
  el.infoPerbandingan.classList.remove("hidden");
  tampilkanHasil(greedy, "Perbandingan (Rute Greedy)");
};

el.btnContoh.onclick = () => {
  titikAwal = LOKASI_ITS[0]; // Asrama Haji
  daftarTujuan = [LOKASI_ITS[10], LOKASI_ITS[5], LOKASI_ITS[6]]; // Hang Tuah, PENS, Perpustakaan ITS
  bersihkanHasil();
  perbaruiTampilan();
};

el.btnReset.onclick = () => {
  titikAwal = null;
  daftarTujuan = [];
  bersihkanHasil();
  perbaruiTampilan();
};

// Jalankan pertama kali
perbaruiTampilan();
