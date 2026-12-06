# TaskCloud — Aplikasi Manajemen Tugas Mahasiswa

Aplikasi web manajemen tugas mahasiswa yang menerapkan komunikasi **HTTP REST API** antara lapisan **Front-End** dan **Back-End**, serta dirancang mengikuti spesifikasi *wireframe* dan *design system* pada Soal Nomor 1

---

## Anggota Kelompok — Cutiepatootie (IF-12-01)

| Nama                       | NIM          | Peran / Kontribusi                                                       |
|----------------------------|--------------|--------------------------------------------------------------------------|
| **Bertha Adela**           | 103112400041 | Pengembangan Front-End & Back-End (HTTP REST API)                        |
| **Jesika Metania Rahma A** | 103112400080 | Perancangan UI/UX & High-Level Fidelity Wireframe                        |
| **Anggun Wahyu Widiyana**  | 103112480280 | Implementasi Layanan IaaS (AWS EC2), Konfigurasi OS Linux, & Script Bash |
| **Anastasia Adinda N.I**   | 103112400085 | Analisis Arsitektur Single-Instance & Identifikasi Masalah               |


## Fitur Utama

1. **Dashboard Ringkasan** — Menampilkan statistik total mahasiswa, total mata kuliah, jumlah tugas selesai, dan tugas yang belum selesai.
2. **Manajemen Data Mahasiswa** — Tambah, ubah, hapus, dan cari data mahasiswa berdasarkan NIM atau nama.
3. **Manajemen Mata Kuliah** — Tambah, ubah, hapus, dan cari data mata kuliah beserta jumlah SKS.
4. **Manajemen Daftar Tugas** — Tambah, ubah, hapus tugas, filter tugas berdasarkan mata kuliah, serta pembaruan status tugas (`Proses` / `Selesai`) secara langsung.
5. **Indikator Status HTTP** — Menampilkan status koneksi protokol HTTP antara Front-End dan Back-End secara *real-time*.

---

## Spesifikasi Desain (UI Design System)

* **Palet Warna:**
  * *Main Color:* `#4B9699` (Teal)
  * *Secondary Color:* `#EAF1FC` (Light Blue)
  * *Background:* `#F8FAFC` (Off White)
  * *Text:* `#263746` (Dark Navy)
* **Tipografi:** `Poppins` (Heading & Tombol) dan `Inter` (Teks & Tabel)

---

## Struktur Proyek

```text
aplikasi-manajemen-tugas/
├── backend/
│   ├── package.json       # Konfigurasi & dependensi Node.js (Express, CORS)
│   ├── server.js          # Server HTTP REST API (Port 5000)
│   └── data.json          # Penyimpanan data lokal berbasis JSON
├── frontend/
│   ├── index.html         # Struktur antarmuka pengguna (4 halaman utama & modal)
│   ├── style.css          # Styling sesuai palet warna & tipografi
│   └── app.js             # Logika client & komunikasi HTTP (Fetch API)
└── README.md              # Dokumentasi proyek
```
---

## Menjalankan secara lokal (HTTP):

Terminal 1 (Back-End): cd backend && npm install && npm start (berjalan pada http://localhost:5000).

Terminal 2 (Front-End): cd frontend && npx serve -l 3000 atau python3 -m http.server 3000 (berjalan pada http://localhost:3000).
