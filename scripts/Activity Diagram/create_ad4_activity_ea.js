/**
 * Script Otomatis Pembuatan Activity Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: AD-04 – Pembatalan Otomatis (Batas 5 Jam)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/activity-diagram/AD4.md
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

    log("=== Memulai Pembuatan Activity Diagram: AD-04 Pembatalan Otomatis ===");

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

    // 1. Buat / Dapatkan Sub-Package Khusus untuk Activity Diagrams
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
    var diagName = "AD-04: Pembatalan Otomatis (Batas 5 Jam)";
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
        diagram.Notes = "Activity Diagram AD-04: Alur pembatalan otomatis oleh sistem saat timer 5 jam pembayaran DP habis tanpa bukti transfer.";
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

    // 3. Buat Swimlanes / Partitions (Sistem & Admin)
    log("Membuat Swimlane Partisi (Sistem & Admin)...");
    var partSistem = getOrCreateElement(adPackage, "Sistem", "ActivityPartition");
    var partAdmin  = getOrCreateElement(adPackage, "Admin", "ActivityPartition");

    // 4. Buat Elemen-Elemen Aktivitas
    log("Membuat Node Aktivitas...");
    var nodeMulai   = getOrCreateElement(adPackage, "Mulai: Timer 5 jam berakhir tanpa bukti transfer", "StateNode", 100); // Initial Node
    var nodeSelesai = getOrCreateElement(adPackage, "Selesai", "StateNode", 101); // Final Node

    // Actions di Kolom Sistem
    var s1 = getOrCreateElement(adPackage, "Mengubah status menjadi Dibatalkan", "Action");
    var s2 = getOrCreateElement(adPackage, "Melepas kunci kamar", "Action");
    var s3 = getOrCreateElement(adPackage, "Mengirim pemberitahuan WhatsApp ke tamu dan admin", "Action");

    // Actions di Kolom Admin
    var a1 = getOrCreateElement(adPackage, "Melihat status Dibatalkan di daftar reservasi", "Action");

    // 5. Letakkan Elemen pada Diagram
    log("Menyusun Posisi Layout Diagram...");

    // Background Swimlanes
    placeDiagramObject(diagram, partSistem,  80, 460, -40, -560, 1);
    placeDiagramObject(diagram, partAdmin,  500, 880, -40, -560, 1);

    // Node di Kolom Sistem
    placeDiagramObject(diagram, nodeMulai,   255, 285,  -70, -100, 2);
    placeDiagramObject(diagram, s1,          130, 410, -130, -180, 2);
    placeDiagramObject(diagram, s2,          130, 410, -210, -260, 2);
    placeDiagramObject(diagram, s3,          130, 410, -290, -340, 2);

    // Node di Kolom Admin
    placeDiagramObject(diagram, a1,          550, 830, -370, -420, 2);
    placeDiagramObject(diagram, nodeSelesai, 675, 705, -450, -480, 2);

    // 6. Hubungkan Aliran Kontrol (Control Flow)
    log("Menghubungkan Aliran Kontrol (Transitions)...");
    addControlFlow(nodeMulai, s1, "");
    addControlFlow(s1, s2, "");
    addControlFlow(s2, s3, "");
    addControlFlow(s3, a1, "");
    addControlFlow(a1, nodeSelesai, "");

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Activity Diagram AD-04 Berhasil Dibuat di Enterprise Architect! ===");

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

