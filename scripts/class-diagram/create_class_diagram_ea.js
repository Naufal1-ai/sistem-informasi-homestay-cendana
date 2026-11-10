/**
 * Script Otomatis Pembuatan Class Diagram di Enterprise Architect (Sparx Systems)
 * Versi REVISI: Seluruh Atribut dan Method diset ke "Public" (+) sesuai arahan dosen.
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/class-diagram_revisi.md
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

    log("=== Memulai Pembuatan Class Diagram Revisi (All Public): Homestay Cendana ===");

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

    // 3. Buat / Dapatkan Sub-Package Khusus untuk Class Diagram Revisi
    var pkgName = "Homestay Cendana - Class Model Revisi";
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

    // 4. Buat Diagram Class Baru
    var diagName = "Class Diagram - Homestay Cendana (Revisi Public)";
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
        diagram.Notes = "Class Diagram Sistem Informasi Homestay Cendana Kota Sawahlunto (Versi Revisi: Seluruh atribut dan method berstatus Public).";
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

    // Helper: Tambah Atribut (Semua Public)
    function addAttribute(el, attrName, attrType, visibility) {
        for (var a = 0; a < el.Attributes.Count; a++) {
            var existingAttr = el.Attributes.GetAt(a);
            if (existingAttr.Name === attrName) {
                existingAttr.Visibility = visibility || "Public";
                existingAttr.Update();
                return existingAttr;
            }
        }
        var attr = el.Attributes.AddNew(attrName, attrType || "");
        attr.Visibility = visibility || "Public";
        attr.Update();
        return attr;
    }

    // Helper: Tambah Method / Operation beserta parameternya (Semua Public)
    function addMethod(el, methodName, returnType, visibility, params) {
        for (var m = 0; m < el.Methods.Count; m++) {
            var existingMethod = el.Methods.GetAt(m);
            if (existingMethod.Name === methodName) {
                existingMethod.Visibility = visibility || "Public";
                existingMethod.Update();
                return existingMethod;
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

    // 5. Data Definisi Semua Classes (Semua Atribut & Method = Public)
    log("Membuat Classes dan Attributes/Methods dengan Visibility Public (+)...");

    var classes = {};

    // --- 1. Homestay ---
    var cHomestay = getOrCreateElement(clsPackage, "Homestay", "Class");
    addAttribute(cHomestay, "idHomestay", "int", "Public");
    addAttribute(cHomestay, "nama", "String", "Public");
    addAttribute(cHomestay, "alamat", "String", "Public");
    addAttribute(cHomestay, "deskripsi", "String", "Public");
    addAttribute(cHomestay, "noWhatsApp", "String", "Public");
    addAttribute(cHomestay, "email", "String", "Public");
    addAttribute(cHomestay, "jamCheckIn", "String", "Public");
    addAttribute(cHomestay, "jamCheckOut", "String", "Public");
    addMethod(cHomestay, "getProfil", "Homestay", "Public");
    addMethod(cHomestay, "updateProfil", "void", "Public");
    cHomestay.Attributes.Refresh();
    cHomestay.Methods.Refresh();
    classes["Homestay"] = cHomestay;

    // --- 2. Kamar ---
    var cKamar = getOrCreateElement(clsPackage, "Kamar", "Class");
    addAttribute(cKamar, "idKamar", "int", "Public");
    addAttribute(cKamar, "namaKamar", "String", "Public");
    addAttribute(cKamar, "tipe", "String", "Public");
    addAttribute(cKamar, "kapasitas", "int", "Public");
    addAttribute(cKamar, "harga", "double", "Public");
    addAttribute(cKamar, "deskripsi", "String", "Public");
    addAttribute(cKamar, "statusAktif", "boolean", "Public");
    addMethod(cKamar, "cekKetersediaan", "boolean", "Public", [{name: "tglMasuk", type: "Date"}, {name: "tglKeluar", type: "Date"}]);
    addMethod(cKamar, "hitungHarga", "double", "Public", [{name: "jumlahMalam", type: "int"}]);
    addMethod(cKamar, "setStatusAktif", "void", "Public", [{name: "aktif", type: "boolean"}]);
    addMethod(cKamar, "updateKamar", "void", "Public");
    cKamar.Attributes.Refresh();
    cKamar.Methods.Refresh();
    classes["Kamar"] = cKamar;

    // --- 3. Fasilitas ---
    var cFasilitas = getOrCreateElement(clsPackage, "Fasilitas", "Class");
    addAttribute(cFasilitas, "idFasilitas", "int", "Public");
    addAttribute(cFasilitas, "namaFasilitas", "String", "Public");
    addAttribute(cFasilitas, "ikon", "String", "Public");
    addMethod(cFasilitas, "updateFasilitas", "void", "Public");
    cFasilitas.Attributes.Refresh();
    cFasilitas.Methods.Refresh();
    classes["Fasilitas"] = cFasilitas;

    // --- 4. Foto ---
    var cFoto = getOrCreateElement(clsPackage, "Foto", "Class");
    addAttribute(cFoto, "idFoto", "int", "Public");
    addAttribute(cFoto, "url", "String", "Public");
    addAttribute(cFoto, "keterangan", "String", "Public");
    addAttribute(cFoto, "urutan", "int", "Public");
    addMethod(cFoto, "unggah", "void", "Public");
    addMethod(cFoto, "hapus", "void", "Public");
    cFoto.Attributes.Refresh();
    cFoto.Methods.Refresh();
    classes["Foto"] = cFoto;

    // --- 5. Tamu ---
    var cTamu = getOrCreateElement(clsPackage, "Tamu", "Class");
    addAttribute(cTamu, "idTamu", "int", "Public");
    addAttribute(cTamu, "namaLengkap", "String", "Public");
    addAttribute(cTamu, "noWhatsApp", "String", "Public");
    addAttribute(cTamu, "email", "String", "Public");
    addMethod(cTamu, "validasiKontak", "boolean", "Public");
    cTamu.Attributes.Refresh();
    cTamu.Methods.Refresh();
    classes["Tamu"] = cTamu;

    // --- 6. Reservasi ---
    var cReservasi = getOrCreateElement(clsPackage, "Reservasi", "Class");
    addAttribute(cReservasi, "idReservasi", "int", "Public");
    addAttribute(cReservasi, "kodePesanan", "String", "Public");
    addAttribute(cReservasi, "tanggalCheckIn", "Date", "Public");
    addAttribute(cReservasi, "tanggalCheckOut", "Date", "Public");
    addAttribute(cReservasi, "jumlahTamu", "int", "Public");
    addAttribute(cReservasi, "totalHarga", "double", "Public");
    addAttribute(cReservasi, "totalDibayar", "double", "Public");
    addAttribute(cReservasi, "sisaTagihan", "double", "Public");
    addAttribute(cReservasi, "statusReservasi", "StatusReservasi", "Public");
    addAttribute(cReservasi, "sumberReservasi", "SumberReservasi", "Public");
    addAttribute(cReservasi, "catatan", "String", "Public");
    addAttribute(cReservasi, "waktuDibuat", "DateTime", "Public");
    addAttribute(cReservasi, "batasBayarDP", "DateTime", "Public");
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
    addAttribute(cPembayaran, "idPembayaran", "int", "Public");
    addAttribute(cPembayaran, "jenis", "JenisPembayaran", "Public");
    addAttribute(cPembayaran, "jumlah", "double", "Public");
    addAttribute(cPembayaran, "metode", "String", "Public");
    addAttribute(cPembayaran, "buktiBayar", "String", "Public");
    addAttribute(cPembayaran, "statusPembayaran", "StatusPembayaran", "Public");
    addAttribute(cPembayaran, "waktuBayar", "DateTime", "Public");
    addMethod(cPembayaran, "catatPembayaran", "void", "Public");
    addMethod(cPembayaran, "verifikasi", "void", "Public", [{name: "status", type: "StatusPembayaran"}]);
    cPembayaran.Attributes.Refresh();
    cPembayaran.Methods.Refresh();
    classes["Pembayaran"] = cPembayaran;

    // --- 8. Pembatalan ---
    var cPembatalan = getOrCreateElement(clsPackage, "Pembatalan", "Class");
    addAttribute(cPembatalan, "idPembatalan", "int", "Public");
    addAttribute(cPembatalan, "alasan", "String", "Public");
    addAttribute(cPembatalan, "statusPembatalan", "StatusPembatalan", "Public");
    addAttribute(cPembatalan, "waktuPengajuan", "DateTime", "Public");
    addAttribute(cPembatalan, "waktuKeputusan", "DateTime", "Public");
    addMethod(cPembatalan, "ajukan", "void", "Public", [{name: "alasan", type: "String"}]);
    addMethod(cPembatalan, "putuskan", "void", "Public", [{name: "disetujui", type: "boolean"}]);
    cPembatalan.Attributes.Refresh();
    cPembatalan.Methods.Refresh();
    classes["Pembatalan"] = cPembatalan;

    // --- 9. BlokirTanggal ---
    var cBlokir = getOrCreateElement(clsPackage, "BlokirTanggal", "Class");
    addAttribute(cBlokir, "idBlokir", "int", "Public");
    addAttribute(cBlokir, "tanggalMulai", "Date", "Public");
    addAttribute(cBlokir, "tanggalSelesai", "Date", "Public");
    addAttribute(cBlokir, "alasan", "String", "Public");
    addMethod(cBlokir, "terapkan", "void", "Public");
    addMethod(cBlokir, "hapus", "void", "Public");
    addMethod(cBlokir, "cekTumpangTindih", "boolean", "Public", [{name: "mulai", type: "Date"}, {name: "selesai", type: "Date"}]);
    cBlokir.Attributes.Refresh();
    cBlokir.Methods.Refresh();
    classes["BlokirTanggal"] = cBlokir;

    // --- 10. Notifikasi ---
    var cNotifikasi = getOrCreateElement(clsPackage, "Notifikasi", "Class");
    addAttribute(cNotifikasi, "idNotifikasi", "int", "Public");
    addAttribute(cNotifikasi, "penerima", "String", "Public");
    addAttribute(cNotifikasi, "jenis", "String", "Public");
    addAttribute(cNotifikasi, "pesan", "String", "Public");
    addAttribute(cNotifikasi, "statusKirim", "String", "Public");
    addAttribute(cNotifikasi, "waktuKirim", "DateTime", "Public");
    addMethod(cNotifikasi, "kirim", "boolean", "Public");
    addMethod(cNotifikasi, "kirimUlang", "boolean", "Public");
    cNotifikasi.Attributes.Refresh();
    cNotifikasi.Methods.Refresh();
    classes["Notifikasi"] = cNotifikasi;

    // --- 11. Admin ---
    var cAdmin = getOrCreateElement(clsPackage, "Admin", "Class");
    addAttribute(cAdmin, "idAdmin", "int", "Public");
    addAttribute(cAdmin, "namaLengkap", "String", "Public");
    addAttribute(cAdmin, "username", "String", "Public");
    addAttribute(cAdmin, "passwordHash", "String", "Public");
    addMethod(cAdmin, "login", "boolean", "Public", [{name: "username", type: "String"}, {name: "password", type: "String"}]);
    addMethod(cAdmin, "logout", "void", "Public");
    addMethod(cAdmin, "inputReservasiManual", "Reservasi", "Public");
    cAdmin.Attributes.Refresh();
    cAdmin.Methods.Refresh();
    classes["Admin"] = cAdmin;

    // --- 12. DestinasiWisata ---
    var cDestinasi = getOrCreateElement(clsPackage, "DestinasiWisata", "Class");
    addAttribute(cDestinasi, "idDestinasi", "int", "Public");
    addAttribute(cDestinasi, "namaDestinasi", "String", "Public");
    addAttribute(cDestinasi, "deskripsi", "String", "Public");
    addAttribute(cDestinasi, "lokasi", "String", "Public");
    addAttribute(cDestinasi, "jarakDariHomestay", "double", "Public");
    addMethod(cDestinasi, "updateDestinasi", "void", "Public");
    cDestinasi.Attributes.Refresh();
    cDestinasi.Methods.Refresh();
    classes["DestinasiWisata"] = cDestinasi;

    // --- 13. KontenHalaman ---
    var cKonten = getOrCreateElement(clsPackage, "KontenHalaman", "Class");
    addAttribute(cKonten, "idKonten", "int", "Public");
    addAttribute(cKonten, "namaHalaman", "String", "Public");
    addAttribute(cKonten, "judul", "String", "Public");
    addAttribute(cKonten, "isi", "String", "Public");
    addAttribute(cKonten, "terakhirDiubah", "DateTime", "Public");
    addMethod(cKonten, "ubahKonten", "void", "Public", [{name: "isi", type: "String"}]);
    cKonten.Attributes.Refresh();
    cKonten.Methods.Refresh();
    classes["KontenHalaman"] = cKonten;

    // 6. Data Definisi Enumerations (Public)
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

    log("=== SELESAI: Class Diagram Revisi (All Public) Berhasil Dibuat di Enterprise Architect! ===");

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

