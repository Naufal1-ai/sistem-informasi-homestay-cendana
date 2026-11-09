/**
 * Script Otomatis Pembuatan Tabel Relasi (Physical Data Model / PDM) di Enterprise Architect
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/rancangan-erd.md (diselaraskan dengan class-diagram.md)
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateDataModelHomestay.
 * 3. Copy-Paste seluruh isi file ini, lalu tekan Ctrl + S (Save).
 * 4. Klik kanan script -> Run Script.
 */

(function () {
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

    log("=== Memulai Pembuatan Tabel Relasi (Data Model): Homestay Cendana ===");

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

    // 1. Buat Sub-Package Khusus
    var pkgName = "Homestay Cendana - Data Model (PDM)";
    var dmPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            dmPackage = p;
            break;
        }
    }

    if (!dmPackage) {
        dmPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        dmPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 2. Buat Diagram Data Model (Logical / Class Diagram)
    var diagName = "Tabel Relasi (Physical Data Model) - Homestay Cendana";
    var diagram = null;
    for (var d = 0; d < dmPackage.Diagrams.Count; d++) {
        var existingDiag = dmPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        diagram = dmPackage.Diagrams.AddNew(diagName, "Logical");
        diagram.Notes = "Tabel Relasi (Physical Data Model) Sistem Informasi Homestay Cendana hasil normalisasi 3NF.";
        diagram.Update();
        dmPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Buat Tabel Element (Class dengan Stereotype table atau Table)
    function getOrCreateTable(pkg, tableName) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === tableName) {
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(tableName, "Table");
        newEl.Stereotype = "table";
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Tambah Kolom ke Tabel
    function addColumn(tableEl, colName, colType, isPK, isFK) {
        for (var a = 0; a < tableEl.Attributes.Count; a++) {
            if (tableEl.Attributes.GetAt(a).Name === colName) {
                return tableEl.Attributes.GetAt(a);
            }
        }
        var attr = tableEl.Attributes.AddNew(colName, colType);
        if (isPK && isFK) {
            attr.Stereotype = "PK_FK";
            attr.IsOrdered = true;
        } else if (isPK) {
            attr.Stereotype = "PK";
            attr.IsOrdered = true;
        } else if (isFK) {
            attr.Stereotype = "FK";
        }
        attr.Update();
        return attr;
    }

    // Helper: Tambah Relasi FK antar Tabel
    function addFKRelation(sourceTable, targetTable, relName, sourceCard, targetCard) {
        for (var c = 0; c < sourceTable.Connectors.Count; c++) {
            var connExisting = sourceTable.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetTable.ElementID && connExisting.Name === relName) {
                return connExisting;
            }
        }
        var conn = sourceTable.Connectors.AddNew(relName, "Association");
        conn.SupplierID = targetTable.ElementID;
        conn.Direction = "Source -> Destination";
        if (sourceCard) conn.ClientEnd.Cardinality = sourceCard;
        if (targetCard) conn.SupplierEnd.Cardinality = targetCard;
        conn.Update();
        sourceTable.Connectors.Refresh();
        return conn;
    }

    // Helper: Meletakkan Tabel ke Diagram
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

    log("Membuat Tabel-tabel Fisik...");
    var tables = {};

    // 1. homestay
    var tHomestay = getOrCreateTable(dmPackage, "homestay");
    addColumn(tHomestay, "id_homestay", "INT", true, false);
    addColumn(tHomestay, "nama", "VARCHAR(100)", false, false);
    addColumn(tHomestay, "alamat", "TEXT", false, false);
    addColumn(tHomestay, "deskripsi", "TEXT", false, false);
    addColumn(tHomestay, "no_whatsapp", "VARCHAR(20)", false, false);
    addColumn(tHomestay, "email", "VARCHAR(100)", false, false);
    addColumn(tHomestay, "jam_check_in", "VARCHAR(10)", false, false);
    addColumn(tHomestay, "jam_check_out", "VARCHAR(10)", false, false);
    tHomestay.Attributes.Refresh();
    tables["homestay"] = tHomestay;

    // 2. kamar
    var tKamar = getOrCreateTable(dmPackage, "kamar");
    addColumn(tKamar, "id_kamar", "INT", true, false);
    addColumn(tKamar, "id_homestay", "INT", false, true);
    addColumn(tKamar, "nama_kamar", "VARCHAR(100)", false, false);
    addColumn(tKamar, "tipe", "VARCHAR(50)", false, false);
    addColumn(tKamar, "kapasitas", "INT", false, false);
    addColumn(tKamar, "harga", "DECIMAL(12,2)", false, false);
    addColumn(tKamar, "deskripsi", "TEXT", false, false);
    addColumn(tKamar, "status_aktif", "BOOLEAN", false, false);
    tKamar.Attributes.Refresh();
    tables["kamar"] = tKamar;

    // 3. fasilitas
    var tFasilitas = getOrCreateTable(dmPackage, "fasilitas");
    addColumn(tFasilitas, "id_fasilitas", "INT", true, false);
    addColumn(tFasilitas, "nama_fasilitas", "VARCHAR(100)", false, false);
    addColumn(tFasilitas, "ikon", "VARCHAR(50)", false, false);
    tFasilitas.Attributes.Refresh();
    tables["fasilitas"] = tFasilitas;

    // 4. kamar_fasilitas (Pivot M:N)
    var tKamarFas = getOrCreateTable(dmPackage, "kamar_fasilitas");
    addColumn(tKamarFas, "id_kamar", "INT", true, true);
    addColumn(tKamarFas, "id_fasilitas", "INT", true, true);
    tKamarFas.Attributes.Refresh();
    tables["kamar_fasilitas"] = tKamarFas;

    // 5. blokir_tanggal
    var tBlokir = getOrCreateTable(dmPackage, "blokir_tanggal");
    addColumn(tBlokir, "id_blokir", "INT", true, false);
    addColumn(tBlokir, "id_kamar", "INT", false, true);
    addColumn(tBlokir, "id_admin", "INT", false, true);
    addColumn(tBlokir, "tanggal_mulai", "DATE", false, false);
    addColumn(tBlokir, "tanggal_selesai", "DATE", false, false);
    addColumn(tBlokir, "alasan", "VARCHAR(255)", false, false);
    addColumn(tBlokir, "created_at", "DATETIME", false, false);
    tBlokir.Attributes.Refresh();
    tables["blokir_tanggal"] = tBlokir;

    // 6. tamu
    var tTamu = getOrCreateTable(dmPackage, "tamu");
    addColumn(tTamu, "id_tamu", "INT", true, false);
    addColumn(tTamu, "nama_lengkap", "VARCHAR(150)", false, false);
    addColumn(tTamu, "no_whatsapp", "VARCHAR(20)", false, false);
    addColumn(tTamu, "email", "VARCHAR(100)", false, false);
    tTamu.Attributes.Refresh();
    tables["tamu"] = tTamu;

    // 7. reservasi
    var tReservasi = getOrCreateTable(dmPackage, "reservasi");
    addColumn(tReservasi, "id_reservasi", "INT", true, false);
    addColumn(tReservasi, "kode_pesanan", "VARCHAR(50)", false, false);
    addColumn(tReservasi, "id_tamu", "INT", false, true);
    addColumn(tReservasi, "id_kamar", "INT", false, true);
    addColumn(tReservasi, "id_admin", "INT", false, true);
    addColumn(tReservasi, "tanggal_check_in", "DATE", false, false);
    addColumn(tReservasi, "tanggal_check_out", "DATE", false, false);
    addColumn(tReservasi, "jumlah_tamu", "INT", false, false);
    addColumn(tReservasi, "total_harga", "DECIMAL(12,2)", false, false);
    addColumn(tReservasi, "total_dibayar", "DECIMAL(12,2)", false, false);
    addColumn(tReservasi, "sisa_tagihan", "DECIMAL(12,2)", false, false);
    addColumn(tReservasi, "status_reservasi", "ENUM", false, false);
    addColumn(tReservasi, "sumber_reservasi", "ENUM", false, false);
    addColumn(tReservasi, "catatan", "TEXT", false, false);
    addColumn(tReservasi, "batas_bayar_dp", "DATETIME", false, false);
    addColumn(tReservasi, "waktu_dibuat", "DATETIME", false, false);
    tReservasi.Attributes.Refresh();
    tables["reservasi"] = tReservasi;

    // 8. pembayaran
    var tPembayaran = getOrCreateTable(dmPackage, "pembayaran");
    addColumn(tPembayaran, "id_pembayaran", "INT", true, false);
    addColumn(tPembayaran, "id_reservasi", "INT", false, true);
    addColumn(tPembayaran, "jenis_pembayaran", "ENUM", false, false);
    addColumn(tPembayaran, "jumlah", "DECIMAL(12,2)", false, false);
    addColumn(tPembayaran, "metode", "VARCHAR(50)", false, false);
    addColumn(tPembayaran, "bukti_bayar", "VARCHAR(255)", false, false);
    addColumn(tPembayaran, "status_pembayaran", "ENUM", false, false);
    addColumn(tPembayaran, "catatan_admin", "TEXT", false, false);
    addColumn(tPembayaran, "waktu_bayar", "DATETIME", false, false);
    addColumn(tPembayaran, "waktu_verifikasi", "DATETIME", false, false);
    tPembayaran.Attributes.Refresh();
    tables["pembayaran"] = tPembayaran;

    // 9. pembatalan
    var tPembatalan = getOrCreateTable(dmPackage, "pembatalan");
    addColumn(tPembatalan, "id_pembatalan", "INT", true, false);
    addColumn(tPembatalan, "id_reservasi", "INT", false, true);
    addColumn(tPembatalan, "id_admin", "INT", false, true);
    addColumn(tPembatalan, "alasan", "TEXT", false, false);
    addColumn(tPembatalan, "status_pembatalan", "ENUM", false, false);
    addColumn(tPembatalan, "catatan_admin", "TEXT", false, false);
    addColumn(tPembatalan, "waktu_pengajuan", "DATETIME", false, false);
    addColumn(tPembatalan, "waktu_keputusan", "DATETIME", false, false);
    tPembatalan.Attributes.Refresh();
    tables["pembatalan"] = tPembatalan;

    // 10. notifikasi
    var tNotif = getOrCreateTable(dmPackage, "notifikasi");
    addColumn(tNotif, "id_notifikasi", "INT", true, false);
    addColumn(tNotif, "id_reservasi", "INT", false, true);
    addColumn(tNotif, "penerima", "VARCHAR(50)", false, false);
    addColumn(tNotif, "jenis", "VARCHAR(50)", false, false);
    addColumn(tNotif, "pesan", "TEXT", false, false);
    addColumn(tNotif, "status_kirim", "VARCHAR(20)", false, false);
    addColumn(tNotif, "waktu_kirim", "DATETIME", false, false);
    tNotif.Attributes.Refresh();
    tables["notifikasi"] = tNotif;

    // 11. admin
    var tAdmin = getOrCreateTable(dmPackage, "admin");
    addColumn(tAdmin, "id_admin", "INT", true, false);
    addColumn(tAdmin, "nama_lengkap", "VARCHAR(100)", false, false);
    addColumn(tAdmin, "username", "VARCHAR(50)", false, false);
    addColumn(tAdmin, "password_hash", "VARCHAR(255)", false, false);
    tAdmin.Attributes.Refresh();
    tables["admin"] = tAdmin;

    // 12. destinasi_wisata
    var tDestinasi = getOrCreateTable(dmPackage, "destinasi_wisata");
    addColumn(tDestinasi, "id_destinasi", "INT", true, false);
    addColumn(tDestinasi, "id_admin", "INT", false, true);
    addColumn(tDestinasi, "nama_destinasi", "VARCHAR(150)", false, false);
    addColumn(tDestinasi, "deskripsi", "TEXT", false, false);
    addColumn(tDestinasi, "lokasi", "VARCHAR(255)", false, false);
    addColumn(tDestinasi, "jarak_dari_homestay", "DECIMAL(5,2)", false, false);
    tDestinasi.Attributes.Refresh();
    tables["destinasi_wisata"] = tDestinasi;

    // 13. konten_halaman
    var tKonten = getOrCreateTable(dmPackage, "konten_halaman");
    addColumn(tKonten, "id_konten", "INT", true, false);
    addColumn(tKonten, "id_admin", "INT", false, true);
    addColumn(tKonten, "id_homestay", "INT", false, true);
    addColumn(tKonten, "nama_halaman", "VARCHAR(50)", false, false);
    addColumn(tKonten, "judul", "VARCHAR(255)", false, false);
    addColumn(tKonten, "isi", "TEXT", false, false);
    addColumn(tKonten, "terakhir_diubah", "DATETIME", false, false);
    tKonten.Attributes.Refresh();
    tables["konten_halaman"] = tKonten;

    // 14. foto
    var tFoto = getOrCreateTable(dmPackage, "foto");
    addColumn(tFoto, "id_foto", "INT", true, false);
    addColumn(tFoto, "id_homestay", "INT", false, true);
    addColumn(tFoto, "id_kamar", "INT", false, true);
    addColumn(tFoto, "id_destinasi", "INT", false, true);
    addColumn(tFoto, "url", "VARCHAR(255)", false, false);
    addColumn(tFoto, "keterangan", "VARCHAR(150)", false, false);
    addColumn(tFoto, "urutan", "INT", false, false);
    tFoto.Attributes.Refresh();
    tables["foto"] = tFoto;

    // Relasi Antar Tabel
    log("Menghubungkan Relasi Foreign Key...");
    addFKRelation(tables["kamar"], tables["homestay"], "FK_kamar_homestay", "*", "1");
    addFKRelation(tables["kamar_fasilitas"], tables["kamar"], "FK_kmrfas_kamar", "*", "1");
    addFKRelation(tables["kamar_fasilitas"], tables["fasilitas"], "FK_kmrfas_fasilitas", "*", "1");
    addFKRelation(tables["blokir_tanggal"], tables["kamar"], "FK_blokir_kamar", "*", "1");
    addFKRelation(tables["blokir_tanggal"], tables["admin"], "FK_blokir_admin", "*", "1");

    addFKRelation(tables["reservasi"], tables["tamu"], "FK_reservasi_tamu", "*", "1");
    addFKRelation(tables["reservasi"], tables["kamar"], "FK_reservasi_kamar", "*", "1");
    addFKRelation(tables["reservasi"], tables["admin"], "FK_reservasi_admin", "*", "0..1");

    addFKRelation(tables["pembayaran"], tables["reservasi"], "FK_pembayaran_reservasi", "*", "1");
    addFKRelation(tables["pembatalan"], tables["reservasi"], "FK_pembatalan_reservasi", "0..1", "1");
    addFKRelation(tables["pembatalan"], tables["admin"], "FK_pembatalan_admin", "*", "1");
    addFKRelation(tables["notifikasi"], tables["reservasi"], "FK_notif_reservasi", "*", "0..1");

    addFKRelation(tables["destinasi_wisata"], tables["admin"], "FK_destinasi_admin", "*", "1");
    addFKRelation(tables["konten_halaman"], tables["admin"], "FK_konten_admin", "*", "1");
    addFKRelation(tables["konten_halaman"], tables["homestay"], "FK_konten_homestay", "*", "1");

    addFKRelation(tables["foto"], tables["homestay"], "FK_foto_homestay", "*", "0..1");
    addFKRelation(tables["foto"], tables["kamar"], "FK_foto_kamar", "*", "0..1");
    addFKRelation(tables["foto"], tables["destinasi_wisata"], "FK_foto_destinasi", "*", "0..1");

    // Layout Diagram PDM
    log("Menyusun Posisi Layout Diagram PDM...");
    // Kolom 1 (X: 40 - 280)
    placeOnDiagram(diagram, tables["fasilitas"],        40,   -50,  280,  -190);
    placeOnDiagram(diagram, tables["kamar_fasilitas"],  40,  -240,  280,  -350);
    placeOnDiagram(diagram, tables["foto"],             40,  -400,  280,  -570);
    placeOnDiagram(diagram, tables["destinasi_wisata"], 40,  -620,  280,  -800);
    placeOnDiagram(diagram, tables["konten_halaman"],   40,  -850,  280, -1040);

    // Kolom 2 (X: 360 - 640)
    placeOnDiagram(diagram, tables["homestay"],        360,   -50,  640,  -260);
    placeOnDiagram(diagram, tables["kamar"],           360,  -320,  640,  -550);
    placeOnDiagram(diagram, tables["blokir_tanggal"],  360,  -610,  640,  -800);

    // Kolom 3 (X: 720 - 980)
    placeOnDiagram(diagram, tables["admin"],           720,   -50,  980,  -200);

    // Kolom 4 (X: 1060 - 1360)
    placeOnDiagram(diagram, tables["tamu"],           1060,   -50, 1340,  -200);
    placeOnDiagram(diagram, tables["reservasi"],      1060,  -270, 1360,  -680);
    placeOnDiagram(diagram, tables["notifikasi"],     1060,  -740, 1340,  -930);

    // Kolom 5 (X: 1440 - 1720)
    placeOnDiagram(diagram, tables["pembayaran"],     1440,  -270, 1720,  -520);
    placeOnDiagram(diagram, tables["pembatalan"],     1440,  -580, 1720,  -800);

    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Tabel Relasi (PDM) Berhasil Dibuat di Enterprise Architect! ===");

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

