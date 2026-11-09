/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-01 – Cek Ketersediaan Kamar
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ1-membuat-ketersediaan-kamar.md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateSQ1Sequence.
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

    log("=== Memulai Pembuatan Sequence Diagram: SQ-01 Cek Ketersediaan Kamar ===");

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
    var diagName = "SQ-01: Cek Ketersediaan Kamar";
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
        diagram.Notes = "Sequence Diagram SQ-01 Cek Ketersediaan Kamar berdasarkan spesifikasi sistem Homestay Cendana.";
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

    // Helper: Letakkan Lifeline pada Diagram Sequence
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

    // Helper: Tambah Pesan Sequence (Call atau Return)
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

    // 3. Buat Lifelines (Partisipan Diagram)
    log("Membuat Partisipan Lifeline...");
    // 1. Pengunjung (Actor)
    var pPengunjung = getOrCreateLifeline(sqPackage, "Pengunjung", "Actor");
    // 2. Katalog (Boundary / UI Lifeline)
    var pKatalog = getOrCreateLifeline(sqPackage, "Katalog: Halaman Katalog Kamar", "Sequence");
    // 3. Kamar (Entity / Class Lifeline)
    var pKamar = getOrCreateLifeline(sqPackage, "kamar: Kamar", "Sequence");

    // 4. Posisikan Lifeline di Diagram
    log("Menyusun Posisi Partisipan Lifeline...");
    var topPos = -50;
    var bottomPos = -450;

    placeLifeline(diagram, pPengunjung,  80, 170, topPos, bottomPos);
    placeLifeline(diagram, pKatalog,     320, 480, topPos, bottomPos);
    placeLifeline(diagram, pKamar,       620, 740, topPos, bottomPos);

    // 5. Buat Urutan Pesan (Messages)
    log("Menghubungkan Pesan Sequence (Messages)...");
    // Pesan 1: Pengunjung ->> Katalog: pilih tanggal menginap()
    addSequenceMessage(diagram, pPengunjung, pKatalog, "1: pilih tanggal menginap()", 1, -110, false);

    // Pesan 2: Katalog ->> Kamar: cekKetersediaan(tglMasuk, tglKeluar)
    addSequenceMessage(diagram, pKatalog, pKamar, "2: cekKetersediaan(tglMasuk, tglKeluar)", 2, -180, false);

    // Pesan 3: Kamar -->> Katalog: daftar kamar tersedia (Return)
    addSequenceMessage(diagram, pKamar, pKatalog, "3: daftar kamar tersedia", 3, -250, true);

    // Pesan 4: Katalog -->> Pengunjung: tampil kamar, harga, dan fasilitas (Return)
    addSequenceMessage(diagram, pKatalog, pPengunjung, "4: tampil kamar, harga, dan fasilitas", 4, -320, true);

    // 6. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-01 Berhasil Dibuat di Enterprise Architect! ===");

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

