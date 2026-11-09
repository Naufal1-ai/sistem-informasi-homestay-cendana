import os
import subprocess
import pypdf

# HTML Template
html_content = """<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Kebutuhan Fungsional dan Non-Fungsional - Homestay Cendana</title>
    <style>
        @page {
            size: letter landscape;
            margin: 0.8in 0.9in 0.8in 0.9in;
        }

        body {
            font-family: "Times New Roman", Times, serif;
            font-size: 12pt;
            line-height: 1.25;
            color: #000;
            background: #fff;
            margin: 0;
            padding: 0;
        }

        h2 {
            font-size: 12pt;
            font-weight: normal;
            margin-top: 0;
            margin-bottom: 12pt;
        }

        .section-title {
            font-size: 12pt;
            font-weight: normal;
            margin-top: 0;
            margin-bottom: 12pt;
        }

        .page-break {
            page-break-before: always;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #000;
            font-size: 12pt;
            margin-bottom: 16pt;
        }

        th, td {
            border: 1px solid #000;
            padding: 4.5pt 6pt;
            vertical-align: top;
            text-align: left;
        }

        th {
            font-weight: normal;
        }

        /* Specific Column Widths */
        .col-kode {
            width: 9%;
            white-space: nowrap;
        }

        .col-modul {
            width: 11%;
        }

        .col-kategori {
            width: 13%;
        }

        .col-kebutuhan-fr {
            width: 71%;
            text-align: justify;
        }

        .col-kebutuhan-nfr {
            width: 78%;
            text-align: justify;
        }

        .col-prioritas {
            width: 9%;
            white-space: nowrap;
        }

        tr {
            page-break-inside: avoid;
        }
    </style>
</head>
<body>

    <div class="section-title">4.1 Kebutuhan Fungsional</div>

    <table>
        <thead>
            <tr>
                <th class="col-kode">Kode</th>
                <th class="col-modul">Modul</th>
                <th class="col-kebutuhan-fr">Kebutuhan</th>
                <th class="col-prioritas">Prioritas</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="col-kode">FR-01</td>
                <td class="col-modul">Umum</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan formulir login (username dan kata sandi) untuk Admin/Pemilik. Jika valid, sesi disimpan di cookie HttpOnly dan pengguna dialihkan ke dasbor; jika salah, tampil pesan generik "Username atau kata sandi salah".</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-02</td>
                <td class="col-modul">Umum</td>
                <td class="col-kebutuhan-fr">Sistem memproteksi seluruh rute dan API khusus admin: tanpa sesi valid, halaman dialihkan (redirect) ke /login dan API mengembalikan HTTP 401.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-03</td>
                <td class="col-modul">Umum</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan logout yang menghapus cookie sesi, menonaktifkan sesi di server, dan mengalihkan pengguna ke /login.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-04</td>
                <td class="col-modul">Dasbor</td>
                <td class="col-kebutuhan-fr">Sistem menampilkan lima kartu ringkasan di dasbor: total reservasi aktif bulan ini, reservasi Menunggu Verifikasi, jadwal Check-in hari ini, jadwal Check-out hari ini, dan estimasi omzet bulan berjalan (rupiah).</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-05</td>
                <td class="col-modul">Dasbor</td>
                <td class="col-kebutuhan-fr">Sistem menampilkan kalender interaktif jadwal masuk/keluar (check-in/check-out) dan kamar yang sedang terisi atau diblokir untuk memudahkan pemantauan harian oleh Admin.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-06</td>
                <td class="col-modul">Dasbor</td>
                <td class="col-kebutuhan-fr">Sistem menampilkan panel peringatan di dasbor: reservasi yang mendekati batas waktu DP (5 jam) dan bukti transfer baru yang belum diverifikasi.</td>
                <td class="col-prioritas">Medium</td>
            </tr>
            <tr>
                <td class="col-kode">FR-07</td>
                <td class="col-modul">Kamar</td>
                <td class="col-kebutuhan-fr">Sistem mengelola data kamar (tambah, lihat, ubah, nonaktifkan) dengan isian nama kamar, tipe, kapasitas, harga per malam, deskripsi, fasilitas pendukung, dan galeri foto kamar.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-08</td>
                <td class="col-modul">Kamar</td>
                <td class="col-kebutuhan-fr">Sistem menerapkan penghapusan kamar berupa soft delete (status_aktif = false); data riwayat reservasi yang berelasi dengan kamar tetap utuh dan kamar nonaktif tidak tampil di katalog publik.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-09</td>
                <td class="col-modul">Ketersediaan</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan pencarian ketersediaan kamar secara publik berdasarkan input tanggal check-in, tanggal check-out, dan jumlah tamu, lalu menampilkan daftar kamar yang siap dipesan beserta rincian tarif.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-10</td>
                <td class="col-modul">Ketersediaan</td>
                <td class="col-kebutuhan-fr">Sistem secara otomatis memvalidasi ketersediaan kamar: kamar dinyatakan tidak tersedia jika terdapat reservasi aktif (Menunggu DP, Menunggu Verifikasi, Dikonfirmasi, Check-in) atau status Blokir Tanggal pada rentang tanggal yang dipilih.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-11</td>
                <td class="col-modul">Reservasi</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan formulir pemesanan kamar mandiri bagi tamu dengan mengisi data identitas (nama lengkap, nomor WhatsApp, email opsional, catatan) serta memilih satu atau beberapa kamar yang tersedia.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-12</td>
                <td class="col-modul">Reservasi</td>
                <td class="col-kebutuhan-fr">Sistem membuat reservasi baru dalam satu transaksi atomik: menghasilkan kode_pesanan unik, menghitung total biaya sewa, menetapkan status MENUNGGU_DP, dan mengunci kamar sementara selama 5 jam sejak waktu pembuatan.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-13</td>
                <td class="col-modul">Pembayaran</td>
                <td class="col-kebutuhan-fr">Sistem menampilkan nomor rekening bank tujuan transfer dan QRIS statis homestay, nominal minimal DP (down payment), serta countdown timer batas waktu pembayaran 5 jam pada halaman detail reservasi tamu.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-14</td>
                <td class="col-modul">Pembayaran</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan antarmuka unggah bukti transfer pembayaran DP dan pelunasan bagi tamu (format JPG, PNG, PDF; maksimal 2 MB) dan mengubah status pembayaran menjadi MENUNGGU_VERIFIKASI.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-15</td>
                <td class="col-modul">Verifikasi</td>
                <td class="col-kebutuhan-fr">Sistem menampilkan daftar reservasi berstatus Menunggu Verifikasi lengkap dengan pratinjau bukti transfer agar Admin dapat memeriksa keabsahan pembayaran berdasarkan mutasi rekening.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-16</td>
                <td class="col-modul">Verifikasi</td>
                <td class="col-kebutuhan-fr">Sistem memungkinkan Admin mengonfirmasi pembayaran DP valid: sistem mengubah status reservasi menjadi DIKONFIRMASI, mencatat pembayaran masuk, menghitung sisa tagihan, dan mengunci tanggal kamar di kalender secara permanen.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-17</td>
                <td class="col-modul">Verifikasi</td>
                <td class="col-kebutuhan-fr">Sistem memungkinkan Admin menolak bukti pembayaran DP yang tidak valid dengan alasan penolakan (wajib): sistem mengubah status menjadi DP_DITOLAK dan meminta tamu mengunggah ulang bukti pembayaran yang valid.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-18</td>
                <td class="col-modul">Pembayaran</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan pencatatan pelunasan saat tamu check-in atau sebelum check-out baik secara tunai maupun transfer non-tunai, mengubah status pembayaran menjadi LUNAS, dan memperbarui sisa tagihan menjadi Rp 0.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-19</td>
                <td class="col-modul">Otomasi</td>
                <td class="col-kebutuhan-fr">Sistem menjalankan proses latar belakang terjadwal (background scheduler) untuk membatalkan otomatis reservasi berstatus MENUNGGU_DP yang melewati batas waktu 5 jam tanpa unggahan bukti transfer, melepaskan kunci kamar, dan mengubah status menjadi DIBATALKAN.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-20</td>
                <td class="col-modul">Pembatalan</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan formulir pengajuan pembatalan reservasi oleh tamu dengan memasukkan kode pesanan, nomor WhatsApp, dan alasan pembatalan (hanya jika berstatus DIKONFIRMASI dan sebelum tanggal check-in), mengubah status menjadi DIAJUKAN_BATAL.</td>
                <td class="col-prioritas">Medium</td>
            </tr>
            <tr>
                <td class="col-kode">FR-21</td>
                <td class="col-modul">Pembatalan</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan antarmuka bagi Admin untuk memutuskan pengajuan pembatalan: jika disetujui, status menjadi DIBATALKAN dan kunci kamar dilepas; jika ditolak, status kembali ke DIKONFIRMASI disertai alasan penolakan.</td>
                <td class="col-prioritas">Medium</td>
            </tr>
            <tr>
                <td class="col-kode">FR-22</td>
                <td class="col-modul">Reservasi</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan fitur bagi Admin untuk memasukkan reservasi secara manual dari saluran eksternal (Walk-in, WhatsApp, telepon, OTA Traveloka / Tiket.com) dengan validasi ketersediaan kamar yang sama persis dengan reservasi publik.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-23</td>
                <td class="col-modul">Blokir</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan fitur pemblokiran tanggal kamar tertentu oleh Admin untuk keperluan renovasi, perawatan, atau pemakaian pribadi pemilik, disertai pencatatan tanggal mulai, tanggal selesai, dan alasan pemblokiran.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-24</td>
                <td class="col-modul">Blokir</td>
                <td class="col-kebutuhan-fr">Sistem menolak pembuatan blokir tanggal baru apabila rentang tanggal yang dipilih bertabrakan dengan reservasi yang sudah terkonfirmasi, serta menampilkan pesan konflik jadwal.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-25</td>
                <td class="col-modul">Notifikasi</td>
                <td class="col-kebutuhan-fr">Sistem secara otomatis mengirim notifikasi WhatsApp kepada tamu: instruksi batas transfer DP 5 jam, konfirmasi penerimaan DP, pemberitahuan bukti bayar ditolak, pengingat pelunasan, dan konfirmasi pembatalan reservasi.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-26</td>
                <td class="col-modul">Notifikasi</td>
                <td class="col-kebutuhan-fr">Sistem secara otomatis mengirim notifikasi WhatsApp ke nomor Admin saat ada pesanan baru masuk, saat bukti transfer baru diunggah dan perlu diverifikasi, serta saat ada pengajuan pembatalan oleh tamu.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-27</td>
                <td class="col-modul">Pelacakan</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan fitur pelacakan status reservasi mandiri oleh tamu dengan memasukkan kode_pesanan dan nomor WhatsApp untuk melihat status verifikasi, sisa tagihan, dan rincian kamar tanpa harus login.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-28</td>
                <td class="col-modul">Laporan</td>
                <td class="col-kebutuhan-fr">Sistem menyajikan laporan reservasi dan pendapatan berdasarkan filter periode (harian, mingguan, bulanan, atau rentang kustom): total tamu, jumlah transaksi terkonfirmasi, tingkat okupansi kamar, dan total omzet bersih.</td>
                <td class="col-prioritas">High</td>
            </tr>
            <tr>
                <td class="col-kode">FR-29</td>
                <td class="col-modul">Laporan</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan fitur cetak langsung dan ekspor laporan penjualan maupun rekap reservasi ke format Excel (.xlsx) atau PDF sesuai filter yang aktif.</td>
                <td class="col-prioritas">Medium</td>
            </tr>
            <tr>
                <td class="col-kode">FR-30</td>
                <td class="col-modul">CMS</td>
                <td class="col-kebutuhan-fr">Sistem menyediakan pengelolaan profil homestay (nama, alamat Sawahlunto, jam check-in/out, aturan) serta pengelolaan destinasi wisata sekitar (nama, foto, deskripsi, jarak dari homestay).</td>
                <td class="col-prioritas">Medium</td>
            </tr>
        </tbody>
    </table>

    <div class="page-break"></div>

    <div class="section-title">5. Kebutuhan Non-Fungsional</div>

    <table>
        <thead>
            <tr>
                <th class="col-kode">Kode</th>
                <th class="col-kategori">Kategori</th>
                <th class="col-kebutuhan-nfr">Kebutuhan</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="col-kode">NFR-01</td>
                <td class="col-kategori">Kinerja</td>
                <td class="col-kebutuhan-nfr">Halaman antarmuka katalog kamar dan formulir reservasi dimuat dalam waktu &le; 3 detik pada koneksi internet biasa.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-02</td>
                <td class="col-kategori">Kinerja</td>
                <td class="col-kebutuhan-nfr">Pencarian kamar dan pengecekan ketersediaan tanggal merespons dalam waktu &lt; 1,5 detik.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-03</td>
                <td class="col-kategori">Kinerja</td>
                <td class="col-kebutuhan-nfr">Penyimpanan reservasi baru beserta penguncian kamar sementara dan pembentukan countdown batas bayar 5 jam selesai dalam waktu &le; 2 detik.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-04</td>
                <td class="col-kategori">Kinerja</td>
                <td class="col-kebutuhan-nfr">Basis data memiliki indeks pada kode_pesanan, tanggal_check_in, tanggal_check_out, id_kamar, status_reservasi, dan no_whatsapp agar kinerja tidak menurun saat data bertambah.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-05</td>
                <td class="col-kategori">Integritas data</td>
                <td class="col-kebutuhan-nfr">Seluruh perubahan status reservasi dan alokasi kamar berjalan dalam transaksi atomik (ACID): reservasi baru (FR-12), konfirmasi DP (FR-16), dan pembatalan (FR-19, FR-21). Jika satu proses gagal, semua dibatalkan (rollback) sehingga tidak terjadi pemesanan ganda (double booking).</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-06</td>
                <td class="col-kategori">Integritas data</td>
                <td class="col-kebutuhan-nfr">Kamar yang sudah berelasi dengan transaksi historis tidak dihapus permanen, melainkan soft delete lewat status_aktif.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-07</td>
                <td class="col-kategori">Integritas data</td>
                <td class="col-kebutuhan-nfr">Seluruh input divalidasi di sisi klien dan sisi server sebelum disimpan; format nomor WhatsApp dinormalisasi otomatis ke standar nomor internasional (628...).</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-08</td>
                <td class="col-kategori">Keamanan</td>
                <td class="col-kebutuhan-nfr">Tidak ada halaman dasbor admin atau API administratif yang dapat diakses tanpa login (mekanisme: FR-02).</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-09</td>
                <td class="col-kategori">Keamanan</td>
                <td class="col-kebutuhan-nfr">Kata sandi disimpan sebagai hash bcrypt dengan salt rounds &ge; 10.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-10</td>
                <td class="col-kategori">Keamanan</td>
                <td class="col-kebutuhan-nfr">Cookie sesi memakai pengaturan HttpOnly, SameSite=Lax, dan Secure pada HTTPS.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-11</td>
                <td class="col-kategori">Keamanan</td>
                <td class="col-kebutuhan-nfr">Sesi berakhir otomatis (auto-logout) setelah 60 menit tanpa aktivitas.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-12</td>
                <td class="col-kategori">Keamanan</td>
                <td class="col-kebutuhan-nfr">Login dikunci selama 5 menit setelah 5 kali percobaan gagal berturut-turut.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-13</td>
                <td class="col-kategori">Keamanan</td>
                <td class="col-kebutuhan-nfr">Berkas bukti transfer yang diunggah divalidasi tipe MIME dan ekstensinya (JPG, PNG, PDF; batas 2 MB) serta disimpan dengan nama berkas acak (UUID/hash) untuk mencegah arbitrary file upload.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-14</td>
                <td class="col-kategori">Kualitas</td>
                <td class="col-kebutuhan-nfr">Antarmuka pengguna responsif dan proporsional pada lebar layar ponsel 360 px hingga monitor desktop 1920 px.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-15</td>
                <td class="col-kategori">Kualitas</td>
                <td class="col-kebutuhan-nfr">Antarmuka pemesanan kamar mudah dipakai: alur pemilihan kamar hingga pengisian identitas rata-rata selesai dalam waktu &le; 2 menit.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-16</td>
                <td class="col-kategori">Kualitas</td>
                <td class="col-kebutuhan-nfr">Sistem tersedia minimal 98% selama jam operasional dan menampilkan pesan galat yang jelas tanpa mengekspos rincian sistem internal ke publik.</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-17</td>
                <td class="col-kategori">Kualitas</td>
                <td class="col-kebutuhan-nfr">Kode sumber modular dan terpisah ke direktori antarmuka (components/views), pengendali logika (controllers/routes), model data (models), dan integrasi pihak ketiga (services/whatsapp).</td>
            </tr>
            <tr>
                <td class="col-kode">NFR-18</td>
                <td class="col-kategori">Kualitas</td>
                <td class="col-kebutuhan-nfr">Pengiriman notifikasi WhatsApp berjalan secara asinkron (background queue) sehingga kegagalan gateway WhatsApp tidak menggagalkan alur penyimpanan reservasi utama.</td>
            </tr>
        </tbody>
    </table>

</body>
</html>
"""

temp_html_path = os.path.abspath("docs/kebutuhan-fungsional-dan-non-fungsional.html")
pdf_output_path = os.path.abspath("docs/kebutuhan-fungsional-dan-non-fungsional.pdf")

with open(temp_html_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"HTML generated at: {temp_html_path}")

chrome_exe = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
cmd = [
    chrome_exe,
    "--headless",
    "--disable-gpu",
    "--no-sandbox",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_output_path}",
    temp_html_path
]

print("Running Chrome to generate PDF...")
res = subprocess.run(cmd, capture_output=True, text=True)
print("Return code:", res.returncode)
print("Stdout:", res.stdout)
print("Stderr:", res.stderr)

if os.path.exists(pdf_output_path):
    reader = pypdf.PdfReader(pdf_output_path)
    print(f"SUCCESS: PDF created at {pdf_output_path}")
    print(f"Total Pages: {len(reader.pages)}")
    for i, p in enumerate(reader.pages):
        print(f"Page {i+1} dimensions: {p.mediabox.width} x {p.mediabox.height}")
else:
    print("FAILED: PDF not created")

