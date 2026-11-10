/**
 * Script Otomatis Pembuatan Use Case Diagram di Enterprise Architect (Sparx Systems)
 * Versi REVISI LENGKAP: Memuat Relasi «include» dan «extend», Layout 3-Kolom Seimbang dan Rapi.
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 *
 * Struktur Relasi:
 * 1. «include» (Wajib):
 *    - UC-02 (Membuat Reservasi) ---> Cek Ketersediaan Kamar
 *    - UC-07 (Input Reservasi Manual) ---> Cek Ketersediaan Kamar
 * 2. «extend» (Kondisional/Opsional):
 *    - Ajukan Pembatalan Reservasi ---> UC-03 (Lacak Status Reservasi)
 *    - Blokir Tanggal Kamar ---> UC-05 (Kelola Data Kamar)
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

    log("=== Memulai Pembuatan Use Case Diagram Lengkap (Include & Extend) ===");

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

    // 1. Buat / Dapatkan Sub-Package Revisi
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
        log("Sub-package dibuat: " + pkgName);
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
        diagram.Notes = "Use Case Diagram Sistem Informasi Homestay Cendana dengan relasi «include» dan «extend» sesuai standar UML.";
        diagram.Update();
        ucPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    } else {
        // Bersihkan objek lama pada diagram agar tidak tumpang tindih
        while (diagram.DiagramObjects.Count > 0) {
            diagram.DiagramObjects.DeleteAt(0, false);
        }
        diagram.DiagramObjects.Refresh();
        log("Diagram lama dibersihkan untuk penataan ulang layout.");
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

    // Helper: Tambah Relasi (Association, Dependency/Include/Extend)
    function addConnector(sourceEl, targetEl, type, stereotype) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID && 
                connExisting.Type === type && 
                connExisting.Stereotype === (stereotype || "")) {
                return connExisting;
            }
        }
        var conn = sourceEl.Connectors.AddNew("", type);
        conn.SupplierID = targetEl.ElementID;
        if (stereotype) {
            conn.Stereotype = stereotype;
        }
        conn.Direction = "Source -> Destination";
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

    // 5. Buat Use Cases
    log("Membuat Use Cases...");

    // Sisi Tamu (Kiri)
    var uc01 = getOrCreateElement(ucPackage, "UC-01: Lihat Katalog & Info Homestay", "UseCase");
    var uc02 = getOrCreateElement(ucPackage, "UC-02: Membuat Reservasi Online", "UseCase");
    var uc03 = getOrCreateElement(ucPackage, "UC-03: Lacak Status Reservasi", "UseCase");

    // Kolom Tengah (Include & Extend)
    var ucBlokir   = getOrCreateElement(ucPackage, "Blokir Tanggal Kamar", "UseCase");
    var ucCekKamar = getOrCreateElement(ucPackage, "Cek Ketersediaan Kamar", "UseCase");
    var ucBatal    = getOrCreateElement(ucPackage, "Ajukan Pembatalan Reservasi", "UseCase");

    // Sisi Admin (Kanan)
    var uc04 = getOrCreateElement(ucPackage, "UC-04: Login Administrator", "UseCase");
    var uc05 = getOrCreateElement(ucPackage, "UC-05: Kelola Data Kamar", "UseCase");
    var uc06 = getOrCreateElement(ucPackage, "UC-06: Verifikasi Pembayaran DP", "UseCase");
    var uc07 = getOrCreateElement(ucPackage, "UC-07: Input Reservasi Manual (OTA/WA)", "UseCase");
    var uc08 = getOrCreateElement(ucPackage, "UC-08: Kelola Pengajuan Pembatalan", "UseCase");
    var uc09 = getOrCreateElement(ucPackage, "UC-09: Kelola Reservasi, Kalender & Laporan", "UseCase");
    var uc10 = getOrCreateElement(ucPackage, "UC-10: Kelola Konten CMS Wisata & Profil", "UseCase");

    // 6. Hubungkan Relasi
    log("Menghubungkan Asosiasi, Relasi «include», dan «extend»...");

    // Asosiasi Pengunjung (Calon Tamu)
    addConnector(actorTamu, uc01, "Association");
    addConnector(actorTamu, uc02, "Association");
    addConnector(actorTamu, uc03, "Association");

    // Relasi «include»: Membuat Reservasi & Input Manual WAJIB Cek Ketersediaan Kamar
    // (Arah panah: Base Use Case -> Included Use Case)
    addConnector(uc02, ucCekKamar, "Dependency", "include");
    addConnector(uc07, ucCekKamar, "Dependency", "include");

    // Relasi «extend»: Blokir Tanggal meng-extend Kelola Data Kamar
    // (Arah panah: Extension Use Case -> Base Use Case)
    addConnector(ucBlokir, uc05, "Dependency", "extend");

    // Relasi «extend»: Ajukan Pembatalan meng-extend Lacak Status Reservasi
    // (Arah panah: Extension Use Case -> Base Use Case)
    addConnector(ucBatal, uc03, "Dependency", "extend");

    // Asosiasi Admin / Pemilik Homestay
    addConnector(actorAdmin, uc04, "Association");
    addConnector(actorAdmin, uc05, "Association");
    addConnector(actorAdmin, uc06, "Association");
    addConnector(actorAdmin, uc07, "Association");
    addConnector(actorAdmin, uc08, "Association");
    addConnector(actorAdmin, uc09, "Association");
    addConnector(actorAdmin, uc10, "Association");

    // 7. Tata Layout Diagram Simetris (3 Kolom Seimbang)
    log("Menyusun Posisi Layout Diagram Secara Rapi dan Seimbang...");

    // Boundary Sistem
    placeOnDiagram(diagram, boundary,    180,   -30, 1070, -820);

    // Aktor Kiri & Kanan
    placeOnDiagram(diagram, actorTamu,    40,  -230,  120, -350);
    placeOnDiagram(diagram, actorAdmin, 1130,  -310, 1210, -430);

    // Kolom Kiri: Use Case Tamu
    placeOnDiagram(diagram, uc01,        220,  -110,  430, -170);
    placeOnDiagram(diagram, uc02,        220,  -260,  430, -320);
    placeOnDiagram(diagram, uc03,        220,  -410,  430, -470);

    // Kolom Tengah: Relasi Include & Extend
    placeOnDiagram(diagram, ucBlokir,    490,  -140,  710, -200); // «extend» ke UC-05 (Kelola Kamar)
    placeOnDiagram(diagram, ucCekKamar,  490,  -260,  710, -320); // «include» dari UC-02 & UC-07
    placeOnDiagram(diagram, ucBatal,     490,  -410,  710, -470); // «extend» ke UC-03 (Lacak Status)

    // Kolom Kanan: Use Case Admin
    placeOnDiagram(diagram, uc04,        770,   -60, 1030, -115);
    placeOnDiagram(diagram, uc05,        770,  -140, 1030, -195);
    placeOnDiagram(diagram, uc06,        770,  -220, 1030, -275);
    placeOnDiagram(diagram, uc07,        770,  -300, 1030, -355);
    placeOnDiagram(diagram, uc08,        770,  -380, 1030, -435);
    placeOnDiagram(diagram, uc09,        770,  -460, 1030, -515);
    placeOnDiagram(diagram, uc10,        770,  -540, 1030, -595);

    // 8. Refresh & Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Use Case Diagram Revisi (Include & Extend) Berhasil Digenerate! ===");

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
