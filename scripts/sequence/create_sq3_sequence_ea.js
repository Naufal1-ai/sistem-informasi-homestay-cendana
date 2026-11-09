/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-03 – Konfirmasi Pembayaran DP
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ3-Konfirmasi Pembayaran DP.md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateSQ3Sequence.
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

    log("=== Memulai Pembuatan Sequence Diagram: SQ-03 Konfirmasi Pembayaran DP ===");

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

    // 1. Buat Sub-Package Khusus untuk Sequence Diagrams
    var pkgName = "Homestay Cendana - Sequence Model";
    var sqPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            sqPackage = p;
            break;
        }
    }

    if (!sqPackage) {
        sqPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        sqPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 2. Buat Diagram Sequence
    var diagName = "SQ-03: Konfirmasi Pembayaran DP";
    var diagram = null;
    for (var d = 0; d < sqPackage.Diagrams.Count; d++) {
        var existingDiag = sqPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        diagram = sqPackage.Diagrams.AddNew(diagName, "Sequence");
        diagram.Notes = "Sequence Diagram SQ-03 Alur verifikasi bukti transfer DP oleh Admin dan penerbitan status terkonfirmasi.";
        diagram.Update();
        sqPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Cari atau Buat Lifeline / Actor Element
    function getOrCreateLifeline(pkg, name, type) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === name && (el.Type === type || el.Type === "Sequence")) {
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(name, type);
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Letakkan Lifeline pada Diagram
    function placeLifeline(diag, element, left, right, top, bottom) {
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
        diagObj.right = right;
        diagObj.top = top;
        diagObj.bottom = bottom;
        diagObj.Update();
        return diagObj;
    }

    // Helper: Tambah Pesan Sequence
    function addSequenceMessage(diag, sourceEl, targetEl, msgName, seqNo, ptY, isReturn) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID && connExisting.Name === msgName && connExisting.Type === "Sequence") {
                return connExisting;
            }
        }

        var conn = sourceEl.Connectors.AddNew(msgName, "Sequence");
        conn.SupplierID = targetEl.ElementID;
        conn.SequenceNo = seqNo;
        try { conn.DiagramID = diag.DiagramID; } catch (e) {}
        try { conn.PtY = ptY; } catch (e) {}

        if (isReturn) {
            conn.Subtype = "Return";
            conn.Stereotype = "return";
        } else {
            conn.Subtype = "Call";
            conn.Stereotype = "";
        }

        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // 3. Buat 5 Lifelines (Partisipan Diagram)
    log("Membuat 5 Partisipan Lifeline...");
    var pPengunjung = getOrCreateLifeline(sqPackage, "Pengunjung", "Actor");
    var pAdmin      = getOrCreateLifeline(sqPackage, "Admin", "Actor");
    var pHalaman    = getOrCreateLifeline(sqPackage, "Halaman: Halaman Kelola Reservasi", "Sequence");
    var pReservasi  = getOrCreateLifeline(sqPackage, "reservasi: Reservasi", "Sequence");
    var pNotifikasi = getOrCreateLifeline(sqPackage, "notifikasi: Notifikasi WhatsApp", "Sequence");

    // 4. Posisikan Lifeline di Diagram
    log("Menyusun Posisi Partisipan Lifeline...");
    var topPos = -50;
    var bottomPos = -720;

    placeLifeline(diagram, pPengunjung,   60,  150, topPos, bottomPos);
    placeLifeline(diagram, pAdmin,       280,  370, topPos, bottomPos);
    placeLifeline(diagram, pHalaman,     500,  670, topPos, bottomPos);
    placeLifeline(diagram, pReservasi,   800,  930, topPos, bottomPos);
    placeLifeline(diagram, pNotifikasi, 1060, 1220, topPos, bottomPos);

    // 5. Buat Urutan Pesan (Messages)
    log("Menghubungkan Pesan Sequence (Messages)...");

    // 1: Pengunjung ->> Admin: bayar DP dan kirim bukti pembayaran()
    addSequenceMessage(diagram, pPengunjung, pAdmin,     "1: bayar DP dan kirim bukti pembayaran()", 1, -100, false);

    // 2: Admin ->> Halaman: buka daftar reservasi()
    addSequenceMessage(diagram, pAdmin,      pHalaman,   "2: buka daftar reservasi()",               2, -160, false);

    // 3: Halaman ->> Reservasi: getReservasiMenungguDP()
    addSequenceMessage(diagram, pHalaman,    pReservasi, "3: getReservasiMenungguDP()",              3, -220, false);

    // 4: Reservasi -->> Halaman: daftar reservasi
    addSequenceMessage(diagram, pReservasi,  pHalaman,   "4: daftar reservasi",                      4, -280, true);

    // 5: Halaman -->> Admin: tampil detail reservasi
    addSequenceMessage(diagram, pHalaman,    pAdmin,     "5: tampil detail reservasi",               5, -340, true);

    // 6: Admin ->> Halaman: klik konfirmasi DP()
    addSequenceMessage(diagram, pAdmin,      pHalaman,   "6: klik konfirmasi DP()",                  6, -400, false);

    // 7: Halaman ->> Reservasi: ubahStatus("terkonfirmasi")
    addSequenceMessage(diagram, pHalaman,    pReservasi, '7: ubahStatus("terkonfirmasi")',           7, -460, false);

    // 8: Reservasi ->> Notifikasi: kirimNotifikasiKonfirmasi()
    addSequenceMessage(diagram, pReservasi,  pNotifikasi,"8: kirimNotifikasiKonfirmasi()",           8, -520, false);

    // 9: Notifikasi -->> Pengunjung: reservasi terkonfirmasi
    addSequenceMessage(diagram, pNotifikasi, pPengunjung,"9: reservasi terkonfirmasi",               9, -580, true);

    // 10: Halaman -->> Admin: tampil status terkonfirmasi
    addSequenceMessage(diagram, pHalaman,    pAdmin,     "10: tampil status terkonfirmasi",          10, -640, true);

    // 6. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-03 Berhasil Dibuat di Enterprise Architect! ===");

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

