/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-05 – Pembatalan Otomatis (DP Melewati 5 Jam)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ5-Pembatalan Otomatis (DP Melewati 5 Jam).md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateSQ5Sequence.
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

    log("=== Memulai Pembuatan Sequence Diagram: SQ-05 Pembatalan Otomatis (DP 5 Jam) ===");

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
    var diagName = "SQ-05: Pembatalan Otomatis (DP Melewati 5 Jam)";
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
        diagram.Notes = "Sequence Diagram SQ-05 Pembatalan Otomatis: Cron job penjadwal sistem membatalkan reservasi lewat 5 jam tanpa bukti bayar, melepas kunci kamar, dan menyiarkan notifikasi WA.";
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

    // 3. Buat 6 Lifelines (Partisipan Lengkap)
    log("Membuat 6 Partisipan Lifeline...");
    var pSistem     = getOrCreateLifeline(sqPackage, "Sistem: Penjadwal Sistem", "Sequence");
    var pReservasi  = getOrCreateLifeline(sqPackage, "reservasi: Reservasi", "Sequence");
    var pKamar      = getOrCreateLifeline(sqPackage, "kamar: Kamar", "Sequence");
    var pNotifikasi = getOrCreateLifeline(sqPackage, "notifikasi: Notifikasi WhatsApp", "Sequence");
    var pPengunjung = getOrCreateLifeline(sqPackage, "Pengunjung", "Actor");
    var pAdmin      = getOrCreateLifeline(sqPackage, "Admin", "Actor");

    // 4. Posisikan Lifeline di Diagram
    log("Menyusun Posisi Partisipan Lifeline...");
    var topPos = -50;
    var bottomPos = -580;

    placeDiagramObject(diagram, pSistem,      60,  210, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pReservasi,  330,  470, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pKamar,      590,  700, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pNotifikasi, 820,  990, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pPengunjung,1110, 1200, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pAdmin,     1320, 1410, topPos, bottomPos, 2);

    // 5. Buat Combined Fragment (Loop: Setiap reservasi kedaluwarsa)
    log("Membuat Interaction Fragment (loop)...");
    var fragLoop = getOrCreateLifeline(sqPackage, "loop [setiap reservasi kedaluwarsa]", "InteractionFragment");
    fragLoop.Stereotype = "loop";
    fragLoop.Notes = "[setiap reservasi kedaluwarsa]";
    fragLoop.Update();
    placeDiagramObject(diagram, fragLoop, 40, 1430, -210, -530, 1);

    // 6. Buat Seluruh Pesan Sequence (Messages)
    log("Menghubungkan Pesan Sequence (Messages)...");

    // Di luar loop: Pengecekan daftar reservasi kedaluwarsa
    addSequenceMessage(diagram, pSistem,    pReservasi,  "1: getReservasiMelewatiBatasDP()",                1, -100, false);
    addSequenceMessage(diagram, pReservasi, pSistem,     "2: daftar reservasi kedaluwarsa",                 2, -150, true);

    // Di dalam loop: Pembatalan dan pelepasan kamar tiap item
    addSequenceMessage(diagram, pSistem,    pReservasi,  "3: batalkanOtomatis()",                           3, -250, false);
    addSequenceMessage(diagram, pReservasi, pKamar,      "4: lepasKunci(tglMasuk, tglKeluar)",              4, -310, false);
    addSequenceMessage(diagram, pReservasi, pNotifikasi, "5: kirimNotifikasiPembatalanOtomatis()",          5, -370, false);
    addSequenceMessage(diagram, pNotifikasi,pPengunjung, "6: reservasi dibatalkan otomatis",                6, -430, true);
    addSequenceMessage(diagram, pNotifikasi,pAdmin,      "7: reservasi dibatalkan otomatis",                7, -480, true);

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-05 Berhasil Dibuat di Enterprise Architect! ===");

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

