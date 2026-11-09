/**
 * Script Otomatis Pembuatan Use Case Diagram di Enterprise Architect (Sparx Systems)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/usecase-homestay-cendana.md
 *
 * Cara Menjalankan:
 * METODE 1 (Rekomendasi - Dari dalam Enterprise Architect):
 * 1. Buka Enterprise Architect dan buka proyek (.qea / .feap / .eapx).
 * 2. Klik salah satu Package di 'Project Browser' (misal: Model atau Views).
 * 3. Buka Scripting window:
 *    - EA v14/15/16+: Menu "Specialize" -> "Scripts" (atau "Develop" -> "Scripting").
 * 4. Buat script baru: Klik "New Script" -> Pilih bahasa "JavaScript" (atau "JScript").
 * 5. Paste seluruh isi file ini, lalu tekan tombol "Run" (!).
 *
 * METODE 2 (Eksternal via Windows Script Host / CScript):
 * 1. Buka Enterprise Architect dan biarkan project Anda terbuka di layar.
 * 2. Buka terminal (CMD / PowerShell) di folder proyek ini.
 * 3. Jalankan perintah:
 *    cscript scripts/create_usecase_diagram_ea.js
 */

(function () {
    // 1. Inisialisasi Repository EA
    var repo = null;
    var isStandalone = false;

    try {
        if (typeof Repository !== "undefined" && Repository !== null) {
            repo = Repository;
        } else {
            // Berjalan via Windows Script Host (CScript/WScript)
            var eaApp = new ActiveXObject("EA.App");
            repo = eaApp.Repository;
            isStandalone = true;
        }
    } catch (e) {
        log("ERROR: Gagal menghubungkan ke Enterprise Architect.");
        log("Pastikan Enterprise Architect sedang terbuka jika menjalankan via cscript/terminal.");
        log("Detail error: " + e.message);
        return;
    }

    if (!repo) {
        log("ERROR: Repository Enterprise Architect tidak ditemukan.");
        return;
    }

    log("=== Memulai Pembuatan Use Case Diagram: Homestay Cendana ===");

    // 2. Ambil Package yang dipilih user di Project Browser (atau default ke Model pertama)
    var targetPackage = null;
    try {
        targetPackage = repo.GetTreeSelectedPackage();
    } catch (e) {
        // Fallback jika tree tidak sedang fokus
    }

    if (!targetPackage) {
        try {
            if (repo.Models && repo.Models.Count > 0) {
                targetPackage = repo.Models.GetAt(0);
            }
        } catch (e) {
            log("Gagal mengakses Models: " + e.message);
        }
    }

    if (!targetPackage) {
        log("ERROR: Tidak ada package yang dipilih dan model kosong.");
        return;
    }

    log("Package Target: " + targetPackage.Name);

    // 3. Buat Sub-Package Khusus agar rapi
    var pkgName = "Homestay Cendana - Use Case Model";
    var ucPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            ucPackage = p;
            break;
        }
    }

    if (!ucPackage) {
        ucPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        ucPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 4. Buat Diagram Use Case
    var diagName = "Use Case Diagram - Sistem Informasi Homestay Cendana";
    var diagram = null;
    for (var d = 0; d < ucPackage.Diagrams.Count; d++) {
        var existingDiag = ucPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        diagram = ucPackage.Diagrams.AddNew(diagName, "Use Case");
        diagram.Notes = "Diagram Use Case untuk Sistem Informasi Homestay Cendana Kota Sawahlunto berdasarkan spesifikasi dokumen usecase-homestay-cendana.md";
        diagram.Update();
        ucPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Cari atau Buat Elemen
    function getOrCreateElement(pkg, name, type, notes) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === name && el.Type === type) {
                if (notes && el.Notes !== notes) {
                    el.Notes = notes;
                    el.Update();
                }
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(name, type);
        if (notes) newEl.Notes = notes;
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Tambah Relasi Association (Actor <-> UseCase)
    function addAssociation(sourceEl, targetEl) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID && connExisting.Type === "Association") {
                return connExisting;
            }
        }
        var conn = sourceEl.Connectors.AddNew("", "Association");
        conn.SupplierID = targetEl.ElementID;
        conn.Direction = "Unspecified";
        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // Helper: Tambah Relasi «include» (UseCase -> UseCase)
    function addInclude(sourceEl, targetEl) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID &&
                (connExisting.Stereotype === "include" || connExisting.Stereotype === "«include»")) {
                return connExisting;
            }
        }
        // Di EA, UseCase dependency include bertipe "UseCase" atau "Dependency" dengan stereotype "include"
        var conn = sourceEl.Connectors.AddNew("", "UseCase");
        conn.SupplierID = targetEl.ElementID;
        conn.Stereotype = "include";
        conn.Direction = "Source -> Destination";
        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // Helper: Masukkan atau Update Objek di Diagram dengan Posisi Koordinat
    function placeOnDiagram(diag, element, left, top, right, bottom, sequence) {
        var diagObj = null;
        for (var o = 0; o < diag.DiagramObjects.Count; o++) {
            var obj = diag.DiagramObjects.GetAt(o);
            if (obj.ElementID === element.ElementID) {
                diagObj = obj;
                break;
            }
        }
        if (!diagObj) {
            diagObj = diag.DiagramObjects.AddNew("l=" + left + ";r=" + right + ";t=" + top + ";b=" + bottom + ";", "");
            diagObj.ElementID = element.ElementID;
        }
        diagObj.left = left;
        diagObj.top = top;
        diagObj.right = right;
        diagObj.bottom = bottom;
        if (sequence !== undefined && sequence !== null) {
            diagObj.Sequence = sequence;
        }
        diagObj.Update();
        return diagObj;
    }

    // 5. Buat Elemen Actors
    log("Membuat Actors...");
    var actorPengunjung = getOrCreateElement(ucPackage, "Pengunjung (Calon Tamu)", "Actor",
        "Aktor umum yang mengakses homestay, melihat ketersediaan kamar, melakukan booking/reservasi, membayar DP, dan melacak status.");
    var actorAdmin = getOrCreateElement(ucPackage, "Admin / Pemilik", "Actor",
        "Pengelola/Pemilik homestay yang memverifikasi pembayaran DP, mengelola kamar, reservasi offline/OTA, dan konten CMS.");

    // 6. Buat System Boundary
    log("Membuat System Boundary...");
    var boundary = getOrCreateElement(ucPackage, "Sistem Informasi Homestay Cendana Kota Sawahlunto", "Boundary",
        "Batas sistem aplikasi web sistem informasi Homestay Cendana.");

    // 7. Buat Use Cases beserta catatan alur alternatif / bisnisnya
    log("Membuat Use Cases...");
    var ucs = {};

    var ucData = [
        {
            key: "UC01",
            name: "UC-01: Lihat Info Homestay & Kamar",
            notes: "Melihat daftar kamar, fasilitas homestay, foto, harga, dan informasi umum."
        },
        {
            key: "UC02",
            name: "UC-02: Buat Reservasi",
            notes: "Alur Alternatif / Kondisi:\n- Kamar tidak tersedia: Ditolak, tamu diminta memilih tanggal atau kamar lain.\n- Meliputi pengecekan kamar (include UC-12) dan pengiriman notifikasi (include UC-13)."
        },
        {
            key: "UC03",
            name: "UC-03: Bayar DP (Bukti Transfer / QRIS)",
            notes: "Alur Alternatif / Kondisi:\n- Lewat 5 jam tanpa DP: Batal otomatis, kamar dibuka lagi, notifikasi terkirim ke tamu dan admin.\n- Bukti transfer salah format: Tamu diminta unggah ulang file valid."
        },
        {
            key: "UC04",
            name: "UC-04: Lacak Status Reservasi",
            notes: "Tamu memasukkan nomor reservasi/kode booking untuk melihat status:\nMenunggu DP -> Dikonfirmasi -> Check-in -> Selesai."
        },
        {
            key: "UC05",
            name: "UC-05: Login Admin",
            notes: "Autentikasi akun admin/pemilik homestay untuk mengakses panel backend."
        },
        {
            key: "UC06",
            name: "UC-06: Input Reservasi Manual (WA / OTA)",
            notes: "Alur Alternatif / Kondisi:\n- Kamar sudah terisi: Input ditolak, jadwal yang bentrok ditampilkan.\n- Memeriksa ketersediaan kamar (include UC-12)."
        },
        {
            key: "UC07",
            name: "UC-07: Verifikasi Pembayaran DP",
            notes: "Alur Alternatif / Kondisi:\n- Bukti tidak valid: Admin menolak dengan alasan, status kembali 'Menunggu DP', tamu diberi notifikasi (include UC-13)."
        },
        {
            key: "UC08",
            name: "UC-08: Kelola Reservasi & Laporan",
            notes: "Melihat daftar seluruh reservasi, filter tanggal, dan mencetak laporan rekapitulasi. Reservasi gagal/batal tidak dimasukkan ke laporan."
        },
        {
            key: "UC09",
            name: "UC-09: Kelola Kamar & Blokir Tanggal",
            notes: "CRUD data kamar, tipe kamar, tarif, foto, serta fitur blokir tanggal saat kamar sedang perbaikan/maintenance."
        },
        {
            key: "UC10",
            name: "UC-10: Lihat Kalender Check-in / Check-out",
            notes: "Visualisasi kalender okupansi jadwal tamu yang sedang check-in, check-out, maupun yang akan datang."
        },
        {
            key: "UC11",
            name: "UC-11: Kelola Konten CMS",
            notes: "Manajemen konten landing page, profil homestay, FAQ, banner, testimoni, dan galeri."
        },
        {
            key: "UC12",
            name: "UC-12: Cek Ketersediaan Kamar",
            notes: "Use case internal untuk memvalidasi apakah kamar kosong pada rentang tanggal check-in dan check-out."
        },
        {
            key: "UC13",
            name: "UC-13: Kirim Notifikasi WhatsApp",
            notes: "Use case otomasi pengiriman pesan notifikasi WhatsApp gateway ke nomor tamu atau admin."
        },
        {
            key: "UC14",
            name: "UC-14: Kelola Pembatalan",
            notes: "Alur Alternatif / Kondisi:\n- Tamu mengajukan batal: Status menjadi 'Diajukan Batal', menunggu admin.\n- Admin menyetujui: Status 'Dibatalkan', kamar dibuka lagi, notifikasi terkirim (include UC-13).\n- Admin menolak: Status reservasi tetap, tamu diberi alasan penolakan.\n- Reservasi sudah check-in: Pembatalan tidak dapat dilakukan.\n- Refund tidak diatur di sistem; diurus manual oleh pemilik."
        }
    ];

    for (var u = 0; u < ucData.length; u++) {
        var item = ucData[u];
        ucs[item.key] = getOrCreateElement(ucPackage, item.name, "UseCase", item.notes);
    }

    // 8. Buat Relasi Asosiasi Actor -> Use Case
    log("Menghubungkan Actor dengan Use Case...");
    // Relasi Pengunjung
    addAssociation(actorPengunjung, ucs["UC01"]);
    addAssociation(actorPengunjung, ucs["UC02"]);
    addAssociation(actorPengunjung, ucs["UC03"]);
    addAssociation(actorPengunjung, ucs["UC04"]);
    addAssociation(actorPengunjung, ucs["UC14"]);

    // Relasi Admin / Pemilik
    addAssociation(actorAdmin, ucs["UC05"]);
    addAssociation(actorAdmin, ucs["UC06"]);
    addAssociation(actorAdmin, ucs["UC07"]);
    addAssociation(actorAdmin, ucs["UC08"]);
    addAssociation(actorAdmin, ucs["UC09"]);
    addAssociation(actorAdmin, ucs["UC10"]);
    addAssociation(actorAdmin, ucs["UC11"]);
    addAssociation(actorAdmin, ucs["UC14"]);

    // 9. Buat Relasi «include»
    log("Menghubungkan Relasi «include» antar Use Case...");
    addInclude(ucs["UC02"], ucs["UC12"]); // Buat Reservasi include Cek Ketersediaan
    addInclude(ucs["UC02"], ucs["UC13"]); // Buat Reservasi include Kirim Notifikasi WA
    addInclude(ucs["UC06"], ucs["UC12"]); // Input Manual include Cek Ketersediaan
    addInclude(ucs["UC07"], ucs["UC13"]); // Verifikasi DP include Kirim Notifikasi WA
    addInclude(ucs["UC14"], ucs["UC13"]); // Kelola Pembatalan include Kirim Notifikasi WA

    // 10. Mengatur Layout pada Diagram
    log("Menyusun Posisi Layout Elemen pada Diagram...");

    // Catatan koordinat Enterprise Architect:
    // left: pixel dari kiri
    // right: pixel dari kiri (left + width)
    // top: nilai negatif (makin ke bawah makin negatif, misal -100 lebih atas dari -200)
    // bottom: nilai negatif (top - height)

    // A. Boundary Sistem (Background)
    placeOnDiagram(diagram, boundary, 230, -40, 930, -780, 1);

    // B. Actor Pengunjung (Sisi Kiri)
    placeOnDiagram(diagram, actorPengunjung, 50, -320, 150, -410, 2);

    // C. Actor Admin / Pemilik (Sisi Kanan)
    placeOnDiagram(diagram, actorAdmin, 1010, -360, 1110, -450, 2);

    // D. Use Cases Kolom 1 (Kiri dalam Boundary: Tamu & Shared / Support)
    var col1Left = 270;
    var col1Right = 540;

    placeOnDiagram(diagram, ucs["UC01"], col1Left, -80,  col1Right, -140, 3);
    placeOnDiagram(diagram, ucs["UC02"], col1Left, -170, col1Right, -230, 3);
    placeOnDiagram(diagram, ucs["UC12"], col1Left, -260, col1Right, -320, 3); // Include target
    placeOnDiagram(diagram, ucs["UC03"], col1Left, -350, col1Right, -410, 3);
    placeOnDiagram(diagram, ucs["UC04"], col1Left, -440, col1Right, -500, 3);
    placeOnDiagram(diagram, ucs["UC14"], col1Left, -530, col1Right, -590, 3); // Shared
    placeOnDiagram(diagram, ucs["UC13"], col1Left, -620, col1Right, -680, 3); // Include target

    // E. Use Cases Kolom 2 (Kanan dalam Boundary: Admin khusus)
    var col2Left = 620;
    var col2Right = 890;

    placeOnDiagram(diagram, ucs["UC05"], col2Left, -80,  col2Right, -140, 3);
    placeOnDiagram(diagram, ucs["UC06"], col2Left, -170, col2Right, -230, 3);
    placeOnDiagram(diagram, ucs["UC07"], col2Left, -260, col2Right, -320, 3);
    placeOnDiagram(diagram, ucs["UC08"], col2Left, -350, col2Right, -410, 3);
    placeOnDiagram(diagram, ucs["UC09"], col2Left, -440, col2Right, -500, 3);
    placeOnDiagram(diagram, ucs["UC10"], col2Left, -530, col2Right, -590, 3);
    placeOnDiagram(diagram, ucs["UC11"], col2Left, -620, col2Right, -680, 3);

    // 11. Simpan dan Segarkan Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Use Case Diagram Berhasil Dibuat di Enterprise Architect! ===");

    function log(msg) {
        try {
            Session.Output(msg);
        } catch (e1) {
            try {
                Repository.WriteOutput("Script", msg, 0);
            } catch (e2) {}
        }
    }
})();

