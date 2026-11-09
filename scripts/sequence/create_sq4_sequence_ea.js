/**
 * Script Otomatis Pembuatan Sequence Diagram di Enterprise Architect (Sparx Systems)
 * Diagram: SQ-04 – Pembatalan Reservasi (Diajukan Tamu, Disetujui / Ditolak Admin)
 * Proyek: Sistem Informasi Homestay Cendana Kota Sawahlunto
 * Sumber data: docs/sequence-diagram/SQ4-Pembatalan Reservasi.md
 *
 * Cara Menjalankan di Enterprise Architect:
 * 1. Buka EA dan pastikan folder "Model" dipilih di Project Browser.
 * 2. Di panel Scripts (Specialize -> Scripts), buat script baru JavaScript: CreateSQ4Sequence.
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

    log("=== Memulai Pembuatan Sequence Diagram: SQ-04 Pembatalan Reservasi ===");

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
    var diagName = "SQ-04: Pembatalan Reservasi";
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
        diagram.Notes = "Sequence Diagram SQ-04 Pembatalan Reservasi: Diajukan Tamu, Disetujui atau Ditolak Admin, serta pelepasan kunci kamar.";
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

    // 3. Buat 7 Lifelines (Partisipan Lengkap)
    log("Membuat 7 Partisipan Lifeline...");
    var pPengunjung = getOrCreateLifeline(sqPackage, "Pengunjung", "Actor");
    var pForm       = getOrCreateLifeline(sqPackage, "Form: Form Pembatalan", "Sequence");
    var pReservasi  = getOrCreateLifeline(sqPackage, "reservasi: Reservasi", "Sequence");
    var pKamar      = getOrCreateLifeline(sqPackage, "kamar: Kamar", "Sequence");
    var pNotifikasi = getOrCreateLifeline(sqPackage, "notifikasi: Notifikasi WhatsApp", "Sequence");
    var pAdmin      = getOrCreateLifeline(sqPackage, "Admin", "Actor");
    var pHalaman    = getOrCreateLifeline(sqPackage, "Halaman: Halaman Kelola Pembatalan", "Sequence");

    // 4. Posisikan Lifeline di Diagram
    log("Menyusun Posisi Partisipan Lifeline...");
    var topPos = -50;
    var bottomPos = -1150;

    placeDiagramObject(diagram, pPengunjung,   50,  140, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pForm,        240,  390, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pReservasi,   490,  630, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pKamar,       730,  840, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pNotifikasi,  940, 1110, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pAdmin,      1210, 1300, topPos, bottomPos, 2);
    placeDiagramObject(diagram, pHalaman,    1400, 1590, topPos, bottomPos, 2);

    // 5. Buat Combined Fragment (Alt: Admin menyetujui vs Admin menolak)
    log("Membuat Interaction Fragment (alt)...");
    var fragAlt = getOrCreateLifeline(sqPackage, "alt [Admin menyetujui / Admin menolak]", "InteractionFragment");
    fragAlt.Stereotype = "alt";
    fragAlt.Notes = "[Admin menyetujui]\n--\n[else Admin menolak]";
    fragAlt.Update();
    placeDiagramObject(diagram, fragAlt, 30, 1610, -590, -1110, 1);

    // 6. Buat Seluruh Pesan Sequence (Messages)
    log("Menghubungkan Pesan Sequence (Messages)...");

    // Fase 1: Tamu Mengajukan Pembatalan
    addSequenceMessage(diagram, pPengunjung, pForm,       "1: isi kode pesanan dan klik ajukan batal()",     1,  -90, false);
    addSequenceMessage(diagram, pForm,       pReservasi,  "2: ajukanPembatalan(kodePesanan)",                2, -140, false);
    addSequenceMessage(diagram, pReservasi,  pReservasi,  '3: ubahStatus("menunggu persetujuan batal")',     3, -190, false); // Self-call
    addSequenceMessage(diagram, pReservasi,  pNotifikasi, "4: kirimNotifikasiPengajuan()",                   4, -240, false);
    addSequenceMessage(diagram, pNotifikasi, pAdmin,      "5: ada pengajuan pembatalan",                     5, -290, true);
    addSequenceMessage(diagram, pForm,       pPengunjung, "6: tampil pengajuan terkirim",                    6, -340, true);

    // Fase 2: Admin Meninjau Pengajuan
    addSequenceMessage(diagram, pAdmin,      pHalaman,    "7: buka pengajuan pembatalan()",                  7, -400, false);
    addSequenceMessage(diagram, pHalaman,    pReservasi,  "8: getPengajuanPembatalan()",                     8, -450, false);
    addSequenceMessage(diagram, pReservasi,  pHalaman,    "9: data pengajuan",                               9, -500, true);
    addSequenceMessage(diagram, pHalaman,    pAdmin,      "10: tampil detail pengajuan",                    10, -550, true);

    // Fase 3 - Cabang 1: Admin Menyetujui
    addSequenceMessage(diagram, pAdmin,      pHalaman,    "11: [menyetujui] klik setujui()",                11, -630, false);
    addSequenceMessage(diagram, pHalaman,    pReservasi,  "12: batalkanReservasi()",                        12, -680, false);
    addSequenceMessage(diagram, pReservasi,  pKamar,      "13: lepasKunci(tglMasuk, tglKeluar)",            13, -730, false);
    addSequenceMessage(diagram, pReservasi,  pNotifikasi, "14: kirimNotifikasiPembatalanDisetujui()",       14, -780, false);
    addSequenceMessage(diagram, pNotifikasi, pPengunjung, "15: pembatalan disetujui",                       15, -830, true);

    // Fase 3 - Cabang 2: Admin Menolak (Else)
    addSequenceMessage(diagram, pAdmin,      pHalaman,    "16: [menolak] klik tolak()",                     16, -910, false);
    addSequenceMessage(diagram, pHalaman,    pReservasi,  "17: tolakPembatalan()",                          17, -960, false);
    addSequenceMessage(diagram, pReservasi,  pNotifikasi, "18: kirimNotifikasiPembatalanDitolak()",         18, -1010, false);
    addSequenceMessage(diagram, pNotifikasi, pPengunjung, "19: pembatalan ditolak",                         19, -1060, true);

    // 7. Simpan dan Buka Diagram
    diagram.Update();
    diagram.DiagramObjects.Refresh();
    repo.ReloadDiagram(diagram.DiagramID);
    repo.OpenDiagram(diagram.DiagramID);

    log("=== SELESAI: Sequence Diagram SQ-04 Berhasil Dibuat di Enterprise Architect! ===");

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

