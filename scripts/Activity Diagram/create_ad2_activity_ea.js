/**
 * Script Otomatis Pembuatan Activity Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: AD-02 – Konfirmasi Reservasi (DP Valid)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/activity-diagram/AD2.md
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

    log("=== Memulai Pembuatan Activity Diagram: AD-02 Konfirmasi Reservasi ===");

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

    // 1. Buat Sub-Package Khusus untuk Activity Diagrams
    var pkgName = "Homestay Cendana - Activity Model";
    var adPackage = null;
    for (var i = 0; i < targetPackage.Packages.Count; i++) {
        var p = targetPackage.Packages.GetAt(i);
        if (p.Name === pkgName) {
            adPackage = p;
            break;
        }
    }

    if (!adPackage) {
        adPackage = targetPackage.Packages.AddNew(pkgName, "Package");
        adPackage.Update();
        targetPackage.Packages.Refresh();
        log("Sub-package baru dibuat: " + pkgName);
    }

    // 2. Buat Diagram Activity
    var diagName = "AD-02: Konfirmasi Reservasi (DP Valid)";
    var diagram = null;
    for (var d = 0; d < adPackage.Diagrams.Count; d++) {
        var existingDiag = adPackage.Diagrams.GetAt(d);
        if (existingDiag.Name === diagName) {
            diagram = existingDiag;
            break;
        }
    }

    if (!diagram) {
        diagram = adPackage.Diagrams.AddNew(diagName, "Activity");
        diagram.Notes = "Activity Diagram AD-02 Alur konfirmasi reservasi DP valid oleh Admin sampai pengiriman notifikasi konfirmasi ke tamu.";
        diagram.Update();
        adPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

    // Helper: Cari atau Buat Elemen
    function getOrCreateElement(pkg, name, type, subtype) {
        for (var e = 0; e < pkg.Elements.Count; e++) {
            var el = pkg.Elements.GetAt(e);
            if (el.Name === name && el.Type === type) {
                return el;
            }
        }
        var newEl = pkg.Elements.AddNew(name, type);
        if (subtype !== undefined && subtype !== null) {
            newEl.Subtype = subtype;
        }
        newEl.Update();
        pkg.Elements.Refresh();
        return newEl;
    }

    // Helper: Letakkan Objek pada Diagram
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

    // Helper: Tambah Aliran Kontrol (Control Flow)
    function addControlFlow(sourceEl, targetEl, guard) {
        for (var c = 0; c < sourceEl.Connectors.Count; c++) {
            var connExisting = sourceEl.Connectors.GetAt(c);
            if (connExisting.SupplierID === targetEl.ElementID && connExisting.Name === (guard || "")) {
                return connExisting;
            }
        }

        var conn = sourceEl.Connectors.AddNew(guard || "", "ControlFlow");
        conn.SupplierID = targetEl.ElementID;
        conn.Direction = "Source -> Destination";
        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // 3. Buat Swimlanes / Partitions (Admin & Sistem)
    log("Membuat Swimlane Partisi (Admin & Sistem)...");
    var partAdmin  = getOrCreateElement(adPackage, "Admin", "ActivityPartition");
    var partSistem = getOrCreateElement(adPackage, "Sistem", "ActivityPartition");

    // 4. Buat Elemen-Elemen Aktivitas
    log("Membuat Node Aktivitas...");
    var nodeMulai   = getOrCreateElement(adPackage, "Mulai", "StateNode", 100);   // Initial Node
    var nodeSelesai = getOrCreateElement(adPackage, "Selesai", "StateNode", 101); // Final Node

    // Actions di Kolom Admin
    var a1 = getOrCreateElement(adPackage, "Membuka detail reservasi berstatus Menunggu Verifikasi", "Action");
    var a2 = getOrCreateElement(adPackage, "Memeriksa bukti transfer DP", "Action");
    var a3 = getOrCreateElement(adPackage, "Memilih Konfirmasi", "Action");
    var a4 = getOrCreateElement(adPackage, "Melihat status Terkonfirmasi", "Action");

    // Actions di Kolom Sistem
    var s1 = getOrCreateElement(adPackage, "Menampilkan detail dan bukti transfer", "Action");
    var s2 = getOrCreateElement(adPackage, "Mengubah status menjadi Terkonfirmasi", "Action");
    var s3 = getOrCreateElement(adPackage, "Menampilkan jadwal di kalender masuk/keluar", "Action");
    var s4 = getOrCreateElement(adPackage, "Mengirim konfirmasi WhatsApp ke tamu", "Action");

    // 5. Letakkan Elemen pada Diagram
    log("Menyusun Posisi Layout Diagram...");

    // Background Swimlanes
    placeDiagramObject(diagram, partAdmin,   80, 460, -40, -760, 1);
    placeDiagramObject(diagram, partSistem, 500, 880, -40, -760, 1);

    // Node di Kolom Admin
    placeDiagramObject(diagram, nodeMulai,   255, 285,  -70, -100, 2);
    placeDiagramObject(diagram, a1,          130, 410, -130, -180, 2);
    placeDiagramObject(diagram, a2,          130, 410, -270, -320, 2);
    placeDiagramObject(diagram, a3,          130, 410, -350, -400, 2);
    placeDiagramObject(diagram, a4,          130, 410, -590, -640, 2);
    placeDiagramObject(diagram, nodeSelesai, 255, 285, -670, -700, 2);

    // Node di Kolom Sistem
    placeDiagramObject(diagram, s1,          550, 830, -200, -250, 2);
    placeDiagramObject(diagram, s2,          550, 830, -420, -470, 2);
    placeDiagramObject(diagram, s3,          550, 830, -490, -540, 2);
    placeDiagramObject(diagram, s4,          550, 830, -560, -610, 2);

    // 6. Hubungkan Aliran Kontrol (Control Flow)
    log("Menghubungkan Aliran Kontrol (Transitions)...");
    addControlFlow(nodeMulai, a1, "");
    addControlFlow(a1, s1, "");
    addControlFlow(s1, a2, "");
    addControlFlow(a2, a3, "");
    addControlFlow(a3, s2, "");
    addControlFlow(s2, s3, "");
    addControlFlow(s3, s4, "");
    addControlFlow(s4, a4, "");
    addControlFlow(a4, nodeSelesai, "");

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Activity Diagram AD-02 Berhasil Dibuat di Enterprise Architect! ===");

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

