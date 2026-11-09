/**
 * Script Otomatis Pembuatan ERD (Notasi Chen - 3NF) di Enterprise Architect
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/rancangan-erd.md (Bagian 1: Notasi Chen)
 *
 * Simbol yang Digunakan:
 * 1. Entitas (Persegi Panjang): Stereotype "ERD_Entity"
 * 2. Relasi (Belah Ketupat / Diamond): Stereotype "ERD_Relationship"
 * 3. Atribut (Elips / Oval): Stereotype "ERD_Attribute" (PK bergaris bawah / tanda [PK])
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateERDChenHomestay.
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

    log("=== Memulai Pembuatan ERD (Notasi Chen): Homestay Cendana ===");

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
    var pkgName = "Homestay Cendana - ERD Chen Model";
    var erdPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            erdPackage = p;
            break;
        }
    }

    if (!erdPackage) {
        erdPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        erdPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 2. Buat Diagram ERD
    var diagName = "ERD Chen Notation - Sistem Informasi Homestay Cendana";
    var diagram = null;
    for (var d = 0; d < erdPackage.Diagrams.Count; d++) {
        var existingDiag = erdPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        // Coba diagram type Entity Relationship, jika tidak ada fallback ke Custom/Logical
        try {
            diagram = erdPackage.Diagrams.AddNew(diagName, "Entity Relationship");
        } catch (e1) {
            diagram = erdPackage.Diagrams.AddNew(diagName, "Custom");
        }
        diagram.Notes = "ERD Notasi Chen Sistem Informasi Homestay Cendana hasil normalisasi 3NF.";
        diagram.Update();
        erdPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Buat Elemen Entitas (Persegi)
    function createEntity(pkg, name) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === name && (el.Stereotype === "ERD_Entity" || el.Type === "Class")) {
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(name, "Class");
        newEl.Stereotype = "ERD_Entity";
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Buat Elemen Relasi (Belah Ketupat / Diamond)
    function createRelationship(pkg, name) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === name && el.Stereotype === "ERD_Relationship") {
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(name, "Class");
        newEl.Stereotype = "ERD_Relationship";
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Buat Elemen Atribut (Elips / Oval)
    function createAttribute(pkg, entityEl, attrName, isPK) {
        var fullName = isPK ? "<u>" + attrName + "</u>" : attrName;
        var newEl = pkg.Elements.AddNew(fullName, "Class");
        newEl.Stereotype = "ERD_Attribute";
        newEl.Update();
        pkg.Elements.Refresh();

        // Hubungkan atribut ke entitasnya
        var conn = entityEl.Connectors.AddNew("", "Association");
        conn.SupplierID = newEl.ElementID;
        conn.Direction = "Unspecified";
        conn.Update();
        entityEl.Connectors.Refresh();

        return newEl;
    }

    // Helper: Hubungkan Entitas ke Relasi (Belah Ketupat) dengan Kardinalitas (1, N, M)
    function connectEntityToRel(entityEl, relEl, cardinality) {
        for (var c = 0; c < entityEl.Connectors.Count; c++) {
            var connExisting = entityEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === relEl.ElementID) {
                return connExisting;
            }
        }
        var conn = entityEl.Connectors.AddNew("", "Association");
        conn.SupplierID = relEl.ElementID;
        conn.Direction = "Unspecified";
        if (cardinality) {
            conn.ClientEnd.Cardinality = cardinality;
        }
        conn.Update();
        entityEl.Connectors.Refresh();
        return conn;
    }

    // Helper: Letakkan Elemen ke Diagram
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

    log("1. Membuat Entitas...");
    var entities = {};
    var entityNames = [
        "Tamu", "Reservasi", "Pembayaran", "Pembatalan", "Kamar",
        "Fasilitas", "Kamar_Fasilitas", "Blokir_Tanggal", "Homestay",
        "Foto", "Admin", "Notifikasi", "Destinasi_Wisata", "Konten_Halaman"
    ];

    for (var i = 0; i < entityNames.length; i++) {
        entities[entityNames[i]] = createEntity(erdPackage, entityNames[i]);
    }

    log("2. Membuat Atribut Elips...");
    // A. Tamu
    createAttribute(erdPackage, entities["Tamu"], "id_tamu", true);
    createAttribute(erdPackage, entities["Tamu"], "nama_lengkap", false);
    createAttribute(erdPackage, entities["Tamu"], "no_whatsapp", false);
    createAttribute(erdPackage, entities["Tamu"], "email", false);

    // B. Reservasi
    createAttribute(erdPackage, entities["Reservasi"], "id_reservasi", true);
    createAttribute(erdPackage, entities["Reservasi"], "kode_pesanan", false);
    createAttribute(erdPackage, entities["Reservasi"], "tgl_check_in", false);
    createAttribute(erdPackage, entities["Reservasi"], "tgl_check_out", false);
    createAttribute(erdPackage, entities["Reservasi"], "jumlah_tamu", false);
    createAttribute(erdPackage, entities["Reservasi"], "total_harga", false);
    createAttribute(erdPackage, entities["Reservasi"], "total_dibayar", false);
    createAttribute(erdPackage, entities["Reservasi"], "sisa_tagihan", false);
    createAttribute(erdPackage, entities["Reservasi"], "status_reservasi", false);
    createAttribute(erdPackage, entities["Reservasi"], "sumber_reservasi", false);
    createAttribute(erdPackage, entities["Reservasi"], "batas_bayar_dp", false);

    // C. Pembayaran
    createAttribute(erdPackage, entities["Pembayaran"], "id_pembayaran", true);
    createAttribute(erdPackage, entities["Pembayaran"], "jenis_pembayaran", false);
    createAttribute(erdPackage, entities["Pembayaran"], "jumlah", false);
    createAttribute(erdPackage, entities["Pembayaran"], "metode", false);
    createAttribute(erdPackage, entities["Pembayaran"], "bukti_bayar", false);
    createAttribute(erdPackage, entities["Pembayaran"], "status_pembayaran", false);
    createAttribute(erdPackage, entities["Pembayaran"], "waktu_bayar", false);

    // D. Pembatalan
    createAttribute(erdPackage, entities["Pembatalan"], "id_pembatalan", true);
    createAttribute(erdPackage, entities["Pembatalan"], "alasan", false);
    createAttribute(erdPackage, entities["Pembatalan"], "status_pembatalan", false);
    createAttribute(erdPackage, entities["Pembatalan"], "waktu_pengajuan", false);
    createAttribute(erdPackage, entities["Pembatalan"], "waktu_keputusan", false);

    // E. Kamar
    createAttribute(erdPackage, entities["Kamar"], "id_kamar", true);
    createAttribute(erdPackage, entities["Kamar"], "nama_kamar", false);
    createAttribute(erdPackage, entities["Kamar"], "tipe", false);
    createAttribute(erdPackage, entities["Kamar"], "kapasitas", false);
    createAttribute(erdPackage, entities["Kamar"], "harga", false);
    createAttribute(erdPackage, entities["Kamar"], "deskripsi", false);
    createAttribute(erdPackage, entities["Kamar"], "status_aktif", false);

    // F. Fasilitas
    createAttribute(erdPackage, entities["Fasilitas"], "id_fasilitas", true);
    createAttribute(erdPackage, entities["Fasilitas"], "nama_fasilitas", false);
    createAttribute(erdPackage, entities["Fasilitas"], "ikon", false);

    // G. Kamar_Fasilitas
    createAttribute(erdPackage, entities["Kamar_Fasilitas"], "id_kamar", true);
    createAttribute(erdPackage, entities["Kamar_Fasilitas"], "id_fasilitas", true);

    // H. Blokir_Tanggal
    createAttribute(erdPackage, entities["Blokir_Tanggal"], "id_blokir", true);
    createAttribute(erdPackage, entities["Blokir_Tanggal"], "tanggal_mulai", false);
    createAttribute(erdPackage, entities["Blokir_Tanggal"], "tanggal_selesai", false);
    createAttribute(erdPackage, entities["Blokir_Tanggal"], "alasan", false);

    // I. Homestay
    createAttribute(erdPackage, entities["Homestay"], "id_homestay", true);
    createAttribute(erdPackage, entities["Homestay"], "nama", false);
    createAttribute(erdPackage, entities["Homestay"], "alamat", false);
    createAttribute(erdPackage, entities["Homestay"], "no_whatsapp", false);
    createAttribute(erdPackage, entities["Homestay"], "jam_check_in", false);
    createAttribute(erdPackage, entities["Homestay"], "jam_check_out", false);

    // J. Admin
    createAttribute(erdPackage, entities["Admin"], "id_admin", true);
    createAttribute(erdPackage, entities["Admin"], "nama_lengkap", false);
    createAttribute(erdPackage, entities["Admin"], "username", false);
    createAttribute(erdPackage, entities["Admin"], "password_hash", false);

    // K. Notifikasi
    createAttribute(erdPackage, entities["Notifikasi"], "id_notifikasi", true);
    createAttribute(erdPackage, entities["Notifikasi"], "penerima", false);
    createAttribute(erdPackage, entities["Notifikasi"], "jenis", false);
    createAttribute(erdPackage, entities["Notifikasi"], "pesan", false);
    createAttribute(erdPackage, entities["Notifikasi"], "status_kirim", false);

    // L. Destinasi_Wisata
    createAttribute(erdPackage, entities["Destinasi_Wisata"], "id_destinasi", true);
    createAttribute(erdPackage, entities["Destinasi_Wisata"], "nama_destinasi", false);
    createAttribute(erdPackage, entities["Destinasi_Wisata"], "deskripsi", false);
    createAttribute(erdPackage, entities["Destinasi_Wisata"], "lokasi", false);
    createAttribute(erdPackage, entities["Destinasi_Wisata"], "jarak_dari_homestay", false);

    // M. Konten_Halaman
    createAttribute(erdPackage, entities["Konten_Halaman"], "id_konten", true);
    createAttribute(erdPackage, entities["Konten_Halaman"], "nama_halaman", false);
    createAttribute(erdPackage, entities["Konten_Halaman"], "judul", false);
    createAttribute(erdPackage, entities["Konten_Halaman"], "isi", false);

    // N. Foto
    createAttribute(erdPackage, entities["Foto"], "id_foto", true);
    createAttribute(erdPackage, entities["Foto"], "url", false);
    createAttribute(erdPackage, entities["Foto"], "keterangan", false);
    createAttribute(erdPackage, entities["Foto"], "urutan", false);

    log("3. Membuat Relasi Belah Ketupat (Diamonds)...");
    var rels = {};

    function addRel(name, ent1, card1, ent2, card2) {
        var r = createRelationship(erdPackage, name);
        connectEntityToRel(ent1, r, card1);
        connectEntityToRel(ent2, r, card2);
        return r;
    }

    rels["mengajukan"]      = addRel("mengajukan",       entities["Tamu"], "1", entities["Reservasi"], "N");
    rels["memesan"]        = addRel("memesan",         entities["Reservasi"], "N", entities["Kamar"], "1");
    rels["dibayar_lewat"]  = addRel("dibayar lewat",   entities["Reservasi"], "1", entities["Pembayaran"], "N");
    rels["dibatalkan"]     = addRel("dibatalkan lewat",entities["Reservasi"], "1", entities["Pembatalan"], "0..1");
    rels["memicu_notif"]   = addRel("memicu",          entities["Reservasi"], "1", entities["Notifikasi"], "N");

    rels["hs_kamar"]       = addRel("memiliki",        entities["Homestay"], "1", entities["Kamar"], "N");
    rels["km_blokir"]      = addRel("memiliki blokir", entities["Kamar"], "1", entities["Blokir_Tanggal"], "N");

    rels["km_fas1"]        = addRel("memiliki",        entities["Kamar"], "1", entities["Kamar_Fasilitas"], "N");
    rels["km_fas2"]        = addRel("terdiri dari",    entities["Fasilitas"], "1", entities["Kamar_Fasilitas"], "N");

    rels["foto_hs"]        = addRel("galeri",          entities["Homestay"], "1", entities["Foto"], "N");
    rels["foto_km"]        = addRel("memiliki foto",   entities["Kamar"], "1", entities["Foto"], "N");
    rels["foto_ds"]        = addRel("memiliki foto",   entities["Destinasi_Wisata"], "1", entities["Foto"], "N");

    rels["adm_res"]        = addRel("mengelola",       entities["Admin"], "1", entities["Reservasi"], "N");
    rels["adm_batal"]      = addRel("menyetujui",      entities["Admin"], "1", entities["Pembatalan"], "N");
    rels["adm_km"]         = addRel("mengelola",       entities["Admin"], "1", entities["Kamar"], "N");
    rels["adm_blokir"]     = addRel("membuat",         entities["Admin"], "1", entities["Blokir_Tanggal"], "N");
    rels["adm_dest"]       = addRel("mengelola",       entities["Admin"], "1", entities["Destinasi_Wisata"], "N");
    rels["adm_konten"]     = addRel("mengubah",        entities["Admin"], "1", entities["Konten_Halaman"], "N");
    rels["hs_konten"]      = addRel("menampilkan",     entities["Homestay"], "1", entities["Konten_Halaman"], "N");

    log("4. Menyusun Posisi Diagram...");

    // Entitas Utama (Ukuran 160 x 60)
    placeOnDiagram(diagram, entities["Homestay"],          450,  -80,   610, -140);
    placeOnDiagram(diagram, entities["Kamar"],             450, -350,   610, -410);
    placeOnDiagram(diagram, entities["Blokir_Tanggal"],    450, -620,   610, -680);

    placeOnDiagram(diagram, entities["Admin"],             820,  -80,   980, -140);

    placeOnDiagram(diagram, entities["Tamu"],             1220,  -80,  1380, -140);
    placeOnDiagram(diagram, entities["Reservasi"],        1220, -350,  1380, -410);
    placeOnDiagram(diagram, entities["Notifikasi"],       1220, -620,  1380, -680);

    placeOnDiagram(diagram, entities["Pembayaran"],       1620, -250,  1780, -310);
    placeOnDiagram(diagram, entities["Pembatalan"],       1620, -480,  1780, -540);

    placeOnDiagram(diagram, entities["Fasilitas"],          60, -250,   220, -310);
    placeOnDiagram(diagram, entities["Kamar_Fasilitas"],    60, -420,   220, -480);
    placeOnDiagram(diagram, entities["Foto"],               60,  -80,   220, -140);
    placeOnDiagram(diagram, entities["Destinasi_Wisata"],   60, -620,   220, -680);
    placeOnDiagram(diagram, entities["Konten_Halaman"],    450, -850,   610, -910);

    // Relasi Belah Ketupat (Ukuran 120 x 50)
    placeOnDiagram(diagram, rels["mengajukan"],           1240, -210,  1360, -260);
    placeOnDiagram(diagram, rels["memesan"],               840, -355,   960, -405);
    placeOnDiagram(diagram, rels["dibayar_lewat"],        1440, -280,  1560, -330);
    placeOnDiagram(diagram, rels["dibatalkan"],           1440, -440,  1560, -490);
    placeOnDiagram(diagram, rels["memicu_notif"],         1240, -490,  1360, -540);

    placeOnDiagram(diagram, rels["hs_kamar"],              470, -220,   590, -270);
    placeOnDiagram(diagram, rels["km_blokir"],             470, -490,   590, -540);

    placeOnDiagram(diagram, rels["km_fas1"],               280, -370,   400, -420);
    placeOnDiagram(diagram, rels["km_fas2"],                80, -340,   200, -390);

    placeOnDiagram(diagram, rels["foto_hs"],               290,  -85,   410, -135);
    placeOnDiagram(diagram, rels["foto_km"],               260, -210,   380, -260);

    placeOnDiagram(diagram, rels["adm_res"],              1030, -230,  1150, -280);
    placeOnDiagram(diagram, rels["adm_km"],                660, -230,   780, -280);
    placeOnDiagram(diagram, rels["adm_batal"],            1100, -480,  1220, -530);

    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: ERD (Notasi Chen) Berhasil Dibuat di Enterprise Architect! ===");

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

