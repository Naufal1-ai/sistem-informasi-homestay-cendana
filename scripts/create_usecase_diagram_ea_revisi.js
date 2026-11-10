/**
 * Script Otomatis Pembuatan Use Case Diagram di Enterprise Architect (Sparx Systems)
 * Versi REVISI: Disederhanakan menjadi 10 Use Case bersih sesuai arahan dosen.
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/usecase-homestay-cendana_revisi.md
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

    log("=== Memulai Pembuatan Use Case Diagram Revisi: Homestay Cendana ===");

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

    // 1. Buat Sub-Package Revisi
    var pkgName = "Homestay Cendana - Use Case Model Revisi";
    var ucPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            ucPackage = p;
            break;
        }
    }

    if (!ucPackage) {
        ucPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        ucPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 2. Buat Diagram Use Case
    var diagName = "Use Case Diagram - Homestay Cendana (Revisi)";
    var diagram = null;
    for (var d = 0; d < ucPackage.Diagrams.Count; d++) {
        var existingDiag = ucPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        diagram = ucPackage.Diagrams.AddNew(diagName, "Use Case");
        diagram.Notes = "Use Case Diagram Sistem Informasi Homestay Cendana (Versi Revisi Bersih: 10 Use Case).";
        diagram.Update();
        ucPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Cari atau Buat Elemen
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

    // Helper: Tambah Relasi
    function addConnector(sourceEl, targetEl, type) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID && connExisting.Type === type) {
                return connExisting;
            }
        }
        var conn = sourceEl.Connectors.AddNew("", type);
        conn.SupplierID = targetEl.ElementID;
        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // Helper: Letakkan Objek pada Diagram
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

    // 3. Buat Aktor
    log("Membuat Aktor...");
    var actorTamu  = getOrCreateElement(ucPackage, "Pengunjung (Calon Tamu)", "Actor");
    var actorAdmin = getOrCreateElement(ucPackage, "Admin / Pemilik Homestay", "Actor");

    // 4. Buat Boundary Sistem
    var boundary = getOrCreateElement(ucPackage, "Sistem Informasi Homestay Cendana Kota Sawahlunto", "Boundary");

    // 5. Buat 10 Use Case Bersih
    log("Membuat 10 Use Case Revisi...");
    var uc1  = getOrCreateElement(ucPackage, "UC-01: Lihat Katalog & Info Homestay", "UseCase");
    var uc2  = getOrCreateElement(ucPackage, "UC-02: Membuat Reservasi & Bayar DP", "UseCase");
    var uc3  = getOrCreateElement(ucPackage, "UC-03: Lacak Status & Ajukan Batal", "UseCase");

    var uc4  = getOrCreateElement(ucPackage, "UC-04: Login Administrator", "UseCase");
    var uc5  = getOrCreateElement(ucPackage, "UC-05: Kelola Kamar & Blokir Tanggal", "UseCase");
    var uc6  = getOrCreateElement(ucPackage, "UC-06: Verifikasi Pembayaran DP", "UseCase");
    var uc7  = getOrCreateElement(ucPackage, "UC-07: Input Reservasi Manual (OTA/WA)", "UseCase");
    var uc8  = getOrCreateElement(ucPackage, "UC-08: Kelola Pengajuan Pembatalan", "UseCase");
    var uc9  = getOrCreateElement(ucPackage, "UC-09: Kelola Reservasi, Kalender & Laporan", "UseCase");
    var uc10 = getOrCreateElement(ucPackage, "UC-10: Kelola Konten CMS Wisata & Profil", "UseCase");

    // 6. Hubungkan Relasi Association Aktor -> Use Case
    log("Menghubungkan Relasi Use Case...");
    addConnector(actorTamu, uc1, "Association");
    addConnector(actorTamu, uc2, "Association");
    addConnector(actorTamu, uc3, "Association");

    addConnector(actorAdmin, uc4, "Association");
    addConnector(actorAdmin, uc5, "Association");
    addConnector(actorAdmin, uc6, "Association");
    addConnector(actorAdmin, uc7, "Association");
    addConnector(actorAdmin, uc8, "Association");
    addConnector(actorAdmin, uc9, "Association");
    addConnector(actorAdmin, uc10, "Association");

    // 7. Tata Layout Diagram
    log("Menyusun Posisi Layout Diagram...");
    // Aktor Kiri (Tamu) & Kanan (Admin)
    placeOnDiagram(diagram, actorTamu,    80,  -200, 160,  -310);
    placeOnDiagram(diagram, actorAdmin, 1000,  -350, 1080, -460);

    // Boundary Sistem Tengah
    placeOnDiagram(diagram, boundary,    220,   -40,  920, -780);

    // Use Case Kolom Kiri Dalam Boundary (Tamu)
    placeOnDiagram(diagram, uc1, 260,  -100, 520, -160);
    placeOnDiagram(diagram, uc2, 260,  -200, 520, -260);
    placeOnDiagram(diagram, uc3, 260,  -300, 520, -360);

    // Use Case Kolom Kanan Dalam Boundary (Admin)
    placeOnDiagram(diagram, uc4,  580,  -80,  880, -140);
    placeOnDiagram(diagram, uc5,  580, -170,  880, -230);
    placeOnDiagram(diagram, uc6,  580, -260,  880, -320);
    placeOnDiagram(diagram, uc7,  580, -350,  880, -410);
    placeOnDiagram(diagram, uc8,  580, -440,  880, -500);
    placeOnDiagram(diagram, uc9,  580, -530,  880, -590);
    placeOnDiagram(diagram, uc10, 580, -620,  880, -680);

    // 8. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Use Case Diagram Revisi Berhasil Dibuat di Enterprise Architect! ===");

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

