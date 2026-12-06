const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

// Inisialisasi file penyimpanan data jika belum ada
const defaultData = {
  mahasiswa: [
    { id: 1, nim: '103112400041', nama: 'Bertha Adela', kelas: 'IF-12-01' },
    { id: 2, nim: '103112400080', nama: 'Jesika Metania Rahma A', kelas: 'IF-12-01' },
    { id: 3, nim: '103112400085', nama: 'Anastasia Adinda N.I', kelas: 'IF-12-01' }
  ],
  mataKuliah: [
    { id: 1, kode: 'CAK3EAB3', nama: 'Komputasi Awan dan Terdistribusi', sks: 3 },
    { id: 2, kode: 'CAK3DAB3', nama: 'Rekayasa Perangkat Lunak', sks: 3 }
  ],
  tugas: [
    {
      id: 1,
      judul: 'Tugas 11 - Arsitektur Komputasi Awan (IaaS)',
      mataKuliahId: 1,
      mahasiswaNama: 'Bertha Adela',
      deadline: '2026-12-10',
      status: 'Proses'
    }
  ]
};

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Endpoint Health Check (digunakan juga oleh script Bash pada Soal No. 3)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    protocol: 'HTTP',
    service: 'Back-End Manajemen Tugas',
    timestamp: new Date().toISOString()
  });
});

// 1. Dashboard Summary
app.get('/api/dashboard', (req, res) => {
  const db = readData();
  const selesai = db.tugas.filter((t) => t.status === 'Selesai').length;
  const belumSelesai = db.tugas.filter((t) => t.status !== 'Selesai').length;
  res.json({
    totalMahasiswa: db.mahasiswa.length,
    totalMataKuliah: db.mataKuliah.length,
    tugasSelesai: selesai,
    tugasBelumSelesai: belumSelesai
  });
});

// 2. CRUD Mahasiswa
app.get('/api/mahasiswa', (req, res) => {
  res.json(readData().mahasiswa);
});

app.post('/api/mahasiswa', (req, res) => {
  const db = readData();
  const newItem = { id: Date.now(), ...req.body };
  db.mahasiswa.push(newItem);
  writeData(db);
  res.status(201).json(newItem);
});

app.put('/api/mahasiswa/:id', (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  const idx = db.mahasiswa.findIndex((m) => m.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Data tidak ditemukan' });
  db.mahasiswa[idx] = { ...db.mahasiswa[idx], ...req.body };
  writeData(db);
  res.json(db.mahasiswa[idx]);
});

app.delete('/api/mahasiswa/:id', (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  db.mahasiswa = db.mahasiswa.filter((m) => m.id !== id);
  writeData(db);
  res.json({ message: 'Data mahasiswa dihapus' });
});

// 3. CRUD Mata Kuliah
app.get('/api/matakuliah', (req, res) => {
  res.json(readData().mataKuliah);
});

app.post('/api/matakuliah', (req, res) => {
  const db = readData();
  const newItem = { id: Date.now(), ...req.body };
  db.mataKuliah.push(newItem);
  writeData(db);
  res.status(201).json(newItem);
});

app.put('/api/matakuliah/:id', (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  const idx = db.mataKuliah.findIndex((mk) => mk.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Data tidak ditemukan' });
  db.mataKuliah[idx] = { ...db.mataKuliah[idx], ...req.body };
  writeData(db);
  res.json(db.mataKuliah[idx]);
});

app.delete('/api/matakuliah/:id', (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  db.mataKuliah = db.mataKuliah.filter((mk) => mk.id !== id);
  writeData(db);
  res.json({ message: 'Mata kuliah dihapus' });
});

// 4. CRUD Daftar Tugas + Filter Mata Kuliah + Update Status
app.get('/api/tugas', (req, res) => {
  const db = readData();
  const { mataKuliahId } = req.query;
  let hasil = db.tugas.map((t) => {
    const mk = db.mataKuliah.find((m) => m.id === Number(t.mataKuliahId));
    return { ...t, mataKuliahNama: mk ? mk.nama : '-' };
  });
  if (mataKuliahId && mataKuliahId !== 'all') {
    hasil = hasil.filter((t) => Number(t.mataKuliahId) === Number(mataKuliahId));
  }
  res.json(hasil);
});

app.post('/api/tugas', (req, res) => {
  const db = readData();
  const newItem = { id: Date.now(), ...req.body };
  db.tugas.push(newItem);
  writeData(db);
  res.status(201).json(newItem);
});

app.put('/api/tugas/:id', (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  const idx = db.tugas.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Tugas tidak ditemukan' });
  db.tugas[idx] = { ...db.tugas[idx], ...req.body };
  writeData(db);
  res.json(db.tugas[idx]);
});

app.patch('/api/tugas/:id/status', (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  const idx = db.tugas.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Tugas tidak ditemukan' });
  db.tugas[idx].status = req.body.status;
  writeData(db);
  res.json(db.tugas[idx]);
});

app.delete('/api/tugas/:id', (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  db.tugas = db.tugas.filter((t) => t.id !== id);
  writeData(db);
  res.json({ message: 'Tugas dihapus' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Back-End HTTP Server berjalan di http://0.0.0.0:${PORT}`);
});
