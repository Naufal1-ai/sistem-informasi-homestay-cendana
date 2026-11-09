# Spesifikasi Kebutuhan Sistem
## Sistem Informasi Homestay Cendana Kota Sawahlunto

---

### 4.1 Kebutuhan Fungsional

| Kode | Modul | Kebutuhan | Prioritas |
| :--- | :--- | :--- | :--- |
| **FR-01** | Umum | Sistem menyediakan formulir login (username dan kata sandi) untuk Admin/Pemilik. Jika data valid, sesi disimpan di cookie *HttpOnly* dan pengguna dialihkan ke halaman dasbor admin; jika salah, sistem menampilkan pesan galat generik *"Username atau kata sandi salah"*. | High |
| **FR-02** | Umum | Sistem memproteksi seluruh rute dan API khusus admin: setiap permintaan tanpa sesi autentikasi yang valid otomatis dialihkan (*redirect*) ke `/login` dan endpoint API mengembalikan kode status HTTP 401 Unauthorized. | High |
| **FR-03** | Umum | Sistem menyediakan fitur *logout* yang menghapus cookie sesi, menghentikan sesi aktif di sisi server, dan mengalihkan pengguna kembali ke halaman login. | High |
| **FR-04** | Dasbor | Sistem menampilkan kartu ringkasan metrik utama pada dasbor admin: total reservasi aktif bulan ini, reservasi berstatus *Menunggu Verifikasi*, jadwal tamu *Check-in* hari ini, jadwal tamu *Check-out* hari ini, dan total estimasi pendapatan bulan berjalan. | High |
| **FR-05** | Dasbor | Sistem menampilkan kalender interaktif jadwal masuk/keluar (*check-in/check-out*) serta kamar yang sedang diblokir atau terisi pada dasbor admin untuk memudahkan pemantauan harian. | High |
| **FR-06** | Dasbor | Sistem menampilkan daftar peringatan (*alert*) reservasi yang memerlukan tindakan segera: reservasi yang mendekati batas waktu DP (5 jam) dan reservasi dengan bukti pembayaran yang belum diverifikasi. | Medium |
| **FR-07** | Kamar | Sistem menyediakan pengelolaan data kamar (tambah, lihat, ubah, nonaktifkan) yang mencakup nama kamar, tipe kamar, kapasitas tamu, harga per malam, deskripsi, fasilitas pendukung, dan galeri foto kamar. | High |
| **FR-08** | Kamar | Sistem menerapkan mekanisme *soft delete* (`status_aktif = false`) pada kamar yang dinonaktifkan agar data riwayat transaksi dan reservasi lampau yang berelasi dengan kamar tersebut tidak hilang. Kamar nonaktif tidak akan muncul pada katalog publik. | High |
| **FR-09** | Ketersediaan | Sistem menyediakan fitur pencarian ketersediaan kamar secara publik berdasarkan input tanggal *check-in*, tanggal *check-out*, dan jumlah tamu, serta menampilkan daftar kamar yang siap dipesan beserta rincian tarifnya. | High |
| **FR-10** | Ketersediaan | Sistem secara otomatis memvalidasi tumpang tindih tanggal: kamar dinyatakan tidak tersedia jika pada rentang tanggal yang dipilih telah terdapat reservasi berstatus aktif (*Menunggu DP*, *Menunggu Verifikasi*, *Dikonfirmasi*, *Check-in*) atau sedang dalam status *Blokir Tanggal*. | High |
| **FR-11** | Reservasi Tamu | Sistem menyediakan formulir pemesanan kamar mandiri bagi calon tamu dengan mengisi data identitas (nama lengkap, nomor WhatsApp, email opsional, catatan khusus) serta memilih satu atau beberapa kamar yang tersedia. | High |
| **FR-12** | Reservasi Tamu | Sistem membuat rekaman reservasi baru dengan menghasilkan `kode_pesanan` unik otomatis, menghitung total biaya sewa, menetapkan status reservasi menjadi `MENUNGGU_DP`, dan mengunci kamar sementara selama 5 jam sejak waktu pembuatan. | High |
| **FR-13** | Pembayaran | Sistem menampilkan informasi rekening bank tujuan transfer dan QRIS statis homestay, instruksi transfer, nominal minimal DP (down payment), dan *countdown timer* batas waktu pembayaran 5 jam pada halaman detail reservasi tamu. | High |
| **FR-14** | Pembayaran | Sistem menyediakan antarmuka unggah bukti transfer pembayaran DP dan pelunasan bagi tamu (format file: JPG, JPEG, PNG, PDF; batas ukuran maksimal 2 MB) dan memperbarui status pembayaran menjadi `MENUNGGU_VERIFIKASI`. | High |
| **FR-15** | Verifikasi DP | Sistem menampilkan daftar reservasi berstatus *Menunggu Verifikasi* lengkap dengan pratinjau bukti transfer agar Admin dapat memeriksa keabsahan pembayaran berdasarkan mutasi rekening. | High |
| **FR-16** | Verifikasi DP | Sistem memungkinkan Admin mengonfirmasi pembayaran DP valid: sistem memperbarui status reservasi menjadi `DIKONFIRMASI`, mencatat jumlah pembayaran masuk, menghitung sisa tagihan, dan mengunci tanggal kamar di kalender secara permanen. | High |
| **FR-17** | Verifikasi DP | Sistem memungkinkan Admin menolak bukti pembayaran DP yang tidak valid dengan memasukkan alasan penolakan wajib: sistem mengubah status pembayaran menjadi `DITOLAK`, status reservasi menjadi `DP_DITOLAK`, serta meminta tamu mengunggah ulang bukti valid. | High |
| **FR-18** | Pembayaran | Sistem menyediakan pencatatan pembayaran pelunasan saat tamu *check-in* atau sebelum *check-out* baik secara tunai maupun transfer non-tunai, mengubah status pembayaran menjadi `LUNAS`, dan memperbarui sisa tagihan menjadi Rp 0. | High |
| **FR-19** | Otomasi Batal | Sistem menjalankan proses terjadwal (*scheduled background job*) setiap 5–10 menit untuk membatalkan otomatis reservasi berstatus `MENUNGGU_DP` yang melewati batas waktu 5 jam tanpa unggahan bukti transfer, melepaskan kunci kamar kembali ke status tersedia, dan mengubah status menjadi `DIBATALKAN`. | High |
| **FR-20** | Pembatalan | Sistem menyediakan formulir pengajuan pembatalan reservasi oleh tamu dengan memasukkan kode pesanan, nomor WhatsApp, dan alasan pembatalan (hanya berlaku jika status masih `DIKONFIRMASI` dan belum melewati tanggal *check-in*), mengubah status menjadi `DIAJUKAN_BATAL`. | Medium |
| **FR-21** | Pembatalan | Sistem menyediakan antarmuka bagi Admin untuk menyetujui atau menolak pengajuan pembatalan tamu. Jika disetujui, status reservasi menjadi `DIBATALKAN` dan jadwal kamar dilepas; jika ditolak, status reservasi kembali ke `DIKONFIRMASI` beserta alasan penolakan. | Medium |
| **FR-22** | Reservasi Manual | Sistem menyediakan fitur bagi Admin untuk memasukkan reservasi secara manual dari berbagai saluran eksternal (Walk-in, WhatsApp, telepon, Traveloka, Tiket.com) dengan validasi ketersediaan kamar yang sama persis dengan alur reservasi publik. | High |
| **FR-23** | Blokir Tanggal | Sistem menyediakan fitur pemblokiran tanggal kamar tertentu oleh Admin untuk keperluan renovasi/perawatan (*maintenance*) atau penggunaan pribadi pemilik homestay, disertai pencatatan alasan blokir dan tanggal mulai hingga selesai. | High |
| **FR-24** | Blokir Tanggal | Sistem menolak pembuatan blokir tanggal baru apabila rentang tanggal yang dipilih bertabrakan dengan reservasi tamu yang sudah terkonfirmasi, dengan menampilkan notifikasi konflik jadwal. | High |
| **FR-25** | Notifikasi WA | Sistem secara otomatis mengirimkan pesan notifikasi WhatsApp via WhatsApp Gateway API kepada calon tamu berisi: rincian booking dan batas waktu DP 5 jam, instruksi upload bukti bayar, konfirmasi saat DP diterima, notifikasi penolakan bukti bayar, pengingat pelunasan, dan notifikasi pembatalan. | High |
| **FR-26** | Notifikasi WA | Sistem secara otomatis mengirimkan notifikasi WhatsApp kepada nomor Admin setiap kali ada pemesanan baru masuk, ada bukti transfer baru yang diunggah dan perlu diverifikasi, serta saat tamu mengajukan pembatalan. | High |
| **FR-27** | Lacak Status | Sistem menyediakan fitur pelacakan reservasi mandiri oleh tamu (*tracking page*) hanya dengan memasukkan `kode_pesanan` unik dan nomor WhatsApp untuk melihat status verifikasi, sisa tagihan, dan rincian kamar tanpa perlu mendaftar akun. | High |
| **FR-28** | Laporan | Sistem menyajikan laporan reservasi dan pendapatan berdasarkan filter rentang tanggal (harian, mingguan, bulanan, atau rentang tanggal bebas), menampilkan total tamu, total transaksi terkonfirmasi/lunas, rata-rata tingkat hunian (*occupancy rate*), dan total pendapatan bersih. | High |
| **FR-29** | Laporan | Sistem menyediakan fitur cetak langsung serta ekspor data laporan rekap reservasi dan keuangan ke format Excel (.xlsx) dan PDF dengan kop surat resmi Homestay Cendana. | Medium |
| **FR-30** | Konten CMS | Sistem menyediakan fitur pengelolaan profil homestay (nama, alamat Sawahlunto, nomor kontak, jam *check-in*/*check-out*, aturan homestay) serta pengelolaan informasi destinasi wisata sekitar (nama destinasi, foto, deskripsi, jarak dari homestay). | Medium |

---

### 5. Kebutuhan Non-Fungsional

| Kode | Kategori | Kebutuhan |
| :--- | :--- | :--- |
| **NFR-01** | Kinerja | Halaman katalog kamar, beranda, dan form reservasi publik dimuat dalam waktu $\le$ 3 detik pada kondisi koneksi internet seluler standar (3G/4G). |
| **NFR-02** | Kinerja | Proses pencarian dan pengecekan ketersediaan kamar pada tanggal yang dipilih memberikan respons dalam waktu < 1,5 detik. |
| **NFR-03** | Kinerja | Pembuatan reservasi baru beserta pembuatan *countdown timer* 5 jam dan penguncian kamar sementara selesai dalam waktu $\le$ 2 detik. |
| **NFR-04** | Kinerja | Basis data memiliki indeks khusus pada kolom kunci pencarian (`kode_pesanan`, `tanggal_check_in`, `tanggal_check_out`, `id_kamar`, `status_reservasi`, `no_whatsapp`) agar kecepatan query tetap optimal seiring pertambahan riwayat reservasi. |
| **NFR-05** | Integritas data | Seluruh proses yang melibatkan alokasi kamar dan perubahan status pembayaran dijalankan dalam transaksi atomik (*database transaction* dengan prinsip ACID). Jika salah satu tahapan penulisan data gagal, seluruh perubahan dibatalkan (*rollback*) guna mencegah terjadinya pemesanan ganda (*double booking*) pada kamar dan tanggal yang sama. |
| **NFR-06** | Integritas data | Data kamar, tamu, dan transaksi pembayaran yang telah memiliki relasi historis tidak dihapus secara permanen (*hard delete*), melainkan menggunakan penanda status aktif (*soft delete*) untuk menjamin keabsahan audit laporan keuangan. |
| **NFR-07** | Integritas data | Seluruh formulir input divalidasi secara ketat di sisi klien (antarmuka) dan sisi server (skema validasi backend) sebelum diproses ke database; format nomor WhatsApp dinormalisasi ke format standar internasional (contoh: `628xxxxxxxxxx`). |
| **NFR-08** | Keamanan | Halaman admin, endpoint API mutasi data, dan unduhan laporan hanya dapat diakses setelah melewati autentikasi sesi Admin yang valid (mekanisme: FR-02). |
| **NFR-09** | Keamanan | Kata sandi akun Admin disimpan dalam basis data menggunakan algoritma *hashing* yang aman (*bcrypt* atau *argon2*) dengan *salt rounds* $\ge$ 10, tanpa pernah menyimpan teks asli (*plaintext*). |
| **NFR-10** | Keamanan | Cookie sesi admin dikonfigurasi dengan atribut keamanan tinggi: `HttpOnly` (mencegah pencurian skrip XSS), `SameSite=Lax` (mencegah serangan CSRF), dan `Secure` aktif saat berjalan pada protokol HTTPS. |
| **NFR-11** | Keamanan | Sesi aktif Admin kedaluwarsa secara otomatis (*auto-logout*) setelah 60 menit tidak ada aktivitas interaksi dari pengguna demi melindungi keamanan akses dasbor. |
| **NFR-12** | Keamanan | Sistem membatasi percobaan login yang salah (*rate limiting* / proteksi *brute force*): akun atau alamat IP dikunci sementara selama 5 menit setelah 5 kali kegagalan login berturut-turut. |
| **NFR-13** | Keamanan | File bukti transfer yang diunggah tamu divalidasi tipe MIME dan ekstensinya hanya untuk gambar/PDF, serta disimpan dengan nama berkas unik yang diacak (*hash/UUID*) untuk mencegah kerentanan eksekusi berkas berbahaya (*arbitrary file upload*). |
| **NFR-14** | Kualitas | Antarmuka pengguna (*UI/UX*) dirancang responsif menggunakan prinsip *mobile-first design*, tampil proporsional dan berfungsi lancar pada rentang resolusi layar ponsel pintar (lebar mulai 360 px) hingga layar monitor desktop (1920 px). |
| **NFR-15** | Kualitas | Antarmuka alur pemesanan kamar mudah digunakan (*usability*): calon tamu dapat menyelesaikan alur reservasi mulai dari pemilihan tanggal, pemilihan kamar, hingga pengisian identitas rata-rata dalam waktu $\le$ 2 menit. |
| **NFR-16** | Kualitas | Sistem memiliki tingkat ketersediaan layanan (*availability*) minimal 98% selama jam operasional dan menyediakan penanganan galat yang ramah pengguna (*user-friendly error message*) tanpa menampilkan *stack trace* internal ke publik. |
| **NFR-17** | Kualitas | Struktur kode program disusun secara modular memisahkan lapisan tampilan/antarmuka (*frontend/components*), lapisan rute dan logika kontrol (*controllers/routes/API*), model basis data (*models/migrations*), dan modul integrasi pihak ketiga (*services/whatsapp*). |
| **NFR-18** | Kualitas | Pengiriman notifikasi WhatsApp berjalan secara asinkron (*asynchronous queue/background process*) sehingga kegagalan koneksi API WhatsApp gateway pihak ketiga tidak menghambat alur penyimpanan reservasi utama di sistem. |

