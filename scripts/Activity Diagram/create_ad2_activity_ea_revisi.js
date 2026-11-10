/**
 * Script Otomatis Pembuatan Activity Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: AD-02 – Verifikasi Pembayaran DP (REVISI: Menyatukan Terima & Tolak DP)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/activity-diagram/AD02-verifikasi-pembayaran-dp_revisi.md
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

    log("=== Memulai Pembuatan Activity Diagram Revisi: AD-02 Verifikasi Pembayaran DP ===");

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

    var pkgName = "Homestay Cendana - Activity Model Revisi";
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

    var diagName = "AD-02: Verifikasi Pembayaran DP (Revisi)";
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
        diagram.Notes = "Activity Diagram AD-02 Revisi: Menyatukan alur konfirmasi dan penolakan DP dalam satu Decision Gateway.";
        diagram.Update();
        adPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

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

    // Swimlanes: Admin & Sistem
    var partAdmin  = getOrCreateElement(adPackage, "Admin / Pemilik Homestay", "ActivityPartition");
    var partSistem = getOrCreateElement(adPackage, "Sistem Informasi Homestay", "ActivityPartition");

    // Elemen
    var nodeMulai   = getOrCreateElement(adPackage, "Mulai", "StateNode", 100);
    var nodeSelesai = getOrCreateElement(adPackage, "Selesai", "StateNode", 101);

    var a1 = getOrCreateElement(adPackage, "Membuka detail reservasi berstatus Menunggu Verifikasi", "Action");
    var s1 = getOrCreateElement(adPackage, "Menampilkan rincian pesanan dan pratinjau bukti transfer", "Action");
    var a2 = getOrCreateElement(adPackage, "Memeriksa bukti transfer & cek mutasi rekening bank", "Action");

    var gwBukti = getOrCreateElement(adPackage, "Bukti Valid & Mutasi Sesuai?", "Decision");

    var aTolak = getOrCreateElement(adPackage, "Memilih Tolak DP & mengisi alasan penolakan wajib", "Action");
    var sTolak = getOrCreateElement(adPackage, "Update status DP Ditolak & kirim notifikasi WA minta unggah ulang", "Action");

    var aKonfirm = getOrCreateElement(adPackage, "Memilih Konfirmasi Pembayaran DP", "Action");
    var sKonfirm = getOrCreateElement(adPackage, "Update status Terkonfirmasi, kunci kalender permanen & kirim WA resmi", "Action");

    // Layout
    placeDiagramObject(diagram, partAdmin,   80, 480, -40, -820, 1);
    placeDiagramObject(diagram, partSistem, 520, 920, -40, -820, 1);

    placeDiagramObject(diagram, nodeMulai,   265, 295,  -70, -100, 2);
    placeDiagramObject(diagram, a1,          140, 420, -130, -180, 2);
    placeDiagramObject(diagram, s1,          580, 860, -130, -180, 2);
    placeDiagramObject(diagram, a2,          140, 420, -230, -280, 2);
    placeDiagramObject(diagram, gwBukti,     250, 310, -320, -370, 2);

    // Cabang Kiri: Tolak
    placeDiagramObject(diagram, aTolak,      110, 270, -420, -480, 2);
    placeDiagramObject(diagram, sTolak,      550, 710, -420, -480, 2);

    // Cabang Kanan: Konfirmasi
    placeDiagramObject(diagram, aKonfirm,    290, 450, -420, -480, 2);
    placeDiagramObject(diagram, sKonfirm,    730, 890, -420, -480, 2);

    placeDiagramObject(diagram, nodeSelesai, 705, 735, -600, -630, 2);

    // Aliran
    addControlFlow(nodeMulai, a1, "");
    addControlFlow(a1, s1, "");
    addControlFlow(s1, a2, "");
    addControlFlow(a2, gwBukti, "");

    addControlFlow(gwBukti, aTolak, "Tidak Valid");
    addControlFlow(aTolak, sTolak, "");
    addControlFlow(sTolak, nodeSelesai, "");

    addControlFlow(gwBukti, aKonfirm, "Valid");
    addControlFlow(aKonfirm, sKonfirm, "");
    addControlFlow(sKonfirm, nodeSelesai, "");

    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Activity Diagram AD-02 Revisi Berhasil Dibuat di Enterprise Architect! ===");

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

