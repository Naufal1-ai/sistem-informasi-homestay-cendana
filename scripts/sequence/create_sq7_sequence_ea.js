/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-07 – Input Reservasi Manual (WA / OTA / Walk-in)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ7-Input Reservasi Manual.md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateSQ7Sequence.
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

    log("=== Memulai Pembuatan Sequence Diagram: SQ-07 Input Reservasi Manual ===");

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
    var diagName = "SQ-07: Input Reservasi Manual";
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
        diagram.Notes = "Sequence Diagram SQ-07 Pencatatan reservasi manual dari jalur luar (WA / OTA / Walk-in) oleh Admin dengan validasi ketersediaan kamar.";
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
    var pAdmin      = getOrCreateLifeline(sqPackage, "Admin", "Actor");
    var pForm       = getOrCreateLifeline(sqPackage, "Form: Form Input Reservasi Admin", "Sequence");
    var pKamar      = getOrCreateLifeline(sqPackage, "kamar: Kamar", "Sequence");
    var pReservasi  = getOrCreateLifeline(sqPackage, "reservasi: Reservasi", "Sequence");
    var pNotifikasi = getOrCreateLifeline(sqPackage, "notifikasi: Notifikasi WhatsApp", "Sequence");
    var pTamu       = getOrCreateLifeline(sqPackage, "Tamu", "Actor");

    // 4. Posisikan Lifeline di Diagram
    log("Menyusun Posisi Partisipan Lifeline...");
    var topPos = -50;
    var bottomPos = -770;

    placeDiagramObject(diagram, pAdmin,       60,  150, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pForm,       270,  440, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pKamar,      560,  670, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pReservasi,  790,  930, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pNotifikasi,1050, 1220, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pTamu,      1340, 1430, topPos, bottomPos, 2);

    // 5. Buat Combined Fragment (Alt: Kamar tersedia vs Kamar tidak tersedia)
    log("Membuat Interaction Fragment (alt)...");
    var fragAlt = getOrCreateLifeline(sqPackage, "alt [Kamar tersedia / Kamar tidak tersedia]", "InteractionFragment");
    fragAlt.Stereotype = "alt";
    fragAlt.Notes = "[Kamar tersedia]\n--\n[else Kamar tidak tersedia]";
    fragAlt.Update();
    placeDiagramObject(diagram, fragAlt, 40, 1450, -270, -730, 1);

    // 6. Buat Seluruh Pesan Sequence (Messages)
    log("Menghubungkan Pesan Sequence (Messages)...");

    // Pesan Awal (Sebelum percabangan)
    addSequenceMessage(diagram, pAdmin, pForm,  "1: isi data tamu, kamar, tanggal, sumber()",     1, -100, false);
    addSequenceMessage(diagram, pAdmin, pForm,  "2: klik simpan()",                                2, -150, false);
    addSequenceMessage(diagram, pForm,  pKamar, "3: cekDanKunciKamar(tglMasuk, tglKeluar)",        3, -210, false);

    // Cabang 1: Kamar Tersedia
    addSequenceMessage(diagram, pKamar,      pForm,      "4: [tersedia] kamar terkunci",           4, -300, true);
    addSequenceMessage(diagram, pForm,       pReservasi, "5: buatReservasi(dataTamu, sumber)",     5, -350, false);
    addSequenceMessage(diagram, pReservasi,  pReservasi, "6: generateKodePesanan()",               6, -400, false); // Self-call
    addSequenceMessage(diagram, pReservasi,  pNotifikasi,"7: kirimNotifikasiReservasi()",          7, -450, false);
    addSequenceMessage(diagram, pNotifikasi, pTamu,      "8: kode pesanan dan detail reservasi",   8, -500, true);
    addSequenceMessage(diagram, pForm,       pAdmin,     "9: tampil reservasi tersimpan",          9, -550, true);

    // Cabang 2: Kamar Tidak Tersedia (Else)
    addSequenceMessage(diagram, pKamar,      pForm,      "10: [tidak tersedia] kamar penuh",       10, -630, true);
    addSequenceMessage(diagram, pForm,       pAdmin,     "11: tampil pesan kamar tidak tersedia",  11, -680, true);

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-07 Berhasil Dibuat di Enterprise Architect! ===");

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

