import os
import subprocess

OUTPUT_DIR = os.path.abspath("docs/wireframe")
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

COMMON_CSS = """
* { box-sizing: border-box; }
body {
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background-color: #ffffff;
    color: #111;
}

/* Base Admin Layout */
.admin-layout {
    display: flex;
    width: 1440px;
    height: 900px;
    background: #ffffff;
    border: 1px solid #111;
    overflow: hidden;
}
.sidebar {
    width: 220px;
    background: #f7f7f7;
    border-right: 1.5px solid #111;
    display: flex;
    flex-direction: column;
}
.sidebar-logo {
    padding: 20px 16px;
    border-bottom: 1px solid #111;
    display: flex;
    align-items: center;
    gap: 10px;
}
.logo-box {
    width: 40px;
    height: 40px;
    border: 1.5px solid #111;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    font-size: 11px;
    font-weight: bold;
}
.sidebar-nav {
    padding: 20px 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex: 1;
}
.nav-item {
    padding: 9px 12px;
    border: 1px solid transparent;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 500;
}
.nav-item.active {
    border: 1.5px solid #111;
    background: #fff;
    font-weight: bold;
}
.nav-icon {
    width: 16px;
    height: 16px;
    border: 1.5px solid #111;
}

.main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #fff;
}
.topbar {
    height: 64px;
    border-bottom: 1.5px solid #111;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
}
.page-title {
    font-size: 22px;
    font-weight: bold;
}
.user-badge {
    border: 1.5px solid #111;
    padding: 5px 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    background: #fff;
}

/* Two-column Content + Annotation Layout */
.content-wrapper {
    display: flex;
    flex: 1;
    height: calc(900px - 64px);
    overflow: hidden;
}
.work-area {
    width: 930px;
    padding: 24px 28px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    border-right: 1px dashed #ccc;
    height: 100%;
}
.annotation-panel {
    width: 290px;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    position: relative;
    background: #fafafa;
}

/* Public Layout */
.public-layout {
    width: 1440px;
    height: 900px;
    background: #ffffff;
    border: 1px solid #111;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}
.public-header {
    height: 68px;
    border-bottom: 1.5px solid #111;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 48px;
}
.public-nav {
    display: flex;
    align-items: center;
    gap: 28px;
    font-size: 14px;
}
.public-nav a {
    text-decoration: none;
    color: #111;
}
.public-content-wrapper {
    display: flex;
    flex: 1;
    height: calc(900px - 68px);
}
.public-work-area {
    width: 1040px;
    padding: 32px 48px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    border-right: 1px dashed #ccc;
}
.public-annotation-panel {
    width: 400px;
    padding: 32px 20px;
    display: flex;
    flex-direction: column;
    position: relative;
    background: #fafafa;
}

/* UI Elements */
.card-box {
    border: 1.5px solid #111;
    background: #fff;
    padding: 16px 20px;
}
.table-wire {
    width: 100%;
    border-collapse: collapse;
    border: 1.5px solid #111;
    font-size: 13px;
}
.table-wire th {
    background: #eee;
    border: 1px solid #111;
    padding: 8px 10px;
    text-align: left;
    font-weight: bold;
}
.table-wire td {
    border: 1px solid #111;
    padding: 8px 10px;
}
.btn-small {
    border: 1px solid #111;
    padding: 3px 8px;
    background: #fff;
    font-size: 12px;
    font-weight: bold;
    cursor: pointer;
}
.btn-outline {
    border: 1.5px solid #111;
    padding: 7px 18px;
    background: #fff;
    font-size: 13px;
    font-weight: bold;
    cursor: pointer;
}
.btn-solid {
    border: 1.5px solid #111;
    padding: 8px 18px;
    background: #111;
    color: #fff;
    font-size: 13px;
    font-weight: bold;
    cursor: pointer;
}
.img-placeholder {
    width: 100%;
    height: 100%;
    border: 1px solid #111;
    background: #fbfbfb;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
}
.img-placeholder::before, .img-placeholder::after {
    content: '';
    position: absolute;
    width: 100%;
    height: 1px;
    background: #aaa;
}
.img-placeholder::before { transform: rotate(18deg); }
.img-placeholder::after { transform: rotate(-18deg); }

.form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.form-label {
    font-size: 12px;
    font-weight: bold;
}
.form-input {
    border: 1.5px solid #111;
    padding: 8px 12px;
    font-size: 13px;
    background: #fff;
}
.form-select {
    border: 1.5px solid #111;
    padding: 8px 12px;
    font-size: 13px;
    background: #fff;
}

/* Callout Note */
.callout-item {
    position: absolute;
    color: #c62828;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    left: 12px;
    right: 12px;
    line-height: 1.35;
}
.callout-item::before {
    content: '←';
    font-size: 16px;
    font-weight: bold;
}
"""

WIREFRAMES = {
    # 1. WF05: Login Admin
    "WF05-login-admin.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}
.login-card {{
    width: 440px;
    margin: 40px auto;
    border: 1.5px solid #111;
    padding: 32px 28px;
    background: #fff;
    display: flex;
    flex-direction: column;
    gap: 16px;
}}
</style></head>
<body>
<div class="public-layout">
    <div class="public-header">
        <div class="logo-box" style="width:160px; height:34px;">HOMESTAY CENDANA</div>
        <div class="public-nav">
            <a href="#">Beranda</a>
            <a href="#">Kamar</a>
            <a href="#">Kontak</a>
            <button class="btn-solid" style="padding:6px 16px;">Masuk Admin</button>
        </div>
    </div>
    <div class="public-content-wrapper">
        <div class="public-work-area" style="width:960px;">
            <div class="login-card">
                <div style="font-size:20px; font-weight:bold; text-align:center;">Masuk Administrator</div>
                <div style="font-size:13px; color:#555; text-align:center;">Sistem Manajemen Homestay Cendana Sawahlunto</div>
                
                <div style="border:1px dashed #c62828; background:#ffebee; color:#c62828; padding:8px 10px; font-size:12px;">
                    [ ! ] Username atau kata sandi salah (FR-01)
                </div>

                <div class="form-group">
                    <div class="form-label">Username</div>
                    <div class="form-input">admin_cendana</div>
                </div>

                <div class="form-group">
                    <div class="form-label">Kata Sandi</div>
                    <div class="form-input" style="letter-spacing:3px;">••••••••••••</div>
                </div>

                <div style="display:flex; justify-content:space-between; font-size:12px; align-items:center;">
                    <label style="display:flex; align-items:center; gap:6px;">
                        <input type="checkbox" checked /> Ingat Sesi Saya
                    </label>
                    <a href="#" style="color:#111; text-decoration:none;">Bantuan WhatsApp</a>
                </div>

                <button class="btn-solid" style="padding:10px; margin-top:6px;">Masuk ke Dashboard</button>
            </div>
        </div>
        <div class="public-annotation-panel" style="width:480px;">
            <div class="callout-item" style="top: 80px;">
                Proteksi seluruh halaman admin & API HTTP 401 Unauthorized (FR-02)
            </div>
            <div class="callout-item" style="top: 155px;">
                Formulir login kredensial & pesan galat generik (FR-01)
            </div>
            <div class="callout-item" style="top: 260px;">
                Password disimpan sebagai hash bcrypt (salt >= 10) (NFR-09)
            </div>
            <div class="callout-item" style="top: 340px;">
                Cookie sesi HttpOnly, SameSite=Lax, Secure HTTPS (NFR-10)
            </div>
            <div class="callout-item" style="top: 420px;">
                Proteksi Brute Force: Kunci akun 5 menit setelah 5x gagal (NFR-12)
            </div>
            <div class="callout-item" style="top: 500px;">
                Fitur Logout: Hapus cookie sesi & alihkan ke /login (FR-03)
            </div>
        </div>
    </div>
</div>
</body>
</html>
""",

    # 2. WF06: Manajemen Kamar
    "WF06-manajemen-kamar.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}</style></head>
<body>
<div class="admin-layout">
    <div class="sidebar">
        <div class="sidebar-logo">
            <div class="logo-box">LOGO</div>
            <div style="font-weight:bold; font-size:13px;">ADMIN CENDANA</div>
        </div>
        <div class="sidebar-nav">
            <div class="nav-item"><div class="nav-icon"></div> Dashboard</div>
            <div class="nav-item"><div class="nav-icon"></div> Reservasi</div>
            <div class="nav-item active"><div class="nav-icon"></div> Kamar</div>
            <div class="nav-item"><div class="nav-icon"></div> Verifikasi bayar</div>
            <div class="nav-item"><div class="nav-icon"></div> Laporan</div>
            <div class="nav-item"><div class="nav-icon"></div> Konten CMS</div>
        </div>
    </div>
    <div class="main-content">
        <div class="topbar">
            <div class="page-title">Manajemen Data Kamar</div>
            <div class="user-badge">Admin Utama ▾</div>
        </div>
        <div class="content-wrapper">
            <div class="work-area">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; gap:10px;">
                        <div class="form-input" style="width:240px; padding:6px 10px;">🔍 Cari nama kamar...</div>
                        <div class="form-select" style="width:140px; padding:6px 10px;">Semua Tipe ▾</div>
                    </div>
                    <button class="btn-solid">+ Tambah Kamar Baru</button>
                </div>

                <table class="table-wire">
                    <thead>
                        <tr>
                            <th style="width:40px;">No</th>
                            <th style="width:70px;">Foto</th>
                            <th>Nama Kamar</th>
                            <th>Tipe</th>
                            <th>Kapasitas</th>
                            <th>Harga/Mlm</th>
                            <th>Status</th>
                            <th style="width:130px;">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>1</td>
                            <td><div class="img-placeholder" style="height:40px;"></div></td>
                            <td><b>Kamar Mawar (01)</b><br><span style="font-size:11px; color:#555;">AC, Smart TV LED, WiFi</span></td>
                            <td>Deluxe AC</td>
                            <td>2 Orang</td>
                            <td>Rp 350.000</td>
                            <td><span style="border:1px solid #111; padding:2px 6px; font-size:11px; background:#e8f5e9;">Aktif</span></td>
                            <td>
                                <button class="btn-small">Edit</button>
                                <button class="btn-small">Nonaktifkan</button>
                            </td>
                        </tr>
                        <tr>
                            <td>2</td>
                            <td><div class="img-placeholder" style="height:40px;"></div></td>
                            <td><b>Kamar Melati (02)</b><br><span style="font-size:11px; color:#555;">Kipas Angin, Kamar Mandi Luar</span></td>
                            <td>Standard Fan</td>
                            <td>2 Orang</td>
                            <td>Rp 200.000</td>
                            <td><span style="border:1px solid #111; padding:2px 6px; font-size:11px; background:#e8f5e9;">Aktif</span></td>
                            <td>
                                <button class="btn-small">Edit</button>
                                <button class="btn-small">Nonaktifkan</button>
                            </td>
                        </tr>
                        <tr>
                            <td>3</td>
                            <td><div class="img-placeholder" style="height:40px;"></div></td>
                            <td><b>Kamar Cempaka (03)</b><br><span style="font-size:11px; color:#555;">2 Bed Queen, Family AC</span></td>
                            <td>Family Suite</td>
                            <td>4 Orang</td>
                            <td>Rp 550.000</td>
                            <td><span style="border:1px solid #111; padding:2px 6px; font-size:11px; background:#ffebee; color:#c62828;">Nonaktif</span></td>
                            <td>
                                <button class="btn-small">Edit</button>
                                <button class="btn-small">Aktifkan</button>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div class="card-box" style="background:#fafafa; font-size:12px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <b>Form Tambah/Edit Kamar (Modal Pop-up):</b> Isian Nama, Tipe, Kapasitas, Fasilitas, Tarif/malam, & Unggah Foto.
                    </div>
                    <button class="btn-outline" style="padding:4px 12px;">Lihat Mockup Form</button>
                </div>
            </div>
            <div class="annotation-panel">
                <div class="callout-item" style="top: 26px;">
                    Pengelolaan master kamar (CRUD) (FR-07)
                </div>
                <div class="callout-item" style="top: 130px;">
                    Tipe kamar, kapasitas tamu, tarif sewa, & galeri foto (FR-07)
                </div>
                <div class="callout-item" style="top: 235px;">
                    Soft Delete (status_aktif = false): riwayat transaksi aman (FR-08, NFR-06)
                </div>
                <div class="callout-item" style="top: 340px;">
                    Kamar nonaktif otomatis disembunyikan dari katalog publik (FR-08)
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
""",

    # 3. WF07: Detail Verifikasi DP
    "WF07-detail-verifikasi-dp.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}</style></head>
<body>
<div class="admin-layout">
    <div class="sidebar">
        <div class="sidebar-logo">
            <div class="logo-box">LOGO</div>
            <div style="font-weight:bold; font-size:13px;">ADMIN CENDANA</div>
        </div>
        <div class="sidebar-nav">
            <div class="nav-item"><div class="nav-icon"></div> Dashboard</div>
            <div class="nav-item"><div class="nav-icon"></div> Reservasi</div>
            <div class="nav-item"><div class="nav-icon"></div> Kamar</div>
            <div class="nav-item active"><div class="nav-icon"></div> Verifikasi bayar</div>
            <div class="nav-item"><div class="nav-icon"></div> Laporan</div>
            <div class="nav-item"><div class="nav-icon"></div> Konten CMS</div>
        </div>
    </div>
    <div class="main-content">
        <div class="topbar">
            <div class="page-title">Detail Verifikasi Pembayaran DP</div>
            <div class="user-badge">Kode: <b>HSC-2026-004</b></div>
        </div>
        <div class="content-wrapper">
            <div class="work-area" style="flex-direction:row; gap:16px;">
                <!-- Left Details -->
                <div class="card-box" style="flex:1.2; display:flex; flex-direction:column; gap:12px;">
                    <div style="display:flex; justify-content:space-between; border-bottom:1.5px solid #111; padding-bottom:8px;">
                        <div>
                            <div style="font-size:16px; font-weight:bold;">Rincian Reservasi Tamu</div>
                            <div style="font-size:12px; color:#555;">Dibuat: 06 Nov 2026, 14:15 WIB</div>
                        </div>
                        <div style="border:1.5px solid #111; padding:3px 10px; font-size:12px; font-weight:bold; background:#fff9c4;">
                            Menunggu Verifikasi
                        </div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:13px;">
                        <div><b>Tamu:</b> Rian Pratama</div>
                        <div><b>No. WA:</b> 081234567890</div>
                        <div><b>Check-In:</b> 12 Nov (14:00)</div>
                        <div><b>Check-Out:</b> 14 Nov (12:00)</div>
                        <div><b>Kamar:</b> Kamar Mawar (AC)</div>
                        <div><b>Durasi:</b> 2 Malam (2 Orang)</div>
                    </div>

                    <div style="border:1px solid #111; padding:10px; background:#f9f9f9; font-size:13px; display:flex; flex-direction:column; gap:6px;">
                        <div style="display:flex; justify-content:space-between;">
                            <span>Total Biaya Sewa (2 Malam):</span>
                            <b>Rp 700.000</b>
                        </div>
                        <div style="display:flex; justify-content:space-between; color:#1b5e20;">
                            <span>Kewajiban DP (50%):</span>
                            <b>Rp 350.000</b>
                        </div>
                        <div style="display:flex; justify-content:space-between; border-top:1px dashed #aaa; padding-top:4px; color:#b71c1c;">
                            <span>Sisa Tagihan di Lokasi:</span>
                            <b>Rp 350.000</b>
                        </div>
                    </div>

                    <div style="border:1px dashed #111; padding:8px; font-size:12px;">
                        ⏰ <b>Batas Waktu Bayar 5 Jam:</b> Tepat waktu (Diunggah 1 jam setelah order).
                    </div>
                </div>

                <!-- Right Proof & Actions -->
                <div class="card-box" style="flex:1; display:flex; flex-direction:column; gap:10px;">
                    <div style="font-size:16px; font-weight:bold; border-bottom:1.5px solid #111; padding-bottom:8px;">
                        Berkas Bukti Transfer
                    </div>

                    <div style="height:210px; border:1.5px solid #111; background:#f5f5f5; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px;">
                        <div class="logo-box" style="width:50px; height:50px;">STRUK</div>
                        <div style="font-size:12px; font-weight:bold;">Transfer Antar Bank: Rp 350.000</div>
                        <div style="font-size:11px; color:#666;">BCA a.n Rian ➔ Mandiri Cendana</div>
                        <button class="btn-small" style="margin-top:4px;">🔍 Zoom Bukti</button>
                    </div>

                    <div style="display:flex; gap:8px; margin-top:auto;">
                        <button class="btn-solid" style="flex:1; background:#2e7d32; border-color:#2e7d32; padding:9px; font-size:12px;">
                            ✓ Konfirmasi DP
                        </button>
                        <button class="btn-outline" style="flex:1; color:#c62828; border-color:#c62828; padding:9px; font-size:12px;">
                            ✕ Tolak DP
                        </button>
                    </div>
                </div>
            </div>
            <div class="annotation-panel">
                <div class="callout-item" style="top: 30px;">
                    Pratinjau berkas bukti bayar JPG/PNG/PDF (FR-15, NFR-13)
                </div>
                <div class="callout-item" style="top: 130px;">
                    Perhitungan sisa tagihan & pelunasan check-in (FR-16, FR-18)
                </div>
                <div class="callout-item" style="top: 240px;">
                    Konfirmasi DP Valid: Status Terkonfirmasi, kunci kalender permanen & notifikasi WA tamu (FR-16, FR-25)
                </div>
                <div class="callout-item" style="top: 350px;">
                    Tolak DP: Input alasan wajib penolakan & minta unggah ulang via WhatsApp (FR-17, FR-25)
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
""",

    # 4. WF08: Reservasi Manual & Blokir
    "WF08-reservasi-manual-dan-blokir.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}</style></head>
<body>
<div class="admin-layout">
    <div class="sidebar">
        <div class="sidebar-logo">
            <div class="logo-box">LOGO</div>
            <div style="font-weight:bold; font-size:13px;">ADMIN CENDANA</div>
        </div>
        <div class="sidebar-nav">
            <div class="nav-item"><div class="nav-icon"></div> Dashboard</div>
            <div class="nav-item active"><div class="nav-icon"></div> Reservasi</div>
            <div class="nav-item"><div class="nav-icon"></div> Kamar</div>
            <div class="nav-item"><div class="nav-icon"></div> Verifikasi bayar</div>
            <div class="nav-item"><div class="nav-icon"></div> Laporan</div>
            <div class="nav-item"><div class="nav-icon"></div> Konten CMS</div>
        </div>
    </div>
    <div class="main-content">
        <div class="topbar">
            <div class="page-title">Reservasi Manual & Blokir Tanggal</div>
            <div class="user-badge">Operasional Kamar</div>
        </div>
        <div class="content-wrapper">
            <div class="work-area" style="flex-direction:row; gap:16px;">
                <!-- Grid 1: Reservasi Manual -->
                <div class="card-box" style="flex:1.2; display:flex; flex-direction:column; gap:10px;">
                    <div style="font-size:15px; font-weight:bold; border-bottom:1.5px solid #111; padding-bottom:6px;">
                        Input Reservasi Manual (Walk-in / OTA)
                    </div>

                    <div class="form-group">
                        <div class="form-label">Sumber Pesanan (Channel)</div>
                        <div class="form-select">Walk-in / WhatsApp ▾ (OTA Traveloka/Tiket.com)</div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                        <div class="form-group">
                            <div class="form-label">Tgl Check-In</div>
                            <div class="form-input">15 / 11 / 2026</div>
                        </div>
                        <div class="form-group">
                            <div class="form-label">Tgl Check-Out</div>
                            <div class="form-input">17 / 11 / 2026</div>
                        </div>
                    </div>

                    <div class="form-group">
                        <div class="form-label">Pilih Kamar Tersedia</div>
                        <div class="form-select">Kamar Mawar (Deluxe AC) - Rp 350.000/mlm ▾</div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                        <div class="form-group">
                            <div class="form-label">Nama Tamu</div>
                            <div class="form-input">Hendra Wijaya</div>
                        </div>
                        <div class="form-group">
                            <div class="form-label">No. WhatsApp</div>
                            <div class="form-input">085298765432</div>
                        </div>
                    </div>

                    <div class="form-group">
                        <div class="form-label">Status Pembayaran</div>
                        <div class="form-select">Lunas di Tempat (Rp 700.000) ▾</div>
                    </div>

                    <button class="btn-solid" style="margin-top:auto; padding:8px;">Simpan Reservasi & Kunci Kamar</button>
                </div>

                <!-- Grid 2: Blokir Tanggal -->
                <div class="card-box" style="flex:1; display:flex; flex-direction:column; gap:10px;">
                    <div style="font-size:15px; font-weight:bold; border-bottom:1.5px solid #111; padding-bottom:6px;">
                        Blokir Tanggal (Maintenance / Pribadi)
                    </div>

                    <div class="form-group">
                        <div class="form-label">Pilih Unit Kamar</div>
                        <div class="form-select">Kamar Melati (02) ▾</div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                        <div class="form-group">
                            <div class="form-label">Mulai Tanggal</div>
                            <div class="form-input">20 / 11 / 2026</div>
                        </div>
                        <div class="form-group">
                            <div class="form-label">Selesai Tanggal</div>
                            <div class="form-input">22 / 11 / 2026</div>
                        </div>
                    </div>

                    <div class="form-group">
                        <div class="form-label">Alasan Pemblokiran</div>
                        <div class="form-input" style="height:55px;">Perbaikan AC dan pengecatan ulang dinding.</div>
                    </div>

                    <div style="border:1px dashed #b71c1c; background:#ffebee; color:#b71c1c; padding:8px; font-size:11px;">
                        <b>Validasi Anti-Bentrok:</b> Ditolak jika rentang tanggal sudah terisi pesanan tamu (FR-24).
                    </div>

                    <button class="btn-solid" style="background:#424242; margin-top:auto; padding:8px;">Terapkan Blokir Tanggal</button>
                </div>
            </div>
            <div class="annotation-panel">
                <div class="callout-item" style="top: 40px;">
                    Pencatatan reservasi saluran eksternal (Walk-in, WA, OTA) (FR-22)
                </div>
                <div class="callout-item" style="top: 150px;">
                    Validasi anti double-booking real-time pada ketersediaan kamar (FR-10, FR-22)
                </div>
                <div class="callout-item" style="top: 260px;">
                    Pemblokiran tanggal untuk renovasi / pemakaian pemilik (FR-23)
                </div>
                <div class="callout-item" style="top: 360px;">
                    Penolakan otomatis jika tanggal blokir bertabrakan dengan pesanan aktif (FR-24)
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
""",

    # 5. WF09: Lacak Status Reservasi
    "WF09-lacak-status-reservasi.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}
.stepper {{
    display: flex;
    justify-content: space-between;
    position: relative;
    margin: 16px 0;
}}
.stepper::before {{
    content: '';
    position: absolute;
    top: 12px;
    left: 20px;
    right: 20px;
    height: 2px;
    background: #111;
    z-index: 1;
}}
.step-item {{
    position: relative;
    z-index: 2;
    background: #fff;
    padding: 0 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font-size: 12px;
}}
.step-circle {{
    width: 24px;
    height: 24px;
    border: 2px solid #111;
    border-radius: 50%;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 11px;
}}
.step-circle.active {{ background: #111; color: #fff; }}
.step-circle.done {{ background: #e8f5e9; color: #2e7d32; }}
</style></head>
<body>
<div class="public-layout">
    <div class="public-header">
        <div class="logo-box" style="width:160px; height:34px;">HOMESTAY CENDANA</div>
        <div class="public-nav">
            <a href="#">Beranda</a>
            <a href="#">Kamar</a>
            <a href="#" style="font-weight:bold; border-bottom:2px solid #111;">Lacak Pesanan</a>
            <a href="#">Aturan</a>
            <a href="#">Kontak</a>
            <button class="btn-outline" style="padding:6px 14px;">Masuk</button>
        </div>
    </div>
    <div class="public-content-wrapper">
        <div class="public-work-area" style="width:960px;">
            <!-- Search Bar -->
            <div class="card-box" style="display:flex; gap:12px; align-items:center;">
                <div style="font-weight:bold; font-size:14px; width:130px;">Cari Reservasi:</div>
                <div class="form-input" style="flex:1;">HSC-2026-004</div>
                <div class="form-input" style="flex:1;">081234567890</div>
                <button class="btn-solid" style="padding:8px 16px;">Lacak</button>
            </div>

            <!-- Result Box -->
            <div class="card-box" style="display:flex; flex-direction:column; gap:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #111; padding-bottom:8px;">
                    <div>
                        <span style="font-size:18px; font-weight:bold;">Pesanan: HSC-2026-004</span>
                        <span style="margin-left:8px; font-size:13px; color:#555;">Kamar Mawar (Deluxe AC)</span>
                    </div>
                    <div style="border:1.5px solid #111; padding:4px 12px; background:#fff9c4; font-weight:bold; font-size:12px;">
                        MENUNGGU VERIFIKASI ADMIN
                    </div>
                </div>

                <!-- Stepper -->
                <div class="stepper">
                    <div class="step-item">
                        <div class="step-circle done">✓</div>
                        <span>1. Menunggu DP</span>
                    </div>
                    <div class="step-item">
                        <div class="step-circle active">●</div>
                        <b>2. Menunggu Verifikasi</b>
                    </div>
                    <div class="step-item">
                        <div class="step-circle">3</div>
                        <span>3. Terkonfirmasi</span>
                    </div>
                    <div class="step-item">
                        <div class="step-circle">4</div>
                        <span>4. Check-In</span>
                    </div>
                    <div class="step-item">
                        <div class="step-circle">5</div>
                        <span>5. Selesai</span>
                    </div>
                </div>

                <!-- Summary Details -->
                <div style="display:grid; grid-template-columns:2fr 1fr; gap:16px;">
                    <div style="border:1px solid #111; padding:12px; font-size:13px; display:flex; flex-direction:column; gap:6px;">
                        <div><b>Jadwal:</b> 12 Nov 2026 - 14 Nov 2026 (2 Malam)</div>
                        <div><b>Total Biaya:</b> Rp 700.000 &nbsp;|&nbsp; <b>DP:</b> Rp 350.000</div>
                        <div><b>Sisa Tagihan:</b> Rp 350.000 (Dibayar saat check-in)</div>
                        <div style="color:#2e7d32; font-size:12px;">✓ Bukti transfer berhasil diunggah pada 06 Nov 14:20 WIB</div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px; justify-content:center;">
                        <button class="btn-outline">📄 Unduh Nota (PDF)</button>
                        <button class="btn-outline" style="color:#c62828; border-color:#c62828;">✕ Ajukan Pembatalan</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="public-annotation-panel" style="width:480px;">
            <div class="callout-item" style="top: 40px;">
                Pencarian mandiri oleh tamu via Kode Pesanan + No. WhatsApp (FR-27)
            </div>
            <div class="callout-item" style="top: 160px;">
                Visualisasi stepper progres tahapan status reservasi real-time (FR-27)
            </div>
            <div class="callout-item" style="top: 280px;">
                Countdown timer 5 jam batas bayar DP & status verifikasi (FR-13, FR-19)
            </div>
            <div class="callout-item" style="top: 380px;">
                Akses pengajuan pembatalan mandiri bagi tamu sebelum check-in (FR-20)
            </div>
        </div>
    </div>
</div>
</body>
</html>
""",

    # 6. WF10: Kelola Pembatalan
    "WF10-kelola-pembatalan.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}</style></head>
<body>
<div class="admin-layout">
    <div class="sidebar">
        <div class="sidebar-logo">
            <div class="logo-box">LOGO</div>
            <div style="font-weight:bold; font-size:13px;">ADMIN CENDANA</div>
        </div>
        <div class="sidebar-nav">
            <div class="nav-item"><div class="nav-icon"></div> Dashboard</div>
            <div class="nav-item active"><div class="nav-icon"></div> Reservasi</div>
            <div class="nav-item"><div class="nav-icon"></div> Kamar</div>
            <div class="nav-item"><div class="nav-icon"></div> Verifikasi bayar</div>
            <div class="nav-item"><div class="nav-icon"></div> Laporan</div>
            <div class="nav-item"><div class="nav-icon"></div> Konten CMS</div>
        </div>
    </div>
    <div class="main-content">
        <div class="topbar">
            <div class="page-title">Pengelolaan Pembatalan Reservasi</div>
            <div class="user-badge">Manajemen Pembatalan</div>
        </div>
        <div class="content-wrapper">
            <div class="work-area" style="flex-direction:row; gap:16px;">
                <!-- Left: Tamu Form -->
                <div class="card-box" style="flex:1; display:flex; flex-direction:column; gap:10px;">
                    <div style="font-size:14px; font-weight:bold; border-bottom:1.5px solid #111; padding-bottom:6px;">
                        [Sisi Tamu] Form Pengajuan Batal
                    </div>

                    <div class="form-group">
                        <div class="form-label">Kode Pesanan</div>
                        <div class="form-input">HSC-2026-002 (Kamar Mawar)</div>
                    </div>

                    <div class="form-group">
                        <div class="form-label">Alasan Pembatalan (Wajib)</div>
                        <div class="form-input" style="height:60px;">Ada tugas mendadak ke luar kota dari kantor.</div>
                    </div>

                    <div style="border:1px dashed #aaa; padding:8px; font-size:11px; background:#f9f9f9;">
                        <b>Kebijakan Refund:</b> Penyelesaian refund diselesaikan manual dengan pemilik (BR-08).
                    </div>

                    <button class="btn-solid" style="background:#b71c1c; border-color:#b71c1c; margin-top:auto; padding:8px;">
                        Kirim Permohonan Pembatalan
                    </button>
                </div>

                <!-- Right: Admin Approval -->
                <div class="card-box" style="flex:1.4; display:flex; flex-direction:column; gap:10px;">
                    <div style="font-size:14px; font-weight:bold; border-bottom:1.5px solid #111; padding-bottom:6px;">
                        [Sisi Admin] Permohonan Pembatalan
                    </div>

                    <table class="table-wire" style="font-size:12px;">
                        <thead>
                            <tr>
                                <th>Kode</th>
                                <th>Nama Tamu</th>
                                <th>Jadwal</th>
                                <th>Alasan</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><b>HSC-2026-002</b></td>
                                <td>Budi S.</td>
                                <td>20-22 Nov</td>
                                <td>Tugas mendadak kantor</td>
                                <td>
                                    <button class="btn-small" style="background:#e8f5e9; color:#2e7d32;">✓ Setujui</button>
                                    <button class="btn-small" style="background:#ffebee; color:#c62828;">✕ Tolak</button>
                                </td>
                            </tr>
                            <tr>
                                <td><b>HSC-2026-005</b></td>
                                <td>Siti R.</td>
                                <td>25-27 Nov</td>
                                <td>Kendaraan rusak</td>
                                <td>
                                    <button class="btn-small" style="background:#e8f5e9; color:#2e7d32;">✓ Setujui</button>
                                    <button class="btn-small" style="background:#ffebee; color:#c62828;">✕ Tolak</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div style="border:1px solid #111; padding:8px; background:#fafafa; font-size:11px; margin-top:auto;">
                        ℹ️ <b>Dampak Persetujuan:</b> Status menjadi <i>DIBATALKAN</i>, kamar dibuka di kalender, & WA terkirim otomatis (FR-21).
                    </div>
                </div>
            </div>
            <div class="annotation-panel">
                <div class="callout-item" style="top: 35px;">
                    Pengajuan pembatalan mandiri sebelum check-in (FR-20)
                </div>
                <div class="callout-item" style="top: 140px;">
                    Persetujuan / penolakan pembatalan oleh admin (FR-21)
                </div>
                <div class="callout-item" style="top: 250px;">
                    Pelepasan kunci kamar otomatis ke status tersedia (FR-21)
                </div>
                <div class="callout-item" style="top: 360px;">
                    Notifikasi konfirmasi pembatalan otomatis via WhatsApp (FR-25, FR-26)
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
""",

    # 7. WF11: Laporan & Pendapatan
    "WF11-laporan-dan-pendapatan.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}
.metric-box {{
    border: 1.5px solid #111;
    padding: 12px 14px;
    background: #fff;
    flex: 1;
}}
</style></head>
<body>
<div class="admin-layout">
    <div class="sidebar">
        <div class="sidebar-logo">
            <div class="logo-box">LOGO</div>
            <div style="font-weight:bold; font-size:13px;">ADMIN CENDANA</div>
        </div>
        <div class="sidebar-nav">
            <div class="nav-item"><div class="nav-icon"></div> Dashboard</div>
            <div class="nav-item"><div class="nav-icon"></div> Reservasi</div>
            <div class="nav-item"><div class="nav-icon"></div> Kamar</div>
            <div class="nav-item"><div class="nav-icon"></div> Verifikasi bayar</div>
            <div class="nav-item active"><div class="nav-icon"></div> Laporan</div>
            <div class="nav-item"><div class="nav-icon"></div> Konten CMS</div>
        </div>
    </div>
    <div class="main-content">
        <div class="topbar">
            <div class="page-title">Laporan Reservasi & Pendapatan</div>
            <div style="display:flex; gap:8px;">
                <button class="btn-outline" style="padding:6px 14px;">📥 Ekspor Excel (.xlsx)</button>
                <button class="btn-solid" style="padding:6px 14px;">📄 Cetak PDF Resmi</button>
            </div>
        </div>
        <div class="content-wrapper">
            <div class="work-area">
                <!-- Filter Bar -->
                <div style="display:flex; justify-content:space-between; align-items:center; border:1px solid #111; padding:10px 14px; background:#f9f9f9;">
                    <div style="display:flex; gap:12px; align-items:center; font-size:13px;">
                        <b>Periode:</b>
                        <div class="form-select" style="padding:5px 10px;">Bulan Ini (November 2026) ▾</div>
                        <span>Rentang:</span>
                        <div class="form-input" style="padding:5px 8px; width:100px;">01/11/2026</div>
                        <span>s/d</span>
                        <div class="form-input" style="padding:5px 8px; width:100px;">30/11/2026</div>
                    </div>
                    <button class="btn-small" style="padding:5px 12px;">Filter</button>
                </div>

                <!-- Metric Cards -->
                <div style="display:flex; gap:12px;">
                    <div class="metric-box">
                        <div style="font-size:11px; color:#555;">Total Tamu Menginap</div>
                        <div style="font-size:22px; font-weight:bold; margin-top:2px;">54 Tamu</div>
                    </div>
                    <div class="metric-box">
                        <div style="font-size:11px; color:#555;">Transaksi Selesai/Lunas</div>
                        <div style="font-size:22px; font-weight:bold; margin-top:2px;">26 Reservasi</div>
                    </div>
                    <div class="metric-box">
                        <div style="font-size:11px; color:#555;">Tingkat Okupansi Kamar</div>
                        <div style="font-size:22px; font-weight:bold; margin-top:2px; color:#2e7d32;">82.4%</div>
                    </div>
                    <div class="metric-box">
                        <div style="font-size:11px; color:#555;">Total Pendapatan Bersih</div>
                        <div style="font-size:22px; font-weight:bold; margin-top:2px;">Rp 18.250.000</div>
                    </div>
                </div>

                <!-- Table -->
                <table class="table-wire" style="font-size:12px;">
                    <thead>
                        <tr>
                            <th>Tgl Booking</th>
                            <th>Kode Pesanan</th>
                            <th>Nama Tamu</th>
                            <th>Kamar</th>
                            <th>Channel</th>
                            <th>Total Biaya</th>
                            <th>DP Masuk</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>02/11/2026</td>
                            <td>HSC-2026-001</td>
                            <td>Ahmad Fauzi</td>
                            <td>Kamar Mawar</td>
                            <td>Website</td>
                            <td>Rp 700.000</td>
                            <td>Rp 350.000</td>
                            <td><span style="border:1px solid #111; padding:1px 5px; background:#e8f5e9;">Lunas</span></td>
                        </tr>
                        <tr>
                            <td>04/11/2026</td>
                            <td>HSC-2026-002</td>
                            <td>Citra Dewi</td>
                            <td>Kamar Melati</td>
                            <td>WhatsApp</td>
                            <td>Rp 400.000</td>
                            <td>Rp 200.000</td>
                            <td><span style="border:1px solid #111; padding:1px 5px; background:#e8f5e9;">Lunas</span></td>
                        </tr>
                        <tr>
                            <td>05/11/2026</td>
                            <td>HSC-2026-003</td>
                            <td>Doni Kusuma</td>
                            <td>Kamar Cempaka</td>
                            <td>Traveloka</td>
                            <td>Rp 1.100.000</td>
                            <td>Rp 550.000</td>
                            <td><span style="border:1px solid #111; padding:1px 5px; background:#e8f5e9;">Lunas</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="annotation-panel">
                <div class="callout-item" style="top: 25px;">
                    Filter periode fleksibel (harian, bulanan, kustom) (FR-28)
                </div>
                <div class="callout-item" style="top: 110px;">
                    Perhitungan tingkat okupansi & omzet bersih (FR-28)
                </div>
                <div class="callout-item" style="top: 210px;">
                    Rekapitulasi transaksi terkonfirmasi/lunas (FR-28)
                </div>
                <div class="callout-item" style="top: 310px;">
                    Ekspor rekapitulasi data ke format Excel (.xlsx) & PDF (FR-29)
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
""",

    # 8. WF12: CMS Wisata & Profil
    "WF12-cms-wisata-dan-profil.png": f"""<!DOCTYPE html>
<html>
<head><style>{COMMON_CSS}</style></head>
<body>
<div class="admin-layout">
    <div class="sidebar">
        <div class="sidebar-logo">
            <div class="logo-box">LOGO</div>
            <div style="font-weight:bold; font-size:13px;">ADMIN CENDANA</div>
        </div>
        <div class="sidebar-nav">
            <div class="nav-item"><div class="nav-icon"></div> Dashboard</div>
            <div class="nav-item"><div class="nav-icon"></div> Reservasi</div>
            <div class="nav-item"><div class="nav-icon"></div> Kamar</div>
            <div class="nav-item"><div class="nav-icon"></div> Verifikasi bayar</div>
            <div class="nav-item"><div class="nav-icon"></div> Laporan</div>
            <div class="nav-item active"><div class="nav-icon"></div> Konten CMS</div>
        </div>
    </div>
    <div class="main-content">
        <div class="topbar">
            <div class="page-title">Manajemen Konten & Destinasi Wisata</div>
            <button class="btn-solid">+ Tambah Destinasi Wisata</button>
        </div>
        <div class="content-wrapper">
            <div class="work-area" style="flex-direction:row; gap:16px;">
                <!-- Profil Homestay -->
                <div class="card-box" style="flex:1; display:flex; flex-direction:column; gap:10px;">
                    <div style="font-size:14px; font-weight:bold; border-bottom:1.5px solid #111; padding-bottom:6px;">
                        Profil & Aturan Homestay
                    </div>

                    <div class="form-group">
                        <div class="form-label">Nama Penginapan</div>
                        <div class="form-input">Homestay Cendana Sawahlunto</div>
                    </div>

                    <div class="form-group">
                        <div class="form-label">Alamat Lengkap</div>
                        <div class="form-input">Jl. Cendana No. 12, Sawahlunto</div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                        <div class="form-group">
                            <div class="form-label">Check-In</div>
                            <div class="form-input">14:00 WIB</div>
                        </div>
                        <div class="form-group">
                            <div class="form-label">Check-Out</div>
                            <div class="form-input">12:00 WIB</div>
                        </div>
                    </div>

                    <div class="form-group">
                        <div class="form-label">Aturan & Syariah</div>
                        <div class="form-input" style="height:50px;">Pasangan wajib tunjukkan bukti nikah/KTP. Dilarang merokok.</div>
                    </div>

                    <button class="btn-solid" style="margin-top:auto; padding:8px;">Simpan Profil</button>
                </div>

                <!-- Destinasi Wisata -->
                <div class="card-box" style="flex:1.4; display:flex; flex-direction:column; gap:10px;">
                    <div style="font-size:14px; font-weight:bold; border-bottom:1.5px solid #111; padding-bottom:6px;">
                        Rekomendasi Wisata Sekitar Homestay
                    </div>

                    <table class="table-wire" style="font-size:12px;">
                        <thead>
                            <tr>
                                <th style="width:60px;">Foto</th>
                                <th>Nama Wisata</th>
                                <th>Jarak</th>
                                <th>Deskripsi</th>
                                <th style="width:90px;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><div class="img-placeholder" style="height:35px;"></div></td>
                                <td><b>Museum Kereta Api</b></td>
                                <td>1.2 km</td>
                                <td>Lokomotif uap Mak Itam.</td>
                                <td>
                                    <button class="btn-small">Edit</button>
                                    <button class="btn-small">Hapus</button>
                                </td>
                            </tr>
                            <tr>
                                <td><div class="img-placeholder" style="height:35px;"></div></td>
                                <td><b>Lubang Mbah Soero</b></td>
                                <td>0.8 km</td>
                                <td>Terowongan tambang kolonial.</td>
                                <td>
                                    <button class="btn-small">Edit</button>
                                    <button class="btn-small">Hapus</button>
                                </td>
                            </tr>
                            <tr>
                                <td><div class="img-placeholder" style="height:35px;"></div></td>
                                <td><b>Danau Biru</b></td>
                                <td>8.5 km</td>
                                <td>Danau bekas galian tambang.</td>
                                <td>
                                    <button class="btn-small">Edit</button>
                                    <button class="btn-small">Hapus</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div style="border:1px dashed #aaa; padding:8px; font-size:11px; background:#fbfbfb; margin-top:auto;">
                        ℹ️ Wisata akan tampil di beranda publik untuk memandu calon tamu (FR-30).
                    </div>
                </div>
            </div>
            <div class="annotation-panel">
                <div class="callout-item" style="top: 35px;">
                    Pengaturan profil, alamat, jam check-in/out, & aturan (FR-30)
                </div>
                <div class="callout-item" style="top: 140px;">
                    Pengelolaan konten rekomendasi destinasi wisata sekitar (FR-30)
                </div>
                <div class="callout-item" style="top: 250px;">
                    Informasi jarak tempuh dari homestay & galeri foto (FR-30)
                </div>
                <div class="callout-item" style="top: 360px;">
                    Pembaruan otomatis konten di beranda depan publik (FR-30)
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
"""
}

def main():
    print("=== Memperbarui 8 Wireframe dengan Layout Rapi Bebas Overlap ===")
    temp_dir = os.path.join(OUTPUT_DIR, "_temp_html")
    os.makedirs(temp_dir, exist_ok=True)

    for filename, html_content in WIREFRAMES.items():
        html_file = os.path.join(temp_dir, filename.replace(".png", ".html"))
        png_file = os.path.join(OUTPUT_DIR, filename)

        with open(html_file, "w", encoding="utf-8") as f:
            f.write(html_content)

        cmd = [
            CHROME_PATH,
            "--headless",
            "--disable-gpu",
            "--no-sandbox",
            "--window-size=1440,900",
            f"--screenshot={png_file}",
            html_file
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0 and os.path.exists(png_file):
            size_kb = os.path.getsize(png_file) / 1024
            print(f"  [OK] {filename} updated ({size_kb:.1f} KB)")
        else:
            print(f"  [FAIL] {filename}: {res.stderr}")

    for f in os.listdir(temp_dir):
        os.remove(os.path.join(temp_dir, f))
    os.rmdir(temp_dir)
    print("=== SELESAI: Seluruh Wireframe Rapi Berhasil Digenerate! ===")

if __name__ == "__main__":
    main()
