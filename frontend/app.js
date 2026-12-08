// Komunikasi Front-End ke Back-End menggunakan protokol HTTP
// Catatan: Saat dideploy ke AWS EC2 (Soal No. 3), ganti 'localhost' dengan Public IPv4 EC2
const API_BASE_URL = 'http://localhost:5000/api';

let cacheMahasiswa = [];
let cacheMataKuliah = [];
let cacheTugas = [];

// Navigasi Sidebar
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const page = btn.dataset.page;
    document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');
    document.getElementById('page-title').textContent = btn.textContent;

    refreshAll();
  });
});

function showSuccess(msg) {
  const toast = document.getElementById('success-toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}

async function checkHttpConnection() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    const data = await res.json();
    document.getElementById('http-status').textContent = `${data.protocol} :5000 (${data.status})`;
  } catch {
    document.getElementById('http-status').textContent = 'HTTP :5000 (Disconnected)';
  }
}

async function loadDashboard() {
  const res = await fetch(`${API_BASE_URL}/dashboard`);
  const data = await res.json();
  document.getElementById('stat-mahasiswa').textContent = data.totalMahasiswa;
  document.getElementById('stat-matakuliah').textContent = data.totalMataKuliah;
  document.getElementById('stat-selesai').textContent = data.tugasSelesai;
  document.getElementById('stat-belum').textContent = data.tugasBelumSelesai;
}

async function loadMahasiswa() {
  const res = await fetch(`${API_BASE_URL}/mahasiswa`);
  cacheMahasiswa = await res.json();
  renderMahasiswa();
}

function renderMahasiswa() {
  const q = document.getElementById('search-mahasiswa').value.toLowerCase();
  const filtered = cacheMahasiswa.filter(
    (m) => m.nim.toLowerCase().includes(q) || m.nama.toLowerCase().includes(q)
  );
  const tbody = document.getElementById('tbody-mahasiswa');
  const empty = document.getElementById('empty-mahasiswa');
  tbody.innerHTML = '';

  if (filtered.length === 0) {
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  filtered.forEach((m) => {
    tbody.innerHTML += `
      <tr>
        <td>${m.nim}</td>
        <td>${m.nama}</td>
        <td>${m.kelas}</td>
        <td>
          <button class="btn-secondary" onclick="openModal('mahasiswa', ${m.id})">Edit</button>
          <button class="btn-danger" onclick="deleteItem('mahasiswa', ${m.id})">Hapus</button>
        </td>
      </tr>`;
  });
}

async function loadMataKuliah() {
  const res = await fetch(`${API_BASE_URL}/matakuliah`);
  cacheMataKuliah = await res.json();
  renderMataKuliah();

  const filterSelect = document.getElementById('filter-matakuliah');
  const currentVal = filterSelect.value;
  filterSelect.innerHTML = '<option value="all">Semua Mata Kuliah</option>';
  cacheMataKuliah.forEach((mk) => {
    filterSelect.innerHTML += `<option value="${mk.id}">${mk.nama}</option>`;
  });
  filterSelect.value = currentVal || 'all';
}

function renderMataKuliah() {
  const q = document.getElementById('search-matakuliah').value.toLowerCase();
  const filtered = cacheMataKuliah.filter(
    (mk) => mk.kode.toLowerCase().includes(q) || mk.nama.toLowerCase().includes(q)
  );
  const tbody = document.getElementById('tbody-matakuliah');
  const empty = document.getElementById('empty-matakuliah');
  tbody.innerHTML = '';

  if (filtered.length === 0) {
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  filtered.forEach((mk) => {
    tbody.innerHTML += `
      <tr>
        <td>${mk.kode}</td>
        <td>${mk.nama}</td>
        <td>${mk.sks}</td>
        <td>
          <button class="btn-secondary" onclick="openModal('matakuliah', ${mk.id})">Edit</button>
          <button class="btn-danger" onclick="deleteItem('matakuliah', ${mk.id})">Hapus</button>
        </td>
      </tr>`;
  });
}

async function loadTugas() {
  const mkId = document.getElementById('filter-matakuliah').value;
  const res = await fetch(`${API_BASE_URL}/tugas?mataKuliahId=${mkId}`);
  cacheTugas = await res.json();
  renderTugas();
}

function renderTugas() {
  const q = document.getElementById('search-tugas').value.toLowerCase();
  const filtered = cacheTugas.filter((t) => t.judul.toLowerCase().includes(q));
  const tbody = document.getElementById('tbody-tugas');
  const empty = document.getElementById('empty-tugas');
  tbody.innerHTML = '';

  if (filtered.length === 0) {
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  filtered.forEach((t) => {
    const badgeClass = t.status === 'Selesai' ? 'badge-selesai' : 'badge-proses';
    const nextStatus = t.status === 'Selesai' ? 'Proses' : 'Selesai';
    tbody.innerHTML += `
      <tr>
        <td>${t.judul}</td>
        <td>${t.mataKuliahNama}</td>
        <td>${t.mahasiswaNama}</td>
        <td>${t.deadline}</td>
        <td><span class="badge ${badgeClass}">${t.status}</span></td>
        <td>
          <button class="btn-secondary" onclick="toggleStatus(${t.id}, '${nextStatus}')">Ubah Status</button>
          <button class="btn-secondary" onclick="openModal('tugas', ${t.id})">Edit</button>
          <button class="btn-danger" onclick="deleteItem('tugas', ${t.id})">Hapus</button>
        </td>
      </tr>`;
  });
}

async function toggleStatus(id, status) {
  await fetch(`${API_BASE_URL}/tugas/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  showSuccess(`Status tugas berhasil diperbarui menjadi ${status}.`);
  refreshAll();
}

async function deleteItem(entity, id) {
  // Confirmation Dialog
  if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
  await fetch(`${API_BASE_URL}/${entity}/${id}`, { method: 'DELETE' });
  showSuccess('Data berhasil dihapus.');
  refreshAll();
}

function openModal(entity, id = null) {
  const overlay = document.getElementById('modal-overlay');
  const title = document.getElementById('modal-title');
  const form = document.getElementById('modal-form');
  overlay.classList.remove('hidden');

  if (entity === 'mahasiswa') {
    const item = cacheMahasiswa.find((m) => m.id === id) || { nim: '', nama: '', kelas: 'IF-12-01' };
    title.textContent = id ? 'Edit Mahasiswa' : 'Tambah Mahasiswa';
    form.innerHTML = `
      <div class="form-group"><label>NIM</label><input class="input-field" name="nim" value="${item.nim}" required /></div>
      <div class="form-group"><label>Nama</label><input class="input-field" name="nama" value="${item.nama}" required /></div>
      <div class="form-group"><label>Kelas</label><input class="input-field" name="kelas" value="${item.kelas}" required /></div>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn-primary">Simpan</button>
      </div>`;
  } else if (entity === 'matakuliah') {
    const item = cacheMataKuliah.find((m) => m.id === id) || { kode: '', nama: '', sks: 3 };
    title.textContent = id ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah';
    form.innerHTML = `
      <div class="form-group"><label>Kode</label><input class="input-field" name="kode" value="${item.kode}" required /></div>
      <div class="form-group"><label>Nama Mata Kuliah</label><input class="input-field" name="nama" value="${item.nama}" required /></div>
      <div class="form-group"><label>SKS</label><input type="number" class="input-field" name="sks" value="${item.sks}" required /></div>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn-primary">Simpan</button>
      </div>`;
  } else if (entity === 'tugas') {
    const item = cacheTugas.find((t) => t.id === id) || {
      judul: '',
      mataKuliahId: cacheMataKuliah[0]?.id || 1,
      mahasiswaNama: '',
      deadline: '',
      status: 'Proses'
    };
    const options = cacheMataKuliah
      .map((mk) => `<option value="${mk.id}" ${mk.id === item.mataKuliahId ? 'selected' : ''}>${mk.nama}</option>`)
      .join('');
    title.textContent = id ? 'Edit Tugas' : 'Tambah Tugas';
    form.innerHTML = `
      <div class="form-group"><label>Judul Tugas</label><input class="input-field" name="judul" value="${item.judul}" required /></div>
      <div class="form-group"><label>Mata Kuliah</label><select class="input-field" name="mataKuliahId">${options}</select></div>
      <div class="form-group"><label>Nama Mahasiswa</label><input class="input-field" name="mahasiswaNama" value="${item.mahasiswaNama}" required /></div>
      <div class="form-group"><label>Deadline</label><input type="date" class="input-field" name="deadline" value="${item.deadline}" required /></div>
      <div class="form-group"><label>Status</label>
        <select class="input-field" name="status">
          <option value="Proses" ${item.status === 'Proses' ? 'selected' : ''}>Proses</option>
          <option value="Selesai" ${item.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
        </select>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn-secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn-primary">Simpan</button>
      </div>`;
  }

  form.onsubmit = async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(form).entries());
    if (payload.sks) payload.sks = Number(payload.sks);
    if (payload.mataKuliahId) payload.mataKuliahId = Number(payload.mataKuliahId);

    const url = id ? `${API_BASE_URL}/${entity}/${id}` : `${API_BASE_URL}/${entity}`;
    const method = id ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    closeModal();
    showSuccess('Data berhasil disimpan melalui HTTP API.');
    refreshAll();
  };
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

document.getElementById('search-mahasiswa').addEventListener('input', renderMahasiswa);
document.getElementById('search-matakuliah').addEventListener('input', renderMataKuliah);
document.getElementById('search-tugas').addEventListener('input', renderTugas);

async function refreshAll() {
  await checkHttpConnection();
  try {
    await loadDashboard();
    await loadMahasiswa();
    await loadMataKuliah();
    await loadTugas();
  } catch {
    // Fallback data lokal saat Front-End dideploy tanpa Back-End aktif
    if (cacheMahasiswa.length === 0) {
      cacheMahasiswa = [
        { id: 1, nim: '103112400041', nama: 'Bertha Adela', kelas: 'IF-12-01' },
        { id: 2, nim: '103112400080', nama: 'Jesika Metania Rahma A', kelas: 'IF-12-01' },
        { id: 3, nim: '103112480280', nama: 'Anggun Wahyu Widiyana', kelas: 'IF-12-01' },
        { id: 4, nim: '103112400085', nama: 'Anastasia Adinda N.I', kelas: 'IF-12-01' }
      ];
      cacheMataKuliah = [
        { id: 1, kode: 'CAK3EAB3', nama: 'Komputasi Awan dan Terdistribusi', sks: 3 },
        { id: 2, kode: 'CAK3DAB3', nama: 'Rekayasa Perangkat Lunak', sks: 3 }
      ];
      cacheTugas = [
        {
          id: 1,
          judul: 'Tugas 11 - Arsitektur Komputasi Awan (IaaS)',
          mataKuliahId: 1,
          mataKuliahNama: 'Komputasi Awan dan Terdistribusi',
          mahasiswaNama: 'Bertha Adela',
          deadline: '2026-12-10',
          status: 'Proses'
        }
      ];
      renderMahasiswa();
      renderMataKuliah();
      renderTugas();
    }
  }
}

refreshAll();
