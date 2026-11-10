/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-02 – Membuat Reservasi & Pembayaran DP (REVISI: Peleburan Timeout 5 Jam)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ02-membuat-reservasi-dan-dp-otomatis_revisi.md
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

    log("=== Memulai Pembuatan Sequence Diagram Revisi: SQ-02 Reservasi & Auto-Cancel ===");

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

    var pkgName = "Homestay Cendana - Sequence Model Revisi";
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

    var diagName = "SQ-02: Membuat Reservasi & DP Otomatis (Revisi)";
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
        diagram.Notes = "Sequence Diagram SQ-02 Revisi: Menggabungkan alur reservasi tamu dengan mekanisme timeout pembatalan otomatis 5 jam.";
        diagram.Update();
        sqPackage.Diagrams.Refresh();
        log("Diagram baru dibuat: " + diagName);
    }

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

    function placeLifeline(diag, element, left, right) {
        var top = -30;
        var bottom = -600;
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

    var seqCounter = 1;
    function addMessage(sourceEl, targetEl, msgName, isReturn) {
        var conn = sourceEl.Connectors.AddNew(msgName, "Sequence");
        conn.SupplierID = targetEl.ElementID;
        conn.SequenceNo = seqCounter++;
        if (isReturn) {
            conn.Stereotype = "return";
        }
        conn.Update();
        sourceEl.Connectors.Refresh();
        return conn;
    }

    // 1. Lifelines
    log("Membuat Lifelines...");
    var aTamu  = getOrCreateElement(sqPackage, "Calon Tamu", "Actor");
    var uiPage = getOrCreateElement(sqPackage, "Halaman Booking", "Boundary");
    var ctrl   = getOrCreateElement(sqPackage, "ReservationController", "Control");
    var db     = getOrCreateElement(sqPackage, "PostgreSQL Database", "Entity");
    var wa     = getOrCreateElement(sqPackage, "WhatsApp Gateway", "Boundary");
    var cron   = getOrCreateElement(sqPackage, "Background Scheduler", "Control");

    // 2. Tata Posisi Lifelines
    placeLifeline(diagram, aTamu,   60,  150);
    placeLifeline(diagram, uiPage, 220,  320);
    placeLifeline(diagram, ctrl,   390,  500);
    placeLifeline(diagram, db,     570,  680);
    placeLifeline(diagram, wa,     750,  850);
    placeLifeline(diagram, cron,   920, 1030);

    // 3. Messages Sequence
    log("Menghubungkan Pesan Antar-Lifeline...");
    addMessage(aTamu, uiPage, "1. Input tanggal & jumlah tamu", false);
    addMessage(uiPage, ctrl,  "2. cekKetersediaan(tglMasuk, tglKeluar)", false);
    addMessage(ctrl, db,      "3. SELECT kamar (Row-Locking)", false);
    addMessage(db, ctrl,      "4. Data Kamar Tersedia", true);
    addMessage(ctrl, uiPage,  "5. Tampilkan Kamar Tersedia", true);

    addMessage(aTamu, uiPage, "6. Isi identitas & klik Pesan", false);
    addMessage(uiPage, ctrl,  "7. submitReservasi(dataTamu, idKamar)", false);
    addMessage(ctrl, db,      "8. INSERT Reservasi (MENUNGGU_DP, Kunci 5 Jam)", false);
    addMessage(ctrl, wa,      "9. sendPaymentInstructions(kodePesanan, nominalDP)", false);
    addMessage(wa, aTamu,     "10. Notifikasi WA: Kode Pesanan & Countdown 5 Jam", true);

    // Cabang 1: Berhasil bayar <= 5 jam
    addMessage(aTamu, uiPage, "[<= 5 Jam] 11. Unggah bukti transfer DP", false);
    addMessage(uiPage, ctrl,  "12. uploadBuktiBayar(fileBukti)", false);
    addMessage(ctrl, db,      "13. UPDATE status: MENUNGGU_VERIFIKASI", false);

    // Cabang 2: Timeout > 5 jam
    addMessage(cron, ctrl,    "[> 5 Jam Habis] 14. triggerAutoCancelExpired()", false);
    addMessage(ctrl, db,      "15. UPDATE status: DIBATALKAN & Lepas Kunci Kamar", false);
    addMessage(ctrl, wa,      "16. sendCancelNotification()", false);
    addMessage(wa, aTamu,     "17. Notifikasi WA: Pesanan Kedaluwarsa", true);

    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-02 Revisi Berhasil Dibuat di Enterprise Architect! ===");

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

