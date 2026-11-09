/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-08 – Blokir Tanggal Kamar (Termasuk Fragment Alt)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ8-Blokir Tanggal Kamar.md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateSQ8Sequence.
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

    log("=== Memulai Pembuatan Sequence Diagram: SQ-08 Blokir Tanggal Kamar ===");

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
    var diagName = "SQ-08: Blokir Tanggal Kamar";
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
        diagram.Notes = "Sequence Diagram SQ-08 Fitur Admin untuk memblokir tanggal kamar (misal: perbaikan / maintenance) dengan validasi pengecekan bentrok jadwal.";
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

    // Helper: Letakkan Elemen pada Diagram
    function placeDiagramObject(diag, element, left, right, top, bottom, sequence) {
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
        if (sequence !== undefined && sequence !== null) {
            diagObj.Sequence = sequence;
        }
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

    // 3. Buat 3 Lifelines (Partisipan Lengkap)
    log("Membuat 3 Partisipan Lifeline...");
    var pAdmin   = getOrCreateLifeline(sqPackage, "Admin", "Actor");
    var pHalaman = getOrCreateLifeline(sqPackage, "Halaman: Halaman Kelola Kamar", "Sequence");
    var pKamar   = getOrCreateLifeline(sqPackage, "kamar: Kamar", "Sequence");

    // 4. Posisikan Lifeline di Diagram
    log("Menyusun Posisi Partisipan Lifeline...");
    var topPos = -50;
    var bottomPos = -700;

    placeDiagramObject(diagram, pAdmin,    80, 170, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pHalaman, 340, 520, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pKamar,   680, 810, topPos, bottomPos, 2);

    // 5. Buat Combined Fragment (Alt: Bebas reservasi vs Bentrok reservasi)
    log("Membuat Interaction Fragment (alt)...");
    var fragAlt = getOrCreateLifeline(sqPackage, "alt [Tidak ada reservasi / Ada bentrok reservasi]", "InteractionFragment");
    fragAlt.Stereotype = "alt";
    fragAlt.Notes = "[Tidak ada reservasi pada rentang tanggal]\n--\n[else Ada reservasi pada rentang tanggal]";
    fragAlt.Update();
    placeDiagramObject(diagram, fragAlt, 50, 830, -260, -660, 1);

    // 6. Buat Seluruh Pesan Sequence (Messages)
    log("Menghubungkan Pesan Sequence (Messages)...");

    // Pesan Awal (Sebelum percabangan)
    addSequenceMessage(diagram, pAdmin,   pHalaman, "1: pilih kamar dan rentang tanggal()",                    1, -100, false);
    addSequenceMessage(diagram, pAdmin,   pHalaman, "2: klik blokir tanggal()",                                2, -150, false);
    addSequenceMessage(diagram, pHalaman, pKamar,   "3: cekReservasiPadaTanggal(tglMulai, tglSelesai)",        3, -210, false);

    // Cabang 1: Tidak ada reservasi (Bebas)
    addSequenceMessage(diagram, pKamar,   pHalaman, "4: [bebas] tanggal bebas",                                4, -290, true);
    addSequenceMessage(diagram, pHalaman, pKamar,   "5: blokirTanggal(tglMulai, tglSelesai)",                  5, -350, false);
    addSequenceMessage(diagram, pKamar,   pHalaman, "6: tanggal terblokir",                                    6, -410, true);
    addSequenceMessage(diagram, pHalaman, pAdmin,   "7: tampil tanggal berhasil diblokir",                     7, -470, true);

    // Cabang 2: Ada reservasi (Bentrok / Else)
    addSequenceMessage(diagram, pKamar,   pHalaman, "8: [bentrok] tanggal bentrok dengan reservasi",           8, -550, true);
    addSequenceMessage(diagram, pHalaman, pAdmin,   "9: tampil pesan tanggal tidak dapat diblokir",            9, -610, true);

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-08 Berhasil Dibuat di Enterprise Architect! ===");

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

