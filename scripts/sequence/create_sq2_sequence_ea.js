/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-02 – Membuat Reservasi (Termasuk Fragment Alt)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ2-membuat-reservasi.md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateSQ2Sequence.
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

    log("=== Memulai Pembuatan Sequence Diagram: SQ-02 Membuat Reservasi ===");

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
    var diagName = "SQ-02: Membuat Reservasi";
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
        diagram.Notes = "Sequence Diagram SQ-02 Membuat Reservasi kamar online dengan guest checkout dan auto-lock 5 jam.";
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

    // 3. Buat 6 Lifelines (Partisipan Diagram)
    log("Membuat 6 Partisipan Lifeline...");
    var pPengunjung = getOrCreateLifeline(sqPackage, "Pengunjung", "Actor");
    var pForm       = getOrCreateLifeline(sqPackage, "Form: Form Reservasi", "Sequence");
    var pKamar      = getOrCreateLifeline(sqPackage, "kamar: Kamar", "Sequence");
    var pReservasi  = getOrCreateLifeline(sqPackage, "reservasi: Reservasi", "Sequence");
    var pNotifikasi = getOrCreateLifeline(sqPackage, "notifikasi: Notifikasi WhatsApp", "Sequence");
    var pAdmin      = getOrCreateLifeline(sqPackage, "Admin", "Actor");

    // 4. Posisikan Lifeline di Diagram
    log("Menyusun Posisi Partisipan Lifeline...");
    var topPos = -50;
    var bottomPos = -900;

    placeDiagramObject(diagram, pPengunjung,   60,  150, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pForm,        280,  430, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pKamar,       560,  680, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pReservasi,   810,  950, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pNotifikasi, 1080, 1250, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pAdmin,      1380, 1470, topPos, bottomPos, 2);

    // 5. Buat Combined Fragment (Alt: Kamar tersedia vs Kamar tidak tersedia)
    log("Membuat Interaction Fragment (alt)...");
    var fragAlt = getOrCreateLifeline(sqPackage, "alt [Kamar tersedia / Kamar tidak tersedia]", "InteractionFragment");
    fragAlt.Stereotype = "alt";
    fragAlt.Notes = "[Kamar tersedia]\n--\n[else Kamar tidak tersedia]";
    fragAlt.Update();
    // Posisikan kotak fragment melingkupi alur alt
    placeDiagramObject(diagram, fragAlt, 230, 1500, -320, -870, 1);

    // 6. Buat Seluruh Pesan Sequence (Messages)
    log("Menghubungkan Pesan Sequence (Messages)...");

    // Pesan Awal (Sebelum percabangan)
    addSequenceMessage(diagram, pPengunjung, pForm,      "1: pilih kamar dan tanggal()",           1,  -90, false);
    addSequenceMessage(diagram, pPengunjung, pForm,      "2: isi data tamu()",                     2, -140, false);
    addSequenceMessage(diagram, pPengunjung, pForm,      "3: klik reservasi()",                    3, -190, false);
    addSequenceMessage(diagram, pForm,       pKamar,     "4: cekDanKunciKamar(tglMasuk, tglKeluar)", 4, -250, false);

    // Cabang 1: Kamar Tersedia
    addSequenceMessage(diagram, pKamar,      pForm,      "5: [tersedia] kamar terkunci",           5, -350, true);
    addSequenceMessage(diagram, pForm,       pReservasi, "6: buatReservasi(dataTamu)",             6, -400, false);
    addSequenceMessage(diagram, pReservasi,  pReservasi, "7: generateKodePesanan()",               7, -450, false); // Self-call
    addSequenceMessage(diagram, pReservasi,  pReservasi, "8: hitungBatasDP(5 jam)",                8, -500, false); // Self-call
    addSequenceMessage(diagram, pReservasi,  pNotifikasi,"9: kirimNotifikasiReservasiBaru()",      9, -550, false);
    addSequenceMessage(diagram, pNotifikasi, pPengunjung,"10: kode pesanan dan instruksi DP",     10, -600, true);
    addSequenceMessage(diagram, pNotifikasi, pAdmin,     "11: notif reservasi baru",              11, -650, true);
    addSequenceMessage(diagram, pForm,       pPengunjung,"12: tampil konfirmasi & kode pesanan",   12, -700, true);

    // Cabang 2: Kamar Tidak Tersedia (Else)
    addSequenceMessage(diagram, pKamar,      pForm,      "13: [tidak tersedia] kamar penuh",       13, -770, true);
    addSequenceMessage(diagram, pForm,       pPengunjung,"14: tampil pesan pilih tanggal/kamar lain", 14, -820, true);

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-02 Berhasil Dibuat di Enterprise Architect! ===");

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

