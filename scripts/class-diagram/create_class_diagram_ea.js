/**
 * Script Otomatis Pembuatan Class Diagram di Enterprise Architect (Sparx Systems)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/class-diagram.md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Di EA, buka panel "Scripts" (Specialize -> Scripts).
 * 2. Klik kanan pada grup "Project Scripts" -> New JavaScript.
 * 3. Beri nama: CreateClassDiagramHomestay.
 * 4. Paste seluruh isi file ini, lalu Save (Ctrl + S).
 * 5. Pastikan folder "Model" di Project Browser sebelah kiri sedang dipilih.
 * 6. Klik kanan script "CreateClassDiagramHomestay" di panel Scripts -> Run Script.
 */

(function () {
    // 1. Inisialisasi Repository EA
    var repo = null;

    try {
        if (typeof Repository !== "undefined" && Repository !== null) {
            repo = Repository;
        } else {
            var eaApp = new ActiveXObject("EA.App");
            repo = eaApp.Repository;
        }
    } catch (e) {
        log("ERROR: Gagal menghubungkan ke Enterprise Architect: " + e.message);
        return;
    }

    if (!repo) {
        log("ERROR: Repository Enterprise Architect tidak ditemukan.");
        return;
    }

    log("=== Memulai Pembuatan Class Diagram: Homestay Cendana ===");

    // 2. Ambil Package yang dipilih user di Project Browser (atau default ke Model pertama)
    var targetPackage = null;
    try {
        targetPackage = repo.GetTreeSelectedPackage();
    } catch (e) {}

    if (!targetPackage) {
        try {
            if (repo.Models && repo.Models.Count > 0) {
                targetPackage = repo.Models.GetAt(0);
            }
        } catch (e) {}
    }

    if (!targetPackage) {
        log("ERROR: Tidak ada package yang dipilih dan model kosong.");
        return;
    }

    log("Package Target: " + targetPackage.Name);

    // 3. Buat Sub-Package Khusus
    var pkgName = "Homestay Cendana - Class Model";
    var clsPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            clsPackage = p;
            break;
        }
    }

    if (!clsPackage) {
        clsPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        clsPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 4. Buat Diagram Class (Logical Diagram)
    var diagName = "Class Diagram - Sistem Informasi Homestay Cendana";
    var diagram = null;
    for (var d = 0; d < clsPackage.Diagrams.Count; d++) {
        var existingDiag = clsPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        diagram = clsPackage.Diagrams.AddNew(diagName, "Logical");
        diagram.Notes = "Class Diagram Sistem Informasi Homestay Cendana berdasarkan dokumen spesifikasi class-diagram.md";
        diagram.Update();
        clsPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Cari atau Buat Elemen (Class / Enumeration)
    function getOrCreateElement(pkg, name, type) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === name && el.Type === type) {
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(name, type);
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Tambah Atribut
    function addAttribute(el, attrName, attrType, visibility) {
        for (var a = 0; a < el.Attributes.Count; a++) {
            if (el.Attributes.GetAt(a).Name === attrName) {
                return el.Attributes.GetAt(a);
            }
        }
        var attr = el.Attributes.AddNew(attrName, attrType || "");
        attr.Visibility = visibility || "Private";
        attr.Update();
        return attr;
    }

    // Helper: Tambah Method / Operation beserta parameternya
    function addMethod(el, methodName, returnType, visibility, params) {
        for (var m = 0; m < el.Methods.Count; m++) {
            if (el.Methods.GetAt(m).Name === methodName) {
                return el.Methods.GetAt(m);
            }
        }
        var op = el.Methods.AddNew(methodName, returnType || "void");
        op.Visibility = visibility || "Public";
        op.Update();

        if (params && params.length > 0) {
            for (var p = 0; p < params.length; p++) {
                var param = op.Parameters.AddNew(params[p].name, params[p].type);
                param.Update();
            }
            op.Parameters.Refresh();
        }

        op.Update();
        return op;
    }

    // Helper: Tambah Relasi Antar Class (Association, Aggregation, Dependency)
    function addConnector(sourceEl, targetEl, type, name, clientCard, supplierCard, clientAgg, direction) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID && connExisting.Type === type && connExisting.Name === (name || "")) {
                return connExisting;
            }
        }

        var conn = sourceEl.Connectors.AddNew(name || "", type);
        conn.SupplierID = targetEl.ElementID;

        if (clientCard) conn.ClientEnd.Cardinality = clientCard;
        if (supplierCard) conn.SupplierEnd.Cardinality = supplierCard;

        if (clientAgg !== undefined && clientAgg !== null) {
            conn.ClientEnd.Aggregation = clientAgg; // 1 = Shared (Aggregation), 2 = Composite
        }

        if (direction) {
            conn.Direction = direction;
        }

        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // Helper: Meletakkan Elemen ke Diagram
    function placeOnDiagram(diag, element, left, top, right, bottom) {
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
        diagObj.Update();
        return diagObj;
    }

    // 5. Data Definisi Semua Classes
    log("Membuat Classes dan Attributes/Methods...");

    var classes = {};

    // --- 1. Homestay ---
    var cHomestay = getOrCreateElement(clsPackage, "Homestay", "Class");
    addAttribute(cHomestay, "idHomestay", "int", "Private");
    addAttribute(cHomestay, "nama", "String", "Private");
    addAttribute(cHomestay, "alamat", "String", "Private");
    addAttribute(cHomestay, "deskripsi", "String", "Private");
    addAttribute(cHomestay, "noWhatsApp", "String", "Private");
    addAttribute(cHomestay, "email", "String", "Private");
    addAttribute(cHomestay, "jamCheckIn", "String", "Private");
    addAttribute(cHomestay, "jamCheckOut", "String", "Private");
    addMethod(cHomestay, "getProfil", "Homestay", "Public");
    addMethod(cHomestay, "updateProfil", "void", "Public");
    cHomestay.Attributes.Refresh();
    cHomestay.Methods.Refresh();
    classes["Homestay"] = cHomestay;

    // --- 2. Kamar ---
    var cKamar = getOrCreateElement(clsPackage, "Kamar", "Class");
    addAttribute(cKamar, "idKamar", "int", "Private");
    addAttribute(cKamar, "namaKamar", "String", "Private");
    addAttribute(cKamar, "tipe", "String", "Private");
    addAttribute(cKamar, "kapasitas", "int", "Private");
    addAttribute(cKamar, "harga", "double", "Private");
    addAttribute(cKamar, "deskripsi", "String", "Private");
    addAttribute(cKamar, "statusAktif", "boolean", "Private");
    addMethod(cKamar, "cekKetersediaan", "boolean", "Public", [{name: "tglMasuk", type: "Date"}, {name: "tglKeluar", type: "Date"}]);
    addMethod(cKamar, "hitungHarga", "double", "Public", [{name: "jumlahMalam", type: "int"}]);
    addMethod(cKamar, "setStatusAktif", "void", "Public", [{name: "aktif", type: "boolean"}]);
    addMethod(cKamar, "updateKamar", "void", "Public");
    cKamar.Attributes.Refresh();
    cKamar.Methods.Refresh();
    classes["Kamar"] = cKamar;

    // --- 3. Fasilitas ---
    var cFasilitas = getOrCreateElement(clsPackage, "Fasilitas", "Class");
    addAttribute(cFasilitas, "idFasilitas", "int", "Private");
    addAttribute(cFasilitas, "namaFasilitas", "String", "Private");
    addAttribute(cFasilitas, "ikon", "String", "Private");
    addMethod(cFasilitas, "updateFasilitas", "void", "Public");
    cFasilitas.Attributes.Refresh();
    cFasilitas.Methods.Refresh();
    classes["Fasilitas"] = cFasilitas;

    // --- 4. Foto ---
    var cFoto = getOrCreateElement(clsPackage, "Foto", "Class");
    addAttribute(cFoto, "idFoto", "int", "Private");
    addAttribute(cFoto, "url", "String", "Private");
    addAttribute(cFoto, "keterangan", "String", "Private");
    addAttribute(cFoto, "urutan", "int", "Private");
    addMethod(cFoto, "unggah", "void", "Public");
    addMethod(cFoto, "hapus", "void", "Public");
    cFoto.Attributes.Refresh();
    cFoto.Methods.Refresh();
    classes["Foto"] = cFoto;

    // --- 5. Tamu ---
    var cTamu = getOrCreateElement(clsPackage, "Tamu", "Class");
    addAttribute(cTamu, "idTamu", "int", "Private");
    addAttribute(cTamu, "namaLengkap", "String", "Private");
    addAttribute(cTamu, "noWhatsApp", "String", "Private");
    addAttribute(cTamu, "email", "String", "Private");
    addMethod(cTamu, "validasiKontak", "boolean", "Public");
    cTamu.Attributes.Refresh();
    cTamu.Methods.Refresh();
    classes["Tamu"] = cTamu;

    // --- 6. Reservasi ---
    var cReservasi = getOrCreateElement(clsPackage, "Reservasi", "Class");
    addAttribute(cReservasi, "idReservasi", "int", "Private");
    addAttribute(cReservasi, "kodePesanan", "String", "Private");
    addAttribute(cReservasi, "tanggalCheckIn", "Date", "Private");
    addAttribute(cReservasi, "tanggalCheckOut", "Date", "Private");
    addAttribute(cReservasi, "jumlahTamu", "int", "Private");
    addAttribute(cReservasi, "totalHarga", "double", "Private");
    addAttribute(cReservasi, "totalDibayar", "double", "Private");
    addAttribute(cReservasi, "sisaTagihan", "double", "Private");
    addAttribute(cReservasi, "statusReservasi", "StatusReservasi", "Private");
    addAttribute(cReservasi, "sumberReservasi", "SumberReservasi", "Private");
    addAttribute(cReservasi, "catatan", "String", "Private");
    addAttribute(cReservasi, "waktuDibuat", "DateTime", "Private");
    addAttribute(cReservasi, "batasBayarDP", "DateTime", "Private");
    addMethod(cReservasi, "generateKodeUnik", "String", "Public");
    addMethod(cReservasi, "hitungTotalHarga", "double", "Public");
    addMethod(cReservasi, "hitungSisaTagihan", "double", "Public");
    addMethod(cReservasi, "cekBatasBayarDP", "boolean", "Public");
    addMethod(cReservasi, "cekStatusPelunasan", "boolean", "Public");
    addMethod(cReservasi, "updateStatus", "void", "Public", [{name: "status", type: "StatusReservasi"}]);
    cReservasi.Attributes.Refresh();
    cReservasi.Methods.Refresh();
    classes["Reservasi"] = cReservasi;

    // --- 7. Pembayaran ---
    var cPembayaran = getOrCreateElement(clsPackage, "Pembayaran", "Class");
    addAttribute(cPembayaran, "idPembayaran", "int", "Private");
    addAttribute(cPembayaran, "jenis", "JenisPembayaran", "Private");
    addAttribute(cPembayaran, "jumlah", "double", "Private");
    addAttribute(cPembayaran, "metode", "String", "Private");
    addAttribute(cPembayaran, "buktiBayar", "String", "Private");
    addAttribute(cPembayaran, "statusPembayaran", "StatusPembayaran", "Private");
    addAttribute(cPembayaran, "waktuBayar", "DateTime", "Private");
    addMethod(cPembayaran, "catatPembayaran", "void", "Public");
    addMethod(cPembayaran, "verifikasi", "void", "Public", [{name: "status", type: "StatusPembayaran"}]);
    cPembayaran.Attributes.Refresh();
    cPembayaran.Methods.Refresh();
    classes["Pembayaran"] = cPembayaran;

    // --- 8. Pembatalan ---
    var cPembatalan = getOrCreateElement(clsPackage, "Pembatalan", "Class");
    addAttribute(cPembatalan, "idPembatalan", "int", "Private");
    addAttribute(cPembatalan, "alasan", "String", "Private");
    addAttribute(cPembatalan, "statusPembatalan", "StatusPembatalan", "Private");
    addAttribute(cPembatalan, "waktuPengajuan", "DateTime", "Private");
    addAttribute(cPembatalan, "waktuKeputusan", "DateTime", "Private");
    addMethod(cPembatalan, "ajukan", "void", "Public", [{name: "alasan", type: "String"}]);
    addMethod(cPembatalan, "putuskan", "void", "Public", [{name: "disetujui", type: "boolean"}]);
    cPembatalan.Attributes.Refresh();
    cPembatalan.Methods.Refresh();
    classes["Pembatalan"] = cPembatalan;

    // --- 9. BlokirTanggal ---
    var cBlokir = getOrCreateElement(clsPackage, "BlokirTanggal", "Class");
    addAttribute(cBlokir, "idBlokir", "int", "Private");
    addAttribute(cBlokir, "tanggalMulai", "Date", "Private");
    addAttribute(cBlokir, "tanggalSelesai", "Date", "Private");
    addAttribute(cBlokir, "alasan", "String", "Private");
    addMethod(cBlokir, "terapkan", "void", "Public");
    addMethod(cBlokir, "hapus", "void", "Public");
    addMethod(cBlokir, "cekTumpangTindih", "boolean", "Public", [{name: "mulai", type: "Date"}, {name: "selesai", type: "Date"}]);
    cBlokir.Attributes.Refresh();
    cBlokir.Methods.Refresh();
    classes["BlokirTanggal"] = cBlokir;

    // --- 10. Notifikasi ---
    var cNotifikasi = getOrCreateElement(clsPackage, "Notifikasi", "Class");
    addAttribute(cNotifikasi, "idNotifikasi", "int", "Private");
    addAttribute(cNotifikasi, "penerima", "String", "Private");
    addAttribute(cNotifikasi, "jenis", "String", "Private");
    addAttribute(cNotifikasi, "pesan", "String", "Private");
    addAttribute(cNotifikasi, "statusKirim", "String", "Private");
    addAttribute(cNotifikasi, "waktuKirim", "DateTime", "Private");
    addMethod(cNotifikasi, "kirim", "boolean", "Public");
    addMethod(cNotifikasi, "kirimUlang", "boolean", "Public");
    cNotifikasi.Attributes.Refresh();
    cNotifikasi.Methods.Refresh();
    classes["Notifikasi"] = cNotifikasi;

    // --- 11. Admin ---
    var cAdmin = getOrCreateElement(clsPackage, "Admin", "Class");
    addAttribute(cAdmin, "idAdmin", "int", "Private");
    addAttribute(cAdmin, "namaLengkap", "String", "Private");
    addAttribute(cAdmin, "username", "String", "Private");
    addAttribute(cAdmin, "passwordHash", "String", "Private");
    addMethod(cAdmin, "login", "boolean", "Public", [{name: "username", type: "String"}, {name: "password", type: "String"}]);
    addMethod(cAdmin, "logout", "void", "Public");
    addMethod(cAdmin, "inputReservasiManual", "Reservasi", "Public");
    cAdmin.Attributes.Refresh();
    cAdmin.Methods.Refresh();
    classes["Admin"] = cAdmin;

    // --- 12. DestinasiWisata ---
    var cDestinasi = getOrCreateElement(clsPackage, "DestinasiWisata", "Class");
    addAttribute(cDestinasi, "idDestinasi", "int", "Private");
    addAttribute(cDestinasi, "namaDestinasi", "String", "Private");
    addAttribute(cDestinasi, "deskripsi", "String", "Private");
    addAttribute(cDestinasi, "lokasi", "String", "Private");
    addAttribute(cDestinasi, "jarakDariHomestay", "double", "Private");
    addMethod(cDestinasi, "updateDestinasi", "void", "Public");
    cDestinasi.Attributes.Refresh();
    cDestinasi.Methods.Refresh();
    classes["DestinasiWisata"] = cDestinasi;

    // --- 13. KontenHalaman ---
    var cKonten = getOrCreateElement(clsPackage, "KontenHalaman", "Class");
    addAttribute(cKonten, "idKonten", "int", "Private");
    addAttribute(cKonten, "namaHalaman", "String", "Private");
    addAttribute(cKonten, "judul", "String", "Private");
    addAttribute(cKonten, "isi", "String", "Private");
    addAttribute(cKonten, "terakhirDiubah", "DateTime", "Private");
    addMethod(cKonten, "ubahKonten", "void", "Public", [{name: "isi", type: "String"}]);
    cKonten.Attributes.Refresh();
    cKonten.Methods.Refresh();
    classes["KontenHalaman"] = cKonten;

    // 6. Data Definisi Enumerations
    log("Membuat Enumerations...");
    var enumsData = [
        {
            name: "StatusReservasi",
            literals: ["MENUNGGU_DP", "DP_DIBAYAR", "DIKONFIRMASI", "CHECK_IN", "SELESAI", "DIBATALKAN", "KEDALUWARSA"]
        },
        {
            name: "StatusPembayaran",
            literals: ["MENUNGGU_VERIFIKASI", "DITERIMA", "DITOLAK"]
        },
        {
            name: "JenisPembayaran",
            literals: ["DP", "PELUNASAN", "PERPANJANGAN"]
        },
        {
            name: "StatusPembatalan",
            literals: ["DIAJUKAN", "DISETUJUI", "DITOLAK"]
        },
        {
            name: "SumberReservasi",
            literals: ["WEBSITE", "WHATSAPP", "TRAVELOKA", "TIKET_COM", "MULUT_KE_MULUT"]
        }
    ];

    for (var en = 0; en < enumsData.length; en++) {
        var eItem = enumsData[en];
        var enumEl = getOrCreateElement(clsPackage, eItem.name, "Enumeration");
        for (var lit = 0; lit < eItem.literals.length; lit++) {
            addAttribute(enumEl, eItem.literals[lit], "", "Public");
        }
        enumEl.Attributes.Refresh();
        classes[eItem.name] = enumEl;
    }

    // 7. Buat Relasi Antar Class
    log("Menghubungkan Relasi Class...");

    // Homestay "1" o-- "*" Kamar : memiliki (Aggregation)
    addConnector(classes["Homestay"], classes["Kamar"], "Aggregation", "memiliki", "1", "*", 1);

    // Homestay "1" --> "*" Foto : galeri
    addConnector(classes["Homestay"], classes["Foto"], "Association", "galeri", "1", "*", null, "Source -> Destination");

    // Homestay "1" --> "*" KontenHalaman : menampilkan
    addConnector(classes["Homestay"], classes["KontenHalaman"], "Association", "menampilkan", "1", "*", null, "Source -> Destination");

    // Kamar "*" -- "*" Fasilitas : dilengkapi
    addConnector(classes["Kamar"], classes["Fasilitas"], "Association", "dilengkapi", "*", "*", null, "Unspecified");

    // Kamar "1" --> "*" Foto : memiliki
    addConnector(classes["Kamar"], classes["Foto"], "Association", "memiliki", "1", "*", null, "Source -> Destination");

    // DestinasiWisata "1" --> "*" Foto : memiliki
    addConnector(classes["DestinasiWisata"], classes["Foto"], "Association", "memiliki", "1", "*", null, "Source -> Destination");

    // Tamu "1" --> "*" Reservasi : mengajukan
    addConnector(classes["Tamu"], classes["Reservasi"], "Association", "mengajukan", "1", "*", null, "Source -> Destination");

    // Reservasi "*" --> "1..*" Kamar : memesan
    addConnector(classes["Reservasi"], classes["Kamar"], "Association", "memesan", "*", "1..*", null, "Source -> Destination");

    // Reservasi "1" *-- "*" Pembayaran : dibayar lewat (Composition)
    addConnector(classes["Reservasi"], classes["Pembayaran"], "Aggregation", "dibayar lewat", "1", "*", 2);

    // Reservasi "1" -- "0..1" Pembatalan : dapat dibatalkan
    addConnector(classes["Reservasi"], classes["Pembatalan"], "Association", "dapat dibatalkan", "1", "0..1", null, "Unspecified");

    // Reservasi "1" --> "*" Notifikasi : memicu
    addConnector(classes["Reservasi"], classes["Notifikasi"], "Association", "memicu", "1", "*", null, "Source -> Destination");

    // Kamar "1" --> "*" BlokirTanggal : diblokir
    addConnector(classes["Kamar"], classes["BlokirTanggal"], "Association", "diblokir", "1", "*", null, "Source -> Destination");

    // Relasi Admin
    addConnector(classes["Admin"], classes["Reservasi"], "Association", "mengelola", "1", "*", null, "Source -> Destination");
    addConnector(classes["Admin"], classes["Pembatalan"], "Association", "menyetujui", "1", "*", null, "Source -> Destination");
    addConnector(classes["Admin"], classes["BlokirTanggal"], "Association", "membuat", "1", "*", null, "Source -> Destination");
    addConnector(classes["Admin"], classes["Kamar"], "Association", "mengelola", "1", "*", null, "Source -> Destination");
    addConnector(classes["Admin"], classes["DestinasiWisata"], "Association", "mengelola", "1", "*", null, "Source -> Destination");
    addConnector(classes["Admin"], classes["KontenHalaman"], "Association", "mengubah", "1", "*", null, "Source -> Destination");

    // Dependency ke Enums (..>)
    addConnector(classes["Reservasi"], classes["StatusReservasi"], "Dependency", "", null, null, null, "Source -> Destination");
    addConnector(classes["Reservasi"], classes["SumberReservasi"], "Dependency", "", null, null, null, "Source -> Destination");
    addConnector(classes["Pembayaran"], classes["StatusPembayaran"], "Dependency", "", null, null, null, "Source -> Destination");
    addConnector(classes["Pembayaran"], classes["JenisPembayaran"], "Dependency", "", null, null, null, "Source -> Destination");
    addConnector(classes["Pembatalan"], classes["StatusPembatalan"], "Dependency", "", null, null, null, "Source -> Destination");

    // 8. Atur Layout Posisi di Diagram
    log("Menyusun Posisi Layout Diagram...");

    // Kolom 1: Media, Fasilitas, Pendukung (X: 40 s/d 260)
    placeOnDiagram(diagram, classes["Foto"],            40,   -50,  260,  -190);
    placeOnDiagram(diagram, classes["Fasilitas"],       40,  -240,  260,  -360);
    placeOnDiagram(diagram, classes["BlokirTanggal"],   40,  -420,  280,  -580);
    placeOnDiagram(diagram, classes["DestinasiWisata"], 40,  -640,  280,  -800);
    placeOnDiagram(diagram, classes["KontenHalaman"],   40,  -850,  280, -1010);

    // Kolom 2: Homestay & Kamar Core (X: 350 s/d 620)
    placeOnDiagram(diagram, classes["Homestay"],       350,   -50,  620,  -280);
    placeOnDiagram(diagram, classes["Kamar"],          350,  -350,  630,  -620);

    // Kolom 3: Admin Pengelola (X: 700 s/d 960)
    placeOnDiagram(diagram, classes["Admin"],          700,   -50,  960,  -230);

    // Kolom 4: Tamu & Transaksi Reservasi (X: 1040 s/d 1320)
    placeOnDiagram(diagram, classes["Tamu"],          1040,   -50, 1280,  -190);
    placeOnDiagram(diagram, classes["Reservasi"],     1040,  -260, 1340,  -680);
    placeOnDiagram(diagram, classes["Notifikasi"],    1040,  -740, 1280,  -920);

    // Kolom 5: Pembayaran & Pembatalan (X: 1420 s/d 1700)
    placeOnDiagram(diagram, classes["Pembayaran"],    1420,  -260, 1700,  -470);
    placeOnDiagram(diagram, classes["Pembatalan"],    1420,  -530, 1700,  -710);

    // Kolom 6: Enumerations (X: 1780 s/d 2020)
    placeOnDiagram(diagram, classes["StatusReservasi"],  1780,   -50, 2020,  -230);
    placeOnDiagram(diagram, classes["SumberReservasi"],  1780,  -270, 2020,  -420);
    placeOnDiagram(diagram, classes["StatusPembayaran"], 1780,  -460, 2020,  -570);
    placeOnDiagram(diagram, classes["JenisPembayaran"],  1780,  -610, 2020,  -720);
    placeOnDiagram(diagram, classes["StatusPembatalan"], 1780,  -760, 2020,  -870);

    // 9. Simpan dan Segarkan Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Class Diagram Berhasil Dibuat di Enterprise Architect! ===");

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

