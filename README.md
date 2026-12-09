# Proyek 2 — Aplikasi Navigasi Multi Tujuan

**Mata Kuliah:** Struktur Data dan Analisa Algoritma (EC234303)  
**Institusi:** Departemen Teknik Komputer, FTEIC — Institut Teknologi Sepuluh Nopember (ITS)  

---

## 1. Deskripsi Proyek

Aplikasi navigasi multi-tujuan berbasis web menggunakan peta interaktif **OpenStreetMap (Leaflet.js)**. Pengguna memilih **1 titik awal** dan **minimal 2 titik tujuan** (bisa mengklik 12 lokasi di sekitar ITS & Surabaya Timur maupun mengklik titik bebas di mana saja pada peta), lalu aplikasi menampilkan rute beserta jarak tiap ruas dan jarak total.

### Fitur Utama
1. **Sesuai Urutan (`ruteSesuaiUrutan`):** Mengunjungi seluruh titik tujuan persis sesuai urutan yang dimasukkan pengguna. Kompleksitas waktu $O(k)$ dengan $k$ adalah jumlah tujuan.
2. **Otomatis / Greedy Algorithm (`ruteGreedy`):** Mengabaikan urutan pengguna; dari posisi saat ini aplikasi selalu memilih titik tujuan terdekat yang belum dikunjungi hingga selesai. Kompleksitas waktu $O(k^2)$.
3. **Bandingkan:** Menjalankan kedua metode sekaligus dan menampilkan selisih jarak total (km).
4. **Hitung Jarak Haversine (`hitungJarak`):** Menghitung jarak permukaan bumi antara dua koordinat GPS `(lat, lng)` dalam satuan kilometer.

---

## 2. Struktur Berkas

```text
proyek2/
├── index.html   # Struktur halaman: peta OpenStreetMap dan panel kontrol kiri
├── style.css    # Gaya tampilan panel mengambang dan penanda peta
├── app.js       # Data lokasi, rumus Haversine, ruteSesuaiUrutan, ruteGreedy, dan render peta
├── demo.mp4     # Video rekaman simulasi interaktif aplikasi
├── LICENSE      # Lisensi open source MIT
├── .nojekyll    # Konfigurasi agar GitHub Pages menyajikan file statis langsung
└── README.md    # Penjelasan proyek
```

---

## 3. Cara Menjalankan

```bash
python -m http.server 8000
```
Lalu buka browser ke `http://localhost:8000`.

---

## 4. Simulasi & Demo Interaktif

Rekaman simulasi interaktif aplikasi tersedia langsung di repository ini:  
[Tonton Video Simulasi Interaktif (demo.mp4)](demo.mp4)

**Alur Demo dalam Video:**
1. Klik **Isi Contoh** (atau klik 1 titik awal dan minimal 2 titik tujuan di peta).
2. Klik **Sesuai Urutan** untuk melihat garis rute, urutan kunjungan, dan jarak tiap ruas.
3. Klik **Otomatis (Greedy)** dan **Bandingkan** untuk melihat rute terdekat dan selisih jaraknya.

---

## 5. Lisensi

Proyek ini bersifat *open source* di bawah lisensi [MIT License](LICENSE). Siapa saja bebas menggunakan, mempelajari, memodifikasi, dan mendistribusikan kode sumber ini.
